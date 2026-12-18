import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import type { Deps } from '../lib/lead-magnets/deps'
import { renderEmail } from '../lib/lead-magnets/email'
import type { Mailer, OutgoingEmail } from '../lib/lead-magnets/mailer'
import { getLeadMagnet, LEAD_MAGNETS } from '../lib/lead-magnets/registry'
import { GIVE_WAY_MS, kitAccess, kitUrl, resolveClick, runDueSends, signup, type SignupInput } from '../lib/lead-magnets/service'
import { createDemoStore } from '../lib/lead-magnets/store-demo'
import type { Store } from '../lib/lead-magnets/store'
import type { EmailStep } from '../lib/lead-magnets/types'
import { DISCORD_URL, EXCEL_WAITLIST_URL, STARTER_KIT, UNSTUCK } from '../lib/links'
import { starterKit, WORK_INTEREST_OPTIONS } from '../lead-magnets/starter-kit/config'
import { email1, email2, email3, email4, email5, FORWARD_NOTE, starterKitSteps } from '../lead-magnets/starter-kit/emails'
import {
  CHECKLIST,
  EXCEL_PAID_LINE,
  EXCEL_POINTS,
  FLAGS_INTRO,
  FLAGS_OUTRO,
  LEVEL_NAMES,
  LEVEL_POINTS,
  nextSteps,
  PROMISE,
  RED_FLAGS,
} from '../lead-magnets/starter-kit/kit'
import { STARTER_KIT_PREVIEWS } from '../lead-magnets/starter-kit/previews'
import { unstuck } from '../lead-magnets/unstuck/config'

// The First Paid Task Starter Kit: signup and the private kit link, the cron and email 4's two
// versions, the give-way rule (no two of our emails to one inbox on one day), the kit content
// (Excel facts, no pay or income claims) and the other funnels staying as they were.
// Demo store in a temp folder, a fake mailer and a clock the test moves.

const DAY = 24 * 60 * 60_000
const HOUR = 60 * 60_000
const byl = getLeadMagnet('before-you-launch')!
const START_STEPS = starterKit.steps

let dir: string
let store: Store
let sent: Array<OutgoingEmail & { at: number }>
let clock: Date
let deps: Deps
let T0: number

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'lm-starter-'))
  store = createDemoStore(dir)
  sent = []
  T0 = Date.now()
  clock = new Date(T0)
  const mailer: Mailer = {
    async send(e) {
      sent.push({ ...e, at: clock.getTime() })
      return { id: `fake-${sent.length}` }
    },
  }
  deps = { store, mailer, now: () => new Date(clock) }
})

afterEach(() => {
  ;(starterKit as { steps: readonly EmailStep[] }).steps = START_STEPS
})

/** Runs this test's sends as if the Excel waitlist link were (not) set (EXCEL_WAITLIST_URL is a constant). */
function useWaitlist(set: boolean) {
  ;(starterKit as { steps: readonly EmailStep[] }).steps = starterKitSteps(() => set)
}

const db = () => JSON.parse(readFileSync(path.join(dir, 'demo-db.json'), 'utf8'))
type SendRow = { subscriber_id: string; step: number; status: string; variant: string | null; scheduled_for: string; attempts: number }
const sendsOf = (subscriberId: string) => (db().sends as SendRow[]).filter((s) => s.subscriber_id === subscriberId).sort((a, b) => a.step - b.step)
const subOf = (email: string, slug: string) =>
  (db().subscribers as Array<Record<string, unknown> & { id: string; email: string; lead_magnet: string; unsubscribe_token: string }>).find(
    (s) => s.email === email && s.lead_magnet === slug,
  )!

const input = (magnet = starterKit, email = 'worker@example.com', extra: Partial<SignupInput> = {}): SignupInput => ({
  magnet,
  email,
  firstName: 'Sam',
  ipHash: 'ip-1',
  source: 'test',
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  referrer: null,
  ...(magnet === starterKit && { workInterest: 'Admin and data entry' }),
  ...extra,
})

async function cronAt(days: number) {
  clock = new Date(T0 + days * DAY + 60_000)
  return runDueSends(deps)
}

const linkIn = (text: string, label: string) => text.match(new RegExp(`${label}: (\\S+)`))?.[1]
const dayOf = (e: { at: number }) => Math.floor((e.at - T0) / DAY)

// ─── Registry, links and the other funnels ─────────────────────────────────────────────────────

test('it is the fifth lead magnet on /resources, at /work, with its own private kit page and no replaces either way', () => {
  assert.equal(LEAD_MAGNETS.at(-1), starterKit)
  assert.equal(LEAD_MAGNETS.length, 5)
  assert.equal(starterKit.slug, 'starter-kit')
  assert.equal(starterKit.path, '/work')
  assert.equal(starterKit.title, 'First Paid Task Starter Kit')
  assert.equal(starterKit.cta, 'Get the starter kit')
  assert.equal(starterKit.kitPath, '/work/kit')
  assert.equal(starterKit.giveWay, true)
  assert.equal(starterKit.replaces, undefined)
  assert.equal(STARTER_KIT.ready, true)
  assert.equal(STARTER_KIT.url, 'https://www.stackdstudiosai.com/resources/work')
  for (const m of LEAD_MAGNETS) assert.equal(m.replaces?.includes('starter-kit') ?? false, false, m.slug)
  // Only the Starter Kit gives way; the Unstuck Kit keeps its kit page.
  assert.deepEqual(LEAD_MAGNETS.filter((m) => m.giveWay).map((m) => m.slug), ['starter-kit'])
  assert.equal(unstuck.kitPath, '/unstuck/kit')
})

test('the Excel waitlist link is set, and every Excel link goes through the click tracker', () => {
  assert.equal(EXCEL_WAITLIST_URL, 'https://excel.stackdstudiosai.com/waitlist')
  for (const p of STARTER_KIT_PREVIEWS) {
    const r = renderEmail(starterKit, p.content, { firstName: 'Sam', token: 'TOKEN', step: p.step })
    assert.equal(r.html.includes('excel.stackdstudiosai.com'), false, p.label)
    assert.equal(r.text.includes('excel.stackdstudiosai.com'), false, p.label)
  }
})

// ─── Signup and the private kit link ───────────────────────────────────────────────────────────

test('signup: site_intake form starter-kit with work_interest (not on the subscriber row), 5 emails on days 0/2/4/6/9, email 1 with the private kit link', async () => {
  const out = await signup(deps, input())
  assert.deepEqual(out, { kind: 'new', emailed: true })

  const intake = db().site_intake.at(-1)
  assert.equal(intake.answers.form, 'starter-kit')
  assert.equal(intake.answers.work_interest, 'Admin and data entry')
  assert.equal(intake.answers.consent, 'Send me the starter kit and a few short emails about finding remote work. I can unsubscribe anytime.')
  const sub = subOf('worker@example.com', 'starter-kit')
  assert.equal('work_interest' in sub, false)
  assert.equal('built_with' in sub, false)

  const rows = sendsOf(sub.id)
  assert.deepEqual(rows.map((r) => [r.step, r.status]), [
    [1, 'sent'],
    [2, 'scheduled'],
    [3, 'scheduled'],
    [4, 'scheduled'],
    [5, 'scheduled'],
  ])
  assert.deepEqual(rows.map((r) => Math.round((Date.parse(r.scheduled_for) - T0) / DAY)), [0, 2, 4, 6, 9])

  assert.equal(sent.length, 1)
  assert.equal(sent[0].subject, 'Your starter kit is here')
  assert.match(sent[0].text, /^Hi Sam,/)
  assert.match(sent[0].text, /workers never pay to join, browse, apply or qualify on Stackd\. If anyone claiming to be from Stackd asks you for money, it isn't us\./)
  const u = new URL(linkIn(sent[0].text, 'Open the starter kit')!)
  assert.equal(u.pathname, '/resources/r')
  assert.equal(u.searchParams.get('l'), 'kit')
  assert.equal(u.searchParams.get('t'), sub.unsubscribe_token)

  const target = await resolveClick(deps, u.searchParams.get('t'), 'kit', u.searchParams.get('s'))
  assert.equal(target, kitUrl(sub.unsubscribe_token, '/work/kit'))
  assert.equal(new URL(target).pathname, '/resources/work/kit')
  assert.equal(await kitAccess(deps, new URL(target).searchParams.get('t'), 'starter-kit'), true)
  assert.deepEqual(
    (db().clicks as Array<{ link_key: string; step: number; lead_magnet: string }>).map((c) => [c.lead_magnet, c.link_key, c.step]),
    [['starter-kit', 'kit', 1]],
  )
})

test('a wrong, missing, too long or other-funnel token never opens the Starter Kit page, and its token never opens the Unstuck Kit', async () => {
  await signup(deps, input())
  await signup(deps, input(unstuck, 'builder@example.com'))
  const mine = subOf('worker@example.com', 'starter-kit').unsubscribe_token
  const theirs = subOf('builder@example.com', 'unstuck').unsubscribe_token
  for (const t of [null, '', 'not-a-token', 'x'.repeat(101), theirs]) assert.equal(await kitAccess(deps, t, 'starter-kit'), false, String(t))
  assert.equal(await kitAccess(deps, mine, 'starter-kit'), true)
  assert.equal(await kitAccess(deps, mine), false)
  assert.equal(await kitAccess(deps, theirs), true)
  // The Unstuck Kit's kit link still goes to its own page, and without a token to its public page.
  assert.equal(new URL(await resolveClick(deps, theirs, 'kit', '1')).pathname, '/resources/unstuck/kit')
  assert.equal(await resolveClick(deps, null, 'kit', '1'), UNSTUCK.url)
})

test('a first name falls back to "there"', async () => {
  await signup(deps, input(starterKit, 'noname@example.com', { firstName: null }))
  assert.match(sent[0].text, /^Hi there,/)
})

// ─── The cron and email 4 ──────────────────────────────────────────────────────────────────────

test('the cron sends emails 2 to 5 once each on days 2, 4, 6 and 9 (waitlist set: email 4 version A)', async () => {
  await signup(deps, input())
  const sub = subOf('worker@example.com', 'starter-kit')
  const subjects = () => sent.map((e) => e.subject)
  await cronAt(1)
  assert.equal(sent.length, 1)
  await cronAt(2)
  assert.equal(subjects().at(-1), "12 signs a job offer isn't real")
  await cronAt(4)
  assert.equal(subjects().at(-1), 'How levels work (and how to move up)')
  await cronAt(6)
  assert.equal(subjects().at(-1), 'Save your spot on Stackd Excel')
  const save = new URL(linkIn(sent.at(-1)!.text, 'Save my spot')!)
  assert.equal(save.searchParams.get('l'), 'excel_waitlist')
  assert.equal(save.searchParams.get('s'), '4')
  assert.equal(await resolveClick(deps, save.searchParams.get('t'), 'excel_waitlist', '4'), 'https://excel.stackdstudiosai.com/waitlist')
  await cronAt(9)
  assert.equal(subjects().at(-1), "You're not doing this alone")
  await cronAt(12)
  await cronAt(30)
  assert.equal(sent.length, 5)
  assert.deepEqual(sendsOf(sub.id).map((r) => [r.step, r.status, r.variant]), [
    [1, 'sent', null],
    [2, 'sent', null],
    [3, 'sent', null],
    [4, 'sent', 'waitlist'],
    [5, 'sent', null],
  ])
  // Email 4's waitlist click is the main stat: logged against step 4.
  assert.deepEqual(
    (db().clicks as Array<{ link_key: string; step: number }>).map((c) => [c.link_key, c.step]),
    [['excel_waitlist', 4]],
  )
})

test('email 4 sends version B (the Discord) while the waitlist link is not set, picked at send time', async () => {
  useWaitlist(false)
  await signup(deps, input())
  for (const d of [2, 4, 6]) await cronAt(d)
  const e = sent.at(-1)!
  assert.equal(e.subject, 'Save your spot on Stackd Excel')
  assert.match(e.text, /The waitlist link is on its way\. In the meantime, join the Stackd Discord, where we'll announce it first\./)
  assert.equal(e.text.includes('Save my spot'), false)
  const d = new URL(linkIn(e.text, 'Join the Stackd Discord')!)
  assert.equal(await resolveClick(deps, d.searchParams.get('t'), 'discord', '4'), DISCORD_URL)
  assert.equal(sendsOf(subOf('worker@example.com', 'starter-kit').id)[3].variant, 'discord')
})

// ─── One inbox, one email a day ────────────────────────────────────────────────────────────────

test('in the Unstuck Kit too (same days): the Starter Kit steps aside a day each time, the Unstuck Kit never waits, and nothing is sent twice', async () => {
  await signup(deps, input(unstuck, 'worker@example.com'))
  await signup(deps, input())
  const kit = subOf('worker@example.com', 'starter-kit')
  const unst = subOf('worker@example.com', 'unstuck')

  const day2 = await cronAt(2)
  assert.deepEqual([day2.sent, day2.deferred], [1, 1])
  assert.equal(sent.at(-1)!.subject, 'Read the error before you prompt again')
  const moved = sendsOf(kit.id)[1]
  assert.deepEqual([moved.status, moved.attempts], ['scheduled', 0])
  assert.equal(Math.round((Date.parse(moved.scheduled_for) - T0) / DAY), 3)

  for (let d = 3; d <= 14; d++) await cronAt(d)
  assert.deepEqual(sendsOf(kit.id).map((r) => r.status), ['sent', 'sent', 'sent', 'sent', 'sent'])
  assert.deepEqual(sendsOf(unst.id).map((r) => r.status), ['sent', 'sent', 'sent', 'sent', 'sent'])
  assert.equal(sent.length, 10)
  // The Unstuck Kit stays on 0/2/4/6/9; the Starter Kit lands on 3/5/7/10 after its day-0 email.
  const days = (subject: (s: string) => boolean) => sent.filter((e) => subject(e.subject)).map(dayOf)
  const kitSubjects = new Set([email1, email2, email3, email4(true), email5].map((e) => e.subject))
  assert.deepEqual(days((s) => !kitSubjects.has(s)), [0, 2, 4, 6, 9])
  assert.deepEqual(days((s) => kitSubjects.has(s)), [0, 3, 5, 7, 10])
  // After both day-0 welcomes (asked for at signup), never two on one day.
  const after0 = sent.filter((e) => dayOf(e) > 0).map(dayOf)
  assert.equal(new Set(after0).size, after0.length)
})

test('another sequence sent an email in the last 20 hours: the Starter Kit email waits a day; after 20 hours it goes', async () => {
  await signup(deps, input())
  // Before You Launch email 1 goes out 2 hours before the day-2 cron run.
  clock = new Date(T0 + 2 * DAY + 60_000 - 2 * HOUR)
  await signup(deps, input(byl, 'worker@example.com'))
  assert.equal(sent.at(-1)!.subject.length > 0, true)
  const r = await cronAt(2)
  assert.deepEqual([r.sent, r.deferred], [0, 1])
  assert.equal(GIVE_WAY_MS, 20 * HOUR)
  const r3 = await cronAt(3)
  assert.equal(r3.sent, 1)
  assert.equal(sent.at(-1)!.subject, "12 signs a job offer isn't real")
})

test('an unsubscribed other sequence never holds the Starter Kit back', async () => {
  await signup(deps, input(unstuck, 'worker@example.com'))
  await signup(deps, input())
  await store.updateSubscriber(subOf('worker@example.com', 'unstuck').id, { unsubscribed_at: new Date(T0).toISOString() })
  const r = await cronAt(2)
  assert.deepEqual([r.sent, r.deferred, r.skipped], [1, 0, 1])
  assert.equal(sent.at(-1)!.subject, "12 signs a job offer isn't real")
})

test('the builder funnels never give way: Before You Launch sends on its own days next to the Starter Kit', async () => {
  await signup(deps, input())
  await signup(deps, input(byl, 'worker@example.com'))
  const b = subOf('worker@example.com', 'before-you-launch')
  for (let d = 1; d <= 12; d++) await cronAt(d)
  assert.deepEqual(
    sendsOf(b.id).map((r) => Math.round((Date.parse(r.scheduled_for) - T0) / DAY)),
    [0, 2, 5, 7, 10],
  )
  assert.deepEqual(sendsOf(b.id).map((r) => r.status), ['sent', 'sent', 'sent', 'sent', 'sent'])
})

// ─── What the emails say ───────────────────────────────────────────────────────────────────────

test('every email version renders cleanly: no "null", "undefined", em dashes, pay amounts or paused work types, and only allowed links', () => {
  assert.equal(STARTER_KIT_PREVIEWS.length, 6)
  for (const p of STARTER_KIT_PREVIEWS) {
    const r = renderEmail(starterKit, p.content, { firstName: null, token: 'TOKEN', step: p.step })
    for (const out of [r.html, r.text, r.subject, p.content.preview]) {
      assert.doesNotMatch(out, /\bnull\b|\bundefined\b|—|\[sign-off\]|\{first_name\}/, p.label)
      assert.doesNotMatch(out, /\$\s?\d|per hour|hourly|\bshifts?\b|W-2|salary|income|earnings/i, p.label)
    }
    assert.match(r.text, p.content.topNote ? /\n\nHi there,\n/ : /^Hi there,/, p.label)
  }
})

test('email 2: "Got this from a friend?" sits above the greeting in small text, as a plain public link tagged src=forward; the list is the 12 flag names only', () => {
  const r = renderEmail(starterKit, email2, { firstName: 'Sam', token: 'TOKEN', step: 2 })
  assert.equal(FORWARD_NOTE.href, 'https://www.stackdstudiosai.com/work?src=forward')
  assert.match(r.text, /^Got this from a friend\? Get your own kit: stackdstudiosai\.com\/work \(https:\/\/www\.stackdstudiosai\.com\/work\?src=forward\)\n\nHi Sam,/)
  assert.ok(r.html.indexOf('Got this from a friend?') < r.html.indexOf('Hi Sam,'))
  assert.match(r.html, /font-size:13px[^>]*>Got this from a friend\? Get your own kit: <a href="https:\/\/www\.stackdstudiosai\.com\/work\?src=forward"/)
  for (const f of RED_FLAGS) {
    assert.ok(r.text.includes(`${f.n}. ${f.title}`), f.title)
    assert.equal(r.text.includes(f.why), false, f.why)
  }
  assert.ok(r.text.includes(FLAGS_INTRO))
  // No other email has a top note, so they render exactly as before.
  // (The Self-Audit's emails can't be built without a stored result, and none of them has a note.)
  for (const m of LEAD_MAGNETS.filter((x) => !x.usesResult)) {
    for (const s of m.steps) {
      if (m === starterKit && s.step === 2) continue
      const c = s.email({ result: null })
      if (c) assert.equal(c.topNote, undefined, `${m.slug} ${s.step}`)
    }
  }
})

test('email 3 and email 4 say what the Excel code does', () => {
  const t3 = renderEmail(starterKit, email3, { firstName: 'Sam', token: 'T', step: 3 }).text
  assert.ok(t3.includes('There are six levels, from Starter to Lead.'))
  assert.ok(t3.includes('Lead, the top level, also needs a review by the Stackd team.'))
  assert.ok(t3.includes('Client ratings and on-time delivery'))
  assert.equal(t3.includes('reliability'), false)
  assert.ok(t3.includes("Nobody can pay to skip a level. That's what makes a level mean something to a client."))
  for (const v of [email4(true), email4(false)]) {
    const t = renderEmail(starterKit, v, { firstName: 'Sam', token: 'T', step: 4 }).text
    assert.ok(t.includes('Joining is free for workers, always.'))
  }
})

// ─── The kit ───────────────────────────────────────────────────────────────────────────────────

test('the kit: 12 red flags numbered 1 to 12, the approved intro, six level names, six checklist items, no pay amounts or income claims', () => {
  assert.deepEqual(RED_FLAGS.map((f) => f.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  assert.equal(FLAGS_INTRO, 'Any one of these is a reason to stop and check. Some of them, like 01, 02 and 11, are a scam on their own.')
  assert.ok(RED_FLAGS[10].why.includes('a scam, every time'))
  assert.deepEqual([...LEVEL_NAMES], ['Starter', 'Support', 'Skilled', 'Builder', 'Specialist', 'Lead'])
  assert.equal(CHECKLIST.length, 6)
  assert.equal(PROMISE, 'Workers never pay to join, browse, apply or qualify on Stackd.')
  assert.equal(
    EXCEL_PAID_LINE,
    "On Stackd Excel, you claim or apply for work inside your Stackd account, and you're paid through your Stackd balance, never by check, gift card or money transfer from a stranger.",
  )
  const all = [
    FLAGS_INTRO,
    FLAGS_OUTRO,
    EXCEL_PAID_LINE,
    PROMISE,
    ...RED_FLAGS.flatMap((f) => [f.title, f.why]),
    ...[...EXCEL_POINTS, ...LEVEL_POINTS, ...CHECKLIST].flatMap((p) => [p.title, p.body]),
    ...nextSteps(true).flatMap((n) => [n.title, n.body, n.button.label]),
  ]
  for (const s of all) {
    assert.doesNotMatch(s, /—|\$\s?\d|\d+%|income|earnings|per hour|hourly|\bshifts?\b|W-2|salary/i, s)
    assert.equal(s, s.trim())
  }
  assert.ok(EXCEL_POINTS[0].body.includes('tasks') && EXCEL_POINTS[0].body.includes('projects'))
})

test('next steps: the waitlist step shows only while the waitlist link is set; the Discord step always', () => {
  assert.deepEqual(nextSteps(true).map((n) => n.button.link), ['excel_waitlist', 'discord'])
  assert.deepEqual(nextSteps(false).map((n) => n.button.link), ['discord'])
})

test('the dropdown has the 7 approved options', () => {
  assert.deepEqual([...WORK_INTEREST_OPTIONS], [
    'Admin and data entry',
    'Outreach and lead generation',
    'Social media',
    'Writing and content',
    'Design',
    'Development',
    'Not sure yet',
  ])
})

test('page clicks: the kit page waitlist and Discord buttons are logged with no subscriber; other keys go home, unlogged', async () => {
  assert.equal(await resolveClick(deps, null, 'excel_waitlist', null, null, 'starter-kit'), 'https://excel.stackdstudiosai.com/waitlist')
  assert.equal(await resolveClick(deps, null, 'discord', null, null, 'starter-kit'), DISCORD_URL)
  assert.equal(await resolveClick(deps, null, 'kit', null, null, 'starter-kit'), 'https://www.stackdstudiosai.com/')
  assert.deepEqual(
    (db().clicks as Array<Record<string, unknown>>).map((c) => [c.lead_magnet, c.subscriber_id, c.step, c.link_key]),
    [
      ['starter-kit', null, null, 'excel_waitlist'],
      ['starter-kit', null, null, 'discord'],
    ],
  )
})
