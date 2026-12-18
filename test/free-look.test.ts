import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import type { Deps } from '../lib/lead-magnets/deps'
import { renderEmail } from '../lib/lead-magnets/email'
import type { Mailer, OutgoingEmail } from '../lib/lead-magnets/mailer'
import { getLeadMagnet } from '../lib/lead-magnets/registry'
import { queueOnDemand, resolveClick, resultClickRef, runDueSends, sampleAccess, saveResult, signup, type SignupInput } from '../lib/lead-magnets/service'
import { createDemoStore } from '../lib/lead-magnets/store-demo'
import type { Store } from '../lib/lead-magnets/store'
import { DISCORD_URL, EXCEL_WAITLIST_URL, FREE_LOOK, RESCUE_FORM_URL, SELF_AUDIT } from '../lib/links'
import { FOUNDING } from '../lead-magnets/free-look/config'
import { email1, email2, email3, email4, spotsOpen, SPOTS_OPEN_STEP } from '../lead-magnets/free-look/emails'
import { EXAMPLE_LABEL, SAMPLE } from '../lead-magnets/free-look/sample'
import { FREE_LOOK_PREVIEWS } from '../lead-magnets/free-look/previews'
import { claimState, spotsLine, turnaroundLine, underButton, type FoundingSwitches } from '../lead-magnets/free-look/switches'
import { SAMPLE_ANSWERS } from '../lead-magnets/self-audit/samples'

// What a Free Look Finds: signup and the sample link, the switches, the cron, the one-sequence
// rule with the other two funnels, the "spots are open" email, and page clicks. Demo store in a
// temp folder, a fake mailer and a clock the test moves forward.

const DAY = 24 * 60 * 60_000
const freeLook = getLeadMagnet('free-look')!
const audit = getLeadMagnet('self-audit')!
const byl = getLeadMagnet('before-you-launch')!
const START = { ...FOUNDING }

let dir: string
let store: Store
let sent: OutgoingEmail[]
let clock: Date
let deps: Deps
let T0: number

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'lm-free-look-'))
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

// Tests flip the live switches; put them back after each one.
afterEach(() => Object.assign(FOUNDING, START))

const db = () => JSON.parse(readFileSync(path.join(dir, 'demo-db.json'), 'utf8'))
const sendsOf = (subscriberId: string) =>
  (db().sends as Array<{ subscriber_id: string; step: number; status: string; variant: string | null; error: string | null }>)
    .filter((s) => s.subscriber_id === subscriberId)
    .sort((a, b) => a.step - b.step)
const subOf = (email: string, slug: string) =>
  (db().subscribers as Array<{ id: string; email: string; lead_magnet: string; unsubscribe_token: string; built_with?: string }>).find(
    (s) => s.email === email && s.lead_magnet === slug,
  )!

const input = (magnet = freeLook, email = 'builder@example.com', extra: Partial<SignupInput> = {}): SignupInput => ({
  magnet,
  email,
  firstName: 'Sam',
  ipHash: 'ip-1',
  source: 'test',
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  referrer: null,
  ...(magnet === freeLook && { builtWith: 'Lovable' }),
  ...extra,
})

async function cronAt(days: number) {
  clock = new Date(T0 + days * DAY + 60_000)
  return runDueSends(deps)
}

async function optInAudit(email = 'builder@example.com') {
  const r = await saveResult(deps, { magnet: audit, answers: SAMPLE_ANSWERS.mixed, ipHash: 'ip-1', source: null, utm_source: null, utm_medium: null, utm_campaign: null, referrer: null })
  assert.equal(r.kind, 'saved')
  const saved = r as Extract<typeof r, { kind: 'saved' }>
  return signup(deps, { ...input(audit, email), result: { id: saved.id, token: saved.token } })
}

// ─── Signup and the sample link ────────────────────────────────────────────────────────────────

test('signup saves built_with (intake + subscriber), queues 4 emails (not the on-demand one) and sends email 1 with a working sample link', async () => {
  const out = await signup(deps, input())
  assert.deepEqual(out, { kind: 'new', emailed: true })

  const intake = db().site_intake[0]
  assert.equal(intake.answers.form, 'free-look')
  assert.equal(intake.answers.built_with, 'Lovable')
  const sub = subOf('builder@example.com', 'free-look')
  assert.equal(sub.built_with, 'Lovable')

  assert.deepEqual(
    sendsOf(sub.id).map((s) => [s.step, s.status]),
    [
      [1, 'sent'],
      [2, 'scheduled'],
      [3, 'scheduled'],
      [4, 'scheduled'],
    ],
  )

  assert.equal(sent.length, 1)
  assert.equal(sent[0].subject, "Here's what a free look looks like")
  const sampleLink = sent[0].text.match(/See the sample: (\S+)/)![1]
  const u = new URL(sampleLink)
  assert.equal(u.pathname, '/resources/r')
  assert.equal(u.searchParams.get('l'), 'sample')
  assert.equal(u.searchParams.get('t'), sub.unsubscribe_token)

  // The tracker sends a real subscriber to their private sample page, and logs the click.
  const target = await resolveClick(deps, u.searchParams.get('t'), 'sample', u.searchParams.get('s'))
  assert.equal(target, `${FREE_LOOK.url}/sample?t=${encodeURIComponent(sub.unsubscribe_token)}`)
  assert.equal(db().clicks.at(-1).link_key, 'sample')
  assert.equal(await sampleAccess(deps, sub.unsubscribe_token), true)
})

test('a wrong, missing or other-funnel token never opens the private sample, and the sample link without a token goes to the public page', async () => {
  await signup(deps, input())
  await signup(deps, input(byl, 'other@example.com'))
  const bylToken = subOf('other@example.com', 'before-you-launch').unsubscribe_token
  for (const t of ['nope', '', null, 'x'.repeat(500), bylToken]) assert.equal(await sampleAccess(deps, t), false, String(t).slice(0, 20))
  assert.equal(await resolveClick(deps, 'nope', 'sample', null), FREE_LOOK.url)
  assert.equal(await resolveClick(deps, null, 'sample', null), FREE_LOOK.url)
})

test('a repeat signup with a new answer updates built_with and keeps the one sequence', async () => {
  await signup(deps, input())
  clock = new Date(T0 + 11 * 60_000)
  const again = await signup(deps, input(freeLook, 'builder@example.com', { builtWith: 'Cursor' }))
  assert.equal(again.kind, 'repeat')
  const sub = subOf('builder@example.com', 'free-look')
  assert.equal(sub.built_with, 'Cursor')
  assert.equal(sendsOf(sub.id).length, 4)
})

test('other lead magnets never write built_with (their signups work before the SQL runs)', async () => {
  await signup(deps, input(byl))
  const sub = subOf('builder@example.com', 'before-you-launch')
  assert.equal('built_with' in sub, false)
  assert.equal(db().site_intake[0].answers.built_with, undefined)
})

// ─── The switches ──────────────────────────────────────────────────────────────────────────────

const COMBOS: Array<[string, FoundingSwitches]> = [
  ['closed', { spots: null, turnaround: null, claimsOpen: false, spotsFull: false }],
  ['open, nothing set', { spots: null, turnaround: null, claimsOpen: true, spotsFull: false }],
  ['open, spots only', { spots: 25, turnaround: null, claimsOpen: true, spotsFull: false }],
  ['open, turnaround only', { spots: null, turnaround: '2 business days', claimsOpen: true, spotsFull: false }],
  ['open, both set', { spots: 25, turnaround: '2 business days', claimsOpen: true, spotsFull: false }],
  ['full', { spots: 25, turnaround: '2 business days', claimsOpen: true, spotsFull: true }],
  ['full while closed', { spots: null, turnaround: null, claimsOpen: false, spotsFull: true }],
]

/** No "null", "undefined", placeholder, made-up value or empty block anywhere in an email. */
function assertClean(label: string, rendered: { subject: string; html: string; text: string }) {
  for (const bad of [/\bnull\b/i, /\bundefined\b/i, /\bTBC\b/, /\{spots\}|\{turnaround\}/, /NaN/]) {
    assert.doesNotMatch(rendered.text, bad, `${label}: text has ${bad}`)
    assert.doesNotMatch(rendered.html, bad, `${label}: html has ${bad}`)
  }
  assert.doesNotMatch(rendered.text, /\n\n\n\n/, `${label}: blank gap`)
  assert.doesNotMatch(rendered.html, /<p[^>]*>\s*<\/p>/, `${label}: empty paragraph`)
}

test('every switch combination renders every email cleanly, with the right email 2 version and lines', () => {
  for (const [label, sw] of COMBOS) {
    const state = claimState(sw)
    const e2 = email2(sw)
    assert.equal(e2.variant, state, label)
    const steps = [
      [2, e2],
      [3, email3(sw)],
      [4, email4(sw)],
      [5, spotsOpen(sw)],
    ] as const
    for (const [step, content] of steps) {
      if (!content) continue
      const r = renderEmail(freeLook, content, { firstName: null, token: 'tok', step })
      assertClean(`${label} step ${step}`, r)
      assert.match(r.text, /^Hi there,/, `${label} step ${step}: greeting falls back to "there"`)
      const wantSpots = state === 'open' && (step === 2 || step === 5) && sw.spots
      const wantTurn = state === 'open' && (step === 2 || step === 5) && sw.turnaround
      assert.equal(r.text.includes('Free looks are for the first 25 founding members.'), !!wantSpots, `${label} step ${step} spots`)
      assert.equal(r.text.includes('Summaries usually come back within 2 business days.'), !!wantTurn, `${label} step ${step} turnaround`)
    }
    // The "spots are open" email only exists while claims are open.
    assert.equal(spotsOpen(sw) === null, state !== 'open', label)
    // Spots-full versions of emails 3 and 4.
    assert.equal(email3(sw).variant, state === 'full' ? 'full' : 'perks', label)
    assert.equal(email4(sw).blocks.length, state === 'full' ? 5 : 6, label)
    // Page lines.
    assert.doesNotMatch(underButton(sw), /null|undefined/)
    assert.equal(spotsLine(sw) === null, !sw.spots)
    assert.equal(turnaroundLine(sw) === null, !sw.turnaround)
  }
  assert.equal(underButton({ spots: null, turnaround: null, claimsOpen: false, spotsFull: false }), 'The sample is free to see. Free looks are for founding members.')
  assert.equal(underButton({ spots: 40, turnaround: null, claimsOpen: true, spotsFull: false }), 'The sample is free to see. Free looks are for the first 40 founding members.')
  assert.equal(turnaroundLine({ spots: null, turnaround: '  ', claimsOpen: true, spotsFull: false }), null)
})

test('every preview email renders (the walkthrough list)', () => {
  assert.equal(FREE_LOOK_PREVIEWS.length, 11)
  for (const p of FREE_LOOK_PREVIEWS) assertClean(p.label, renderEmail(freeLook, p.content, { firstName: 'Sam', token: 'tok', step: p.step }))
})

test('the sample is labelled as an example with a made-up app, and email 1 says so', () => {
  assert.match(EXAMPLE_LABEL, /^Example free look for a sample app\. The app is made up, and these are not a real client's results\.$/)
  assert.equal(SAMPLE.app, 'Sample Pet-Sitting App')
  assert.match(SAMPLE.heading, /^EXAMPLE /)
  const e = renderEmail(freeLook, email1, { firstName: 'Sam', token: 'tok', step: 1 })
  assert.match(e.text, /example free look for a sample pet-sitting app\. The app is made up, so these aren't a real client's results\./)
})

// ─── The cron ──────────────────────────────────────────────────────────────────────────────────

test('the cron sends emails 2, 3 and 4 once each on days 1, 4 and 8, and email 2 picks its version at send time', async () => {
  await signup(deps, input())
  const sub = subOf('builder@example.com', 'free-look')

  assert.equal((await cronAt(0.5)).sent, 0)
  // Claims open between signup and day 1: email 2 goes out as version A.
  FOUNDING.claimsOpen = true
  FOUNDING.spots = 30
  assert.equal((await cronAt(1)).sent, 1)
  assert.equal(sent.at(-1)!.subject, 'Claim your free look in #stackd-rescue')
  assert.match(sent.at(-1)!.text, /Free looks are for the first 30 founding members\./)
  assert.equal((await cronAt(3)).sent, 0)
  assert.equal((await cronAt(4)).sent, 1)
  assert.equal(sent.at(-1)!.subject, 'Your other founding perks')
  assert.equal((await cronAt(8)).sent, 1)
  assert.equal(sent.at(-1)!.subject, 'After the free look: what happens next')
  assert.equal((await cronAt(30)).sent, 0)

  assert.deepEqual(
    sendsOf(sub.id).map((s) => [s.step, s.status, s.variant]),
    [
      [1, 'sent', null],
      [2, 'sent', 'open'],
      [3, 'sent', 'perks'],
      [4, 'sent', 'rescue'],
    ],
  )
  assert.equal(sent.length, 4)
})

test('email 2 goes out as version B while claims are closed, and version C once spots are full', async () => {
  await signup(deps, input())
  await signup(deps, input(freeLook, 'second@example.com'))
  assert.equal((await cronAt(1)).sent, 2)
  assert.deepEqual(
    sent.slice(-2).map((e) => e.subject),
    ['How to be first in line for a free look', 'How to be first in line for a free look'],
  )
  FOUNDING.spotsFull = true
  assert.equal((await cronAt(4)).sent, 2)
  assert.match(sent.at(-1)!.text, /Hi Sam,\s+Founding members get early Academy access and priority on the Excel waitlist\./)
  assert.equal(email2(FOUNDING).subject, 'Founding spots are full')
})

// ─── One sequence at a time ────────────────────────────────────────────────────────────────────

test('a Self-Audit subscriber who signs up here: their remaining audit steps are skipped (replaced by free-look) and this sequence starts', async () => {
  await optInAudit()
  const auditSub = subOf('builder@example.com', 'self-audit')
  await cronAt(2) // audit email 2 goes out first
  clock = new Date(T0 + 3 * DAY)
  await signup(deps, input())
  assert.deepEqual(
    sendsOf(auditSub.id).map((s) => [s.step, s.status, s.error]),
    [
      [1, 'sent', null],
      [2, 'sent', null],
      [3, 'skipped', 'replaced by free-look'],
      [4, 'skipped', 'replaced by free-look'],
      [5, 'skipped', 'replaced by free-look'],
    ],
  )
  const fl = subOf('builder@example.com', 'free-look')
  assert.deepEqual(
    sendsOf(fl.id).map((s) => [s.step, s.status]),
    [
      [1, 'sent'],
      [2, 'scheduled'],
      [3, 'scheduled'],
      [4, 'scheduled'],
    ],
  )
})

test('a Before You Launch subscriber who signs up here: remaining steps skipped (replaced by free-look)', async () => {
  await signup(deps, input(byl))
  await signup(deps, input())
  const b = subOf('builder@example.com', 'before-you-launch')
  assert.deepEqual(
    sendsOf(b.id).map((s) => [s.step, s.status, s.error]),
    [
      [1, 'sent', null],
      [2, 'skipped', 'replaced by free-look'],
      [3, 'skipped', 'replaced by free-look'],
      [4, 'skipped', 'replaced by free-look'],
      [5, 'skipped', 'replaced by free-look'],
    ],
  )
})

test('someone in this sequence who takes the Self-Audit gets the report (email 1) only', async () => {
  await signup(deps, input())
  await optInAudit()
  const a = subOf('builder@example.com', 'self-audit')
  assert.deepEqual(
    sendsOf(a.id).map((s) => [s.step, s.status, s.error]),
    [
      [1, 'sent', null],
      [2, 'skipped', 'replaced by free-look'],
      [3, 'skipped', 'replaced by free-look'],
      [4, 'skipped', 'replaced by free-look'],
      [5, 'skipped', 'replaced by free-look'],
    ],
  )
  assert.match(sent.at(-1)!.subject, /self-audit|report|Self-Audit/i)
  // The free look sequence carries on.
  assert.equal(sendsOf(subOf('builder@example.com', 'free-look').id).filter((s) => s.status === 'scheduled').length, 3)
})

// ─── The "spots are open" email ────────────────────────────────────────────────────────────────

test('spots are open: sent once to everyone who got email 2 version B, never to the unsubscribed, never twice', async () => {
  for (const e of ['a@example.com', 'b@example.com', 'c@example.com']) await signup(deps, input(freeLook, e))
  await cronAt(1) // all three get email 2 version B
  // d signs up after claims open: their email 2 will be version A, so no "spots are open" email.
  FOUNDING.claimsOpen = true
  clock = new Date(T0 + 1 * DAY + 120_000)
  await signup(deps, input(freeLook, 'd@example.com'))
  // c unsubscribes.
  const c = subOf('c@example.com', 'free-look')
  const { unsubscribe } = await import('../lib/lead-magnets/service')
  await unsubscribe(deps, c.unsubscribe_token)

  const before = sent.length
  const first = await queueOnDemand(deps, freeLook, SPOTS_OPEN_STEP, { step: 2, variant: 'closed' })
  assert.deepEqual(first, { matched: 2, queued: 2 })
  const r1 = await runDueSends(deps)
  assert.equal(r1.sent, 2)
  const spotsMails = sent.slice(before).filter((e) => e.subject === 'Founding free looks are open')
  assert.deepEqual(spotsMails.map((e) => e.to).sort(), ['a@example.com', 'b@example.com'])

  // Calling it again sends nothing new.
  const second = await queueOnDemand(deps, freeLook, SPOTS_OPEN_STEP, { step: 2, variant: 'closed' })
  assert.deepEqual(second, { matched: 2, queued: 0 })
  assert.equal((await runDueSends(deps)).sent, 0)
  assert.equal(sent.filter((e) => e.subject === 'Founding free looks are open').length, 2)
  const a = subOf('a@example.com', 'free-look')
  assert.deepEqual(
    sendsOf(a.id).filter((s) => s.step === SPOTS_OPEN_STEP).map((s) => [s.status, s.variant]),
    [['sent', 'spots-open']],
  )
})

test('a queued "spots are open" email is skipped, not sent, if claims close again before it goes', async () => {
  await signup(deps, input())
  await cronAt(1)
  FOUNDING.claimsOpen = true
  await queueOnDemand(deps, freeLook, SPOTS_OPEN_STEP, { step: 2, variant: 'closed' })
  FOUNDING.claimsOpen = false
  const r = await runDueSends(deps)
  assert.equal(r.sent, 0)
  const s = sendsOf(subOf('builder@example.com', 'free-look').id).find((x) => x.step === SPOTS_OPEN_STEP)!
  assert.deepEqual([s.status, s.error], ['skipped', 'not sendable now'])
})

test('only an on-demand step can be queued on demand', async () => {
  await assert.rejects(queueOnDemand(deps, freeLook, 2, { step: 2, variant: 'closed' }), /not an on-demand step/)
})

// ─── Page clicks and the other funnels' links ──────────────────────────────────────────────────

test('page clicks: logged with no subscriber for the page links only; anything else goes home, unlogged', async () => {
  assert.equal(await resolveClick(deps, null, 'discord', null, null, 'free-look'), DISCORD_URL)
  assert.equal(await resolveClick(deps, null, 'rescue_form', null, null, 'free-look'), RESCUE_FORM_URL)
  assert.equal(await resolveClick(deps, null, 'self_audit', null, null, 'free-look'), SELF_AUDIT.url)
  // Excel waitlist: the confirmed URL (it falls back to the Discord invite only while the URL is null).
  assert.equal(await resolveClick(deps, null, 'excel_waitlist', null, null, 'free-look'), EXCEL_WAITLIST_URL ?? DISCORD_URL)
  assert.deepEqual(
    db().clicks.map((c: Record<string, unknown>) => [c.lead_magnet, c.subscriber_id, c.step, c.link_key]),
    [
      ['free-look', null, null, 'discord'],
      ['free-look', null, null, 'rescue_form'],
      ['free-look', null, null, 'self_audit'],
      ['free-look', null, null, 'excel_waitlist'],
    ],
  )
  const home = 'https://www.stackdstudiosai.com/'
  for (const [key, page] of [
    ['pdf', 'free-look'],
    ['sample', 'free-look'],
    ['launch_guide', 'free-look'],
    ['https://evil.example', 'free-look'],
    ['discord', 'before-you-launch'], // a lead magnet with no page links
    ['discord', 'nope'],
  ] as const) {
    assert.equal(await resolveClick(deps, null, key, null, null, page), home, `${key} on ${page}`)
  }
  assert.equal(db().clicks.length, 4)
})

test('the Self-Audit results screen can link to the free look page, tracked against the result', async () => {
  const r = await saveResult(deps, { magnet: audit, answers: SAMPLE_ANSWERS.mixed, ipHash: 'ip-1', source: null, utm_source: null, utm_medium: null, utm_campaign: null, referrer: null })
  const saved = r as Extract<typeof r, { kind: 'saved' }>
  assert.equal(await resolveClick(deps, null, 'free_look', null, resultClickRef(saved.id)), FREE_LOOK.url)
  assert.equal(db().clicks.at(-1).result_id, saved.id)
  assert.equal(db().clicks.at(-1).link_key, 'free_look')
})

test('Before You Launch email 4 and Self-Audit email 4 (red) now link to the free look page', async () => {
  await signup(deps, input(byl, 'byl@example.com'))
  await optInAudit('audit@example.com')
  await cronAt(7)
  const bylMail = sent.find((e) => e.subject === 'Stuck on one of the checks?')!
  const auditMail = sent.find((e) => e.subject === 'Want a second pair of eyes?')!
  for (const m of [bylMail, auditMail]) {
    assert.match(m.text, /See what a free look finds: \S+l=free_look/)
    assert.doesNotMatch(m.text, /To claim yours, ask in #stackd-rescue\./)
  }
  const link = auditMail.text.match(/See what a free look finds: (\S+)/)![1]
  const u = new URL(link)
  assert.equal(await resolveClick(deps, u.searchParams.get('t'), 'free_look', u.searchParams.get('s')), FREE_LOOK.url)
})
