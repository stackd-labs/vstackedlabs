import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { beforeEach, test } from 'node:test'
import type { Deps } from '../lib/lead-magnets/deps'
import type { Mailer, OutgoingEmail } from '../lib/lead-magnets/mailer'
import { getLeadMagnet } from '../lib/lead-magnets/registry'
import { downloadFor, resolveClick, resultClickRef, runDueSends, saveResult, signup, type SignupInput } from '../lib/lead-magnets/service'
import { createDemoStore } from '../lib/lead-magnets/store-demo'
import type { Store } from '../lib/lead-magnets/store'
import { QUESTIONS } from '../lead-magnets/self-audit/questions'
import { SAMPLE_ANSWERS } from '../lead-magnets/self-audit/samples'

// Scenarios 3-6 from the brief, run against the demo store (a JSON file in a temp folder), a fake
// mailer and a clock the test moves forward.

const DAY = 24 * 60 * 60_000
const audit = getLeadMagnet('self-audit')!
const byl = getLeadMagnet('before-you-launch')!

let dir: string
let store: Store
let sent: OutgoingEmail[]
let clock: Date
let deps: Deps
/** Signup time. Real "now", because the demo store stamps created_at with the real clock. */
let T0: number

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'lm-test-'))
  store = createDemoStore(dir)
  sent = []
  T0 = Date.now()
  clock = new Date(T0)
  const mailer: Mailer = {
    async send(e) {
      sent.push(e)
      return { id: `fake-${sent.length}` }
    },
  }
  deps = { store, mailer, now: () => new Date(clock) }
})

const db = () => JSON.parse(readFileSync(path.join(dir, 'demo-db.json'), 'utf8'))
const sendsOf = (subscriberId: string) =>
  (db().sends as Array<{ subscriber_id: string; step: number; status: string; variant: string | null; error: string | null }>)
    .filter((s) => s.subscriber_id === subscriberId)
    .sort((a, b) => a.step - b.step)

const base = (magnet = audit, email = 'builder@example.com'): SignupInput => ({
  magnet,
  email,
  firstName: 'Sam',
  ipHash: 'ip-1',
  source: null,
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  referrer: null,
})

async function takeAudit(answers: Record<string, unknown>, ipHash = 'ip-1') {
  const out = await saveResult(deps, { magnet: audit, answers, ipHash, source: 'test', utm_source: null, utm_medium: null, utm_campaign: null, referrer: null })
  assert.equal(out.kind, 'saved')
  return out as Extract<typeof out, { kind: 'saved' }>
}

async function optIn(answers: Record<string, unknown>, email = 'builder@example.com') {
  const r = await takeAudit(answers)
  return signup(deps, { ...base(audit, email), result: { id: r.id, token: r.token } })
}

async function cronAt(days: number) {
  clock = new Date(T0 + days * DAY + 60_000)
  return runDueSends(deps)
}

test('3. statuses sent from the browser are ignored: the server re-scores the raw answers', async () => {
  const r = await takeAudit({
    ...SAMPLE_ANSWERS.mixed,
    area_statuses: { security: 'green', auth: 'green' },
    weakest_area: null,
    red_count: 0,
  })
  const row = db().results[0]
  assert.equal(row.area_statuses.security, 'red')
  assert.equal(row.area_statuses.auth, 'red')
  assert.equal(row.area_statuses.cost, 'yellow')
  assert.equal(row.weakest_area, 'security')
  assert.equal(row.red_count, 2)
  assert.equal(row.answers.area_statuses, undefined)
  assert.equal(row.subscriber_id, null)
  assert.notEqual(row.claim_token_hash, r.token) // only the hash is stored
})

test('4. opt-in sends email 1 with the right gaps; cron picks variants; nothing sends twice', async () => {
  const out = await optIn(SAMPLE_ANSWERS.mixed)
  assert.deepEqual(out, { kind: 'new', emailed: true })
  const sub = (await store.findSubscriber('builder@example.com', 'self-audit'))!
  assert.equal(db().results[0].subscriber_id, sub.id)

  // site_intake row carries the statuses for Stackddash
  const intake = db().site_intake[0]
  assert.equal(intake.answers.form, 'self-audit')
  assert.equal(intake.answers.weakest_area, 'security')
  assert.equal(intake.answers.area_statuses.auth, 'red')

  // Email 1: every No / Not sure, red areas first, with its fix; nothing they answered Yes to.
  const e1 = sent[0]
  assert.equal(e1.subject, 'Your 8-check Self-Audit report')
  assert.match(e1.html, /2 to fix before launch, 1 to fix soon\./)
  const t = e1.text
  for (const id of ['q01', 'q02', 'q08', 'q23']) assert.ok(t.includes(QUESTIONS.find((q) => q.id === id)!.text.replace(/'/g, "'")), id)
  for (const id of ['q03', 'q04', 'q07', 'q22']) assert.ok(!t.includes(QUESTIONS.find((q) => q.id === id)!.text), `no ${id}`)
  assert.ok(t.indexOf('== SECURITY') < t.indexOf('== AUTH') && t.indexOf('== AUTH') < t.indexOf('== COST'))
  assert.match(t, /You answered: Not sure/)
  assert.match(t, /Start here: Security/)
  assert.match(t, /Payments: FIX BEFORE LAUNCH|Payments: LOOKS GOOD/)
  assert.equal(sendsOf(sub.id)[0].variant, 'report')

  assert.equal((await cronAt(1)).sent, 0)
  await cronAt(2)
  assert.equal(sent.at(-1)!.subject, 'Your weakest area: Security')
  await cronAt(5)
  assert.equal(sent.at(-1)!.subject, 'Why we fix before we rebuild')
  await cronAt(7)
  assert.equal(sent.at(-1)!.subject, 'Want a second pair of eyes?')
  await cronAt(10)
  assert.match(sent.at(-1)!.text, /Your Self-Audit found 2 areas to fix before launch\./)
  assert.deepEqual(
    sendsOf(sub.id).map((s) => `${s.step}:${s.status}:${s.variant}`),
    ['1:sent:report', '2:sent:weakest:security', '3:sent:null', '4:sent:red', '5:sent:red'],
  )
  const count = sent.length
  const again = await cronAt(11)
  assert.equal(again.sent, 0)
  assert.equal(sent.length, count)
})

test('4b. no-red and all-green results pick their own versions', async () => {
  await optIn(SAMPLE_ANSWERS.soonOnly, 'soon@example.com')
  await optIn(SAMPLE_ANSWERS.allGreen, 'green@example.com')
  await cronAt(10)
  const soon = (await store.findSubscriber('soon@example.com', 'self-audit'))!
  const green = (await store.findSubscriber('green@example.com', 'self-audit'))!
  assert.deepEqual(sendsOf(soon.id).map((s) => s.variant), ['report', 'weakest:performance', null, 'no-red', 'no-red'])
  assert.deepEqual(sendsOf(green.id).map((s) => s.variant), ['all-green', 'all-green', null, 'no-red', 'no-red'])
  const greenMail = sent.filter((e) => e.to === 'green@example.com')
  assert.match(greenMail[0].html, /All 7 areas looked good/)
  assert.equal(greenMail[1].subject, 'Keeping your app in good shape')
  assert.ok(!greenMail[4].text.includes('Your Self-Audit found'))
})

test('opt-in needs a real, unused result token', async () => {
  const r = await takeAudit(SAMPLE_ANSWERS.mixed)
  assert.deepEqual(await signup(deps, { ...base(), result: null }), { kind: 'no_result' })
  assert.deepEqual(await signup(deps, { ...base(), result: { id: r.id, token: 'wrong' } }), { kind: 'no_result' })
  assert.equal((await signup(deps, { ...base(), result: { id: r.id, token: r.token } })).kind, 'new')
  // The same token again, for another email: already used.
  assert.deepEqual(await signup(deps, { ...base(audit, 'other@example.com'), result: { id: r.id, token: r.token } }), { kind: 'no_result' })
})

test('repeat opt-in: latest result wins, report resent at once, schedule kept', async () => {
  await optIn(SAMPLE_ANSWERS.mixed)
  const sub = (await store.findSubscriber('builder@example.com', 'self-audit'))!
  const before = sendsOf(sub.id)
  clock = new Date(clock.getTime() + 60_000) // inside the 10-minute cooldown
  assert.deepEqual(await optIn(SAMPLE_ANSWERS.allGreen), { kind: 'repeat', emailed: true })
  assert.equal(sent.length, 2)
  assert.match(sent[1].html, /All 7 areas looked good/)
  assert.deepEqual(sendsOf(sub.id), before)
  await cronAt(2)
  assert.equal(sent.at(-1)!.subject, 'Keeping your app in good shape')
})

test('5. a Before You Launch subscriber who takes the audit moves to the audit sequence', async () => {
  await signup(deps, base(byl))
  const bylSub = (await store.findSubscriber('builder@example.com', 'before-you-launch'))!
  await cronAt(2) // BYL email 2 goes out first
  clock = new Date(T0 + 3 * DAY)
  assert.equal((await optIn(SAMPLE_ANSWERS.mixed)).kind, 'new')
  assert.deepEqual(
    sendsOf(bylSub.id).map((s) => `${s.step}:${s.status}:${s.error ?? ''}`),
    ['1:sent:', '2:sent:', '3:skipped:replaced by self-audit', '4:skipped:replaced by self-audit', '5:skipped:replaced by self-audit'],
  )
  const auditSub = (await store.findSubscriber('builder@example.com', 'self-audit'))!
  assert.equal(sendsOf(auditSub.id).filter((s) => s.status === 'scheduled').length, 4)
  assert.equal(sent.at(-1)!.subject, 'Your 8-check Self-Audit report')
})

test('5b. an audit subscriber who signs up for Before You Launch gets email 1 with the PDF only', async () => {
  await optIn(SAMPLE_ANSWERS.mixed)
  assert.deepEqual(await signup(deps, base(byl)), { kind: 'new', emailed: true })
  const bylSub = (await store.findSubscriber('builder@example.com', 'before-you-launch'))!
  assert.deepEqual(
    sendsOf(bylSub.id).map((s) => `${s.step}:${s.status}:${s.error ?? ''}`),
    ['1:sent:', '2:skipped:replaced by self-audit', '3:skipped:replaced by self-audit', '4:skipped:replaced by self-audit', '5:skipped:replaced by self-audit'],
  )
  assert.equal(sent.at(-1)!.subject, 'Your Before You Launch checklist')
  assert.ok(await downloadFor(deps, bylSub.unsubscribe_token)) // the PDF still unlocks
  // The audit sequence is untouched.
  const auditSub = (await store.findSubscriber('builder@example.com', 'self-audit'))!
  assert.equal(sendsOf(auditSub.id).filter((s) => s.status === 'scheduled').length, 4)
})

test('5c. once the audit sequence is over, Before You Launch runs in full', async () => {
  await optIn(SAMPLE_ANSWERS.mixed)
  await cronAt(10)
  await signup(deps, base(byl))
  const bylSub = (await store.findSubscriber('builder@example.com', 'before-you-launch'))!
  assert.equal(sendsOf(bylSub.id).filter((s) => s.status === 'scheduled').length, 4)
})

test('6. Before You Launch step 3 sends the Self-Audit version, linking to /resources/check', async () => {
  await signup(deps, base(byl))
  const bylSub = (await store.findSubscriber('builder@example.com', 'before-you-launch'))!
  await cronAt(5)
  assert.equal(sent.at(-1)!.subject, 'How does your app do on 8 checks?')
  assert.equal(sendsOf(bylSub.id)[2].variant, 'self-audit')
  const target = await resolveClick(deps, bylSub.unsubscribe_token, 'self_audit', '3')
  assert.match(target, /\/resources\/check$/)
})

test('results are rate-limited per IP; the self-audit has no file to download', async () => {
  for (let i = 0; i < 20; i++) await takeAudit(SAMPLE_ANSWERS.mixed, 'ip-busy')
  const over = await saveResult(deps, { magnet: audit, answers: SAMPLE_ANSWERS.mixed, ipHash: 'ip-busy', source: null, utm_source: null, utm_medium: null, utm_campaign: null, referrer: null })
  assert.equal(over.kind, 'rate_limited')
  await optIn(SAMPLE_ANSWERS.mixed)
  const sub = (await store.findSubscriber('builder@example.com', 'self-audit'))!
  assert.equal(await downloadFor(deps, sub.unsubscribe_token), null)
  // The tracker only allows this lead magnet's links.
  assert.match(await resolveClick(deps, sub.unsubscribe_token, 'launch_guide', '1'), /\/resources\/launch-guide$/)
  assert.doesNotMatch(await resolveClick(deps, sub.unsubscribe_token, 'pdf', '1'), /download/)
})

test('results-screen clicks are logged against the result, with no subscriber and no step', async () => {
  const red = await takeAudit(SAMPLE_ANSWERS.mixed)
  const green = await takeAudit(SAMPLE_ANSWERS.allGreen)
  assert.equal(red.clickRef, resultClickRef(red.id))
  assert.notEqual(red.clickRef.split('.')[1], red.token) // not the claim token

  assert.equal(await resolveClick(deps, null, 'rescue_form', null, red.clickRef), 'https://dash.stackdstudiosai.com/forms/rescue')
  assert.equal(await resolveClick(deps, null, 'discord', null, green.clickRef), 'https://discord.gg/3CYtcjavfd')
  const clicks = db().clicks
  assert.deepEqual(
    clicks.map((c: Record<string, unknown>) => [c.lead_magnet, c.subscriber_id, c.step, c.link_key, c.result_id]),
    [
      ['self-audit', null, null, 'rescue_form', red.id],
      ['self-audit', null, null, 'discord', green.id],
    ],
  )
})

test('results-screen clicks: forged or other people\'s references are not logged, and nothing redirects off the allowlist', async () => {
  const mine = await takeAudit(SAMPLE_ANSWERS.mixed)
  const theirs = await takeAudit(SAMPLE_ANSWERS.mixed)
  const [, mac] = mine.clickRef.split('.')
  const forged = [
    `${theirs.id}.${mac}`, // my signature on someone else's result
    `${theirs.id}.${theirs.token}`, // their claim token is not a click reference
    `${theirs.id}`,
    'not-a-ref',
    '',
  ]
  for (const ref of forged) {
    // Still a working link to the allowlisted page...
    assert.equal(await resolveClick(deps, null, 'rescue_form', null, ref), 'https://dash.stackdstudiosai.com/forms/rescue')
  }
  // ...but none of them were logged.
  assert.equal(db().clicks.length, 0)

  // Only rescue_form and discord leave the results screen; anything else goes home.
  const home = await resolveClick(deps, null, 'launch_guide', null, mine.clickRef)
  assert.equal(home, 'https://www.stackdstudiosai.com/')
  assert.doesNotMatch(await resolveClick(deps, null, 'pdf', null, mine.clickRef), /download/)
  assert.equal(await resolveClick(deps, null, 'https://evil.example', null, mine.clickRef), home)
  assert.equal(db().clicks.length, 0)
})
