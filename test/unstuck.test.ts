import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import type { Deps } from '../lib/lead-magnets/deps'
import { renderEmail } from '../lib/lead-magnets/email'
import type { Mailer, OutgoingEmail } from '../lib/lead-magnets/mailer'
import { getLeadMagnet, LEAD_MAGNETS } from '../lib/lead-magnets/registry'
import { kitAccess, kitUrl, resolveClick, runDueSends, saveResult, signup, type SignupInput } from '../lib/lead-magnets/service'
import { createDemoStore } from '../lib/lead-magnets/store-demo'
import type { Store } from '../lib/lead-magnets/store'
import type { EmailStep } from '../lib/lead-magnets/types'
import { DISCORD_URL, FREE_LOOK, RESCUE_FORM_URL, UNSTUCK } from '../lib/links'
import { FOUNDING } from '../lead-magnets/free-look/config'
import { SAMPLE_ANSWERS } from '../lead-magnets/self-audit/samples'
import { unstuck, WEEKLY_LIVE } from '../lead-magnets/unstuck/config'
import { discordDoc, discordMessages } from '../lead-magnets/unstuck/discord'
import { email1, email4, email5, unstuckSteps } from '../lead-magnets/unstuck/emails'
import { GOOD_EXAMPLE, HELP_TEMPLATE, liveLine, nextItems, PROMPTS, ROUTINE, type WeeklyLive } from '../lead-magnets/unstuck/kit'
import { UNSTUCK_PREVIEWS } from '../lead-magnets/unstuck/previews'

// The Unstuck Kit: signup and the private kit link, the cron and its two switches (WEEKLY_LIVE and
// the free look's FOUNDING), the one-sequence rule with the other three funnels both ways, the kit
// content and the Discord post. Demo store in a temp folder, a fake mailer and a clock the test moves.

const DAY = 24 * 60 * 60_000
const byl = getLeadMagnet('before-you-launch')!
const audit = getLeadMagnet('self-audit')!
const freeLook = getLeadMagnet('free-look')!
const START_FOUNDING = { ...FOUNDING }
const START_STEPS = unstuck.steps

let dir: string
let store: Store
let sent: OutgoingEmail[]
let clock: Date
let deps: Deps
let T0: number

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'lm-unstuck-'))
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

// Tests flip the switches; put them back after each one.
afterEach(() => {
  Object.assign(FOUNDING, START_FOUNDING)
  ;(unstuck as { steps: readonly EmailStep[] }).steps = START_STEPS
})

/** Runs this test's sends with a given weekly live value (WEEKLY_LIVE itself is a constant). */
function useLive(live: WeeklyLive | null) {
  ;(unstuck as { steps: readonly EmailStep[] }).steps = unstuckSteps(
    () => live,
    () => FOUNDING,
  )
}

const db = () => JSON.parse(readFileSync(path.join(dir, 'demo-db.json'), 'utf8'))
type SendRow = { subscriber_id: string; step: number; status: string; variant: string | null; error: string | null; scheduled_for: string }
const sendsOf = (subscriberId: string) => (db().sends as SendRow[]).filter((s) => s.subscriber_id === subscriberId).sort((a, b) => a.step - b.step)
const subOf = (email: string, slug: string) =>
  (db().subscribers as Array<{ id: string; email: string; lead_magnet: string; unsubscribe_token: string; built_with?: string | null }>).find(
    (s) => s.email === email && s.lead_magnet === slug,
  )!

const input = (magnet = unstuck, email = 'builder@example.com', extra: Partial<SignupInput> = {}): SignupInput => ({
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

const linkIn = (text: string, label: string) => text.match(new RegExp(`${label}: (\\S+)`))?.[1]

// ─── Signup and the private kit link ───────────────────────────────────────────────────────────

test('it is the fourth lead magnet on /resources, with the /unstuck path and ready link', () => {
  assert.equal(LEAD_MAGNETS.at(-1), unstuck)
  assert.equal(unstuck.slug, 'unstuck')
  assert.equal(unstuck.path, '/unstuck')
  assert.equal(UNSTUCK.ready, true)
  assert.equal(UNSTUCK.url, 'https://www.stackdstudiosai.com/resources/unstuck')
})

test('signup: site_intake form unstuck, 5 emails on days 0/2/4/6/9, email 1 sent with the private kit link and the Discord invite', async () => {
  const out = await signup(deps, input(unstuck, 'builder@example.com', { builtWith: 'Cursor' }))
  assert.deepEqual(out, { kind: 'new', emailed: true })

  const intake = db().site_intake.at(-1)
  assert.equal(intake.answers.form, 'unstuck')
  assert.equal(intake.answers.built_with, 'Cursor')
  assert.equal(intake.answers.consent, 'Send me the kit and a few short emails about getting unstuck. I can unsubscribe anytime.')
  const sub = subOf('builder@example.com', 'unstuck')
  assert.equal(sub.built_with, 'Cursor')

  const rows = sendsOf(sub.id)
  assert.deepEqual(
    rows.map((r) => [r.step, r.status]),
    [
      [1, 'sent'],
      [2, 'scheduled'],
      [3, 'scheduled'],
      [4, 'scheduled'],
      [5, 'scheduled'],
    ],
  )
  assert.deepEqual(
    rows.map((r) => Math.round((Date.parse(r.scheduled_for) - T0) / DAY)),
    [0, 2, 4, 6, 9],
  )

  assert.equal(sent.length, 1)
  assert.equal(sent[0].subject, 'Your Unstuck Kit (and the Discord invite)')
  assert.match(sent[0].text, /^Hi Sam,/)
  const kitLink = linkIn(sent[0].text, 'Open the Unstuck Kit')!
  const u = new URL(kitLink)
  assert.equal(u.pathname, '/resources/r')
  assert.equal(u.searchParams.get('l'), 'kit')
  assert.equal(u.searchParams.get('t'), sub.unsubscribe_token)

  // The tracker sends it to this subscriber's private kit page, which opens for their token.
  const target = await resolveClick(deps, u.searchParams.get('t'), 'kit', u.searchParams.get('s'))
  assert.equal(target, kitUrl(sub.unsubscribe_token))
  assert.equal(new URL(target).pathname, '/resources/unstuck/kit')
  assert.equal(await kitAccess(deps, new URL(target).searchParams.get('t')), true)

  const discord = new URL(linkIn(sent[0].text, 'Join the Stackd Discord')!)
  assert.equal(await resolveClick(deps, discord.searchParams.get('t'), 'discord', discord.searchParams.get('s')), DISCORD_URL)
  assert.deepEqual(
    (db().clicks as Array<{ link_key: string; step: number }>).map((c) => [c.link_key, c.step]),
    [
      ['kit', 1],
      ['discord', 1],
    ],
  )
})

test('built_with is optional: a signup without one saves no built_with', async () => {
  await signup(deps, input(unstuck, 'nobuild@example.com', { builtWith: null }))
  assert.equal(subOf('nobuild@example.com', 'unstuck').built_with ?? null, null)
  assert.equal('built_with' in db().site_intake.at(-1).answers, false)
  assert.equal(sent.length, 1)
})

test('a first name falls back to "there"', async () => {
  await signup(deps, input(unstuck, 'anon@example.com', { firstName: null }))
  assert.match(sent[0].text, /^Hi there,/)
})

test('a wrong, missing, too long or other-funnel token never opens the kit, and the kit link without a token goes to the public page', async () => {
  await signup(deps, input(freeLook, 'fl@example.com'))
  const other = subOf('fl@example.com', 'free-look').unsubscribe_token
  for (const t of [null, '', 'not-a-token', 'x'.repeat(101), other]) assert.equal(await kitAccess(deps, t), false, String(t))
  assert.equal(await resolveClick(deps, null, 'kit', '1'), UNSTUCK.url)
  assert.equal(await resolveClick(deps, 'not-a-token', 'kit', '1'), UNSTUCK.url)
  // A free look subscriber's token can't use the kit link (not in their allowed links).
  assert.equal(await resolveClick(deps, other, 'kit', '1'), 'https://www.stackdstudiosai.com/')
})

// ─── The cron and the switches ─────────────────────────────────────────────────────────────────

test('the cron sends emails 2 to 5 once each on days 2, 4, 6 and 9 (weekly live not set: email 4 version B; claims closed: email 5 Rescue)', async () => {
  useLive(null)
  await signup(deps, input())
  const sub = subOf('builder@example.com', 'unstuck')
  const subjects = () => sent.map((e) => e.subject)

  await cronAt(1)
  assert.equal(sent.length, 1)
  await cronAt(2)
  assert.equal(subjects().at(-1), 'Read the error before you prompt again')
  await cronAt(4)
  assert.equal(subjects().at(-1), 'How to ask so you get an answer')
  await cronAt(6)
  assert.equal(subjects().at(-1), 'What are you building?')
  await cronAt(9)
  assert.equal(subjects().at(-1), "When it's bigger than a quick answer")
  assert.equal(linkIn(sent.at(-1)!.text, 'Request a Rescue review') !== undefined, true)
  assert.equal(sent.at(-1)!.text.includes('See what a free look finds'), false)
  // Run again later: nothing more goes out.
  await cronAt(12)
  await cronAt(30)
  assert.equal(sent.length, 5)
  assert.deepEqual(
    sendsOf(sub.id).map((r) => [r.step, r.status, r.variant]),
    [
      [1, 'sent', null],
      [2, 'sent', null],
      [3, 'sent', null],
      [4, 'sent', 'show-your-build'],
      [5, 'sent', 'rescue'],
    ],
  )
})

test('email 4 sends version A with the day and time once the weekly live is set, picked at send time', async () => {
  useLive(null)
  await signup(deps, input())
  useLive({ day: 'Thursday', time: '7pm ET' }) // set after signup, before day 6
  await cronAt(6)
  const e4 = sent.at(-1)!
  assert.equal(e4.subject, 'Watch a broken app get fixed')
  assert.match(e4.html, /Every Thursday at 7pm ET, live in the Discord\./)
  assert.match(e4.text, /Every Thursday at 7pm ET, we fix a broken AI-built app live in the Stackd Discord\./)
  assert.match(e4.text, /Bring your questions\./)
  assert.equal(/bring your app/i.test(e4.text), false)
  assert.equal(sendsOf(subOf('builder@example.com', 'unstuck').id).find((r) => r.step === 4)!.variant, 'live')
})

test('email 5 sends the free look version while claims are open and spots are not full, picked at send time', async () => {
  await signup(deps, input())
  Object.assign(FOUNDING, { claimsOpen: true, spotsFull: false })
  await cronAt(9)
  const e5 = sent.at(-1)!
  const link = new URL(linkIn(e5.text, 'See what a free look finds')!)
  assert.equal(link.searchParams.get('l'), 'free_look')
  assert.equal(await resolveClick(deps, link.searchParams.get('t'), 'free_look', link.searchParams.get('s')), FREE_LOOK.url)
  assert.equal(e5.text.includes('Request a Rescue review'), false)
  assert.equal(sendsOf(subOf('builder@example.com', 'unstuck').id).find((r) => r.step === 5)!.variant, 'free-look')
})

test('email 5 picks the version from the free look switches: open -> free look, closed or full -> Rescue', () => {
  const v = (sw: typeof FOUNDING) => email5(sw).variant
  assert.equal(v({ spots: null, turnaround: null, claimsOpen: true, spotsFull: false }), 'free-look')
  assert.equal(v({ spots: 30, turnaround: null, claimsOpen: true, spotsFull: false }), 'free-look')
  assert.equal(v({ spots: null, turnaround: null, claimsOpen: false, spotsFull: false }), 'rescue')
  assert.equal(v({ spots: 30, turnaround: null, claimsOpen: true, spotsFull: true }), 'rescue')
  assert.equal(v({ spots: 30, turnaround: null, claimsOpen: false, spotsFull: true }), 'rescue')
  const rescue = email5({ spots: null, turnaround: null, claimsOpen: false, spotsFull: false })
  assert.ok(rescue.blocks.some((b) => 'button' in b && b.button.link === 'rescue_form'))
  assert.ok(RESCUE_FORM_URL.startsWith('https://'))
})

test('the weekly live: unset, empty or blank never shows; set shows the same line in email 4 and the kit', () => {
  assert.equal(WEEKLY_LIVE, null)
  for (const live of [null, { day: '', time: '' }, { day: 'Thursday', time: ' ' }, { day: ' ', time: '7pm ET' }]) {
    assert.equal(liveLine(live), null)
    assert.equal(email4(live).variant, 'show-your-build')
    assert.deepEqual(
      nextItems(live).map((n) => n.label),
      ['#help-desk', '#show-your-build'],
    )
  }
  const live = { day: 'Thursday', time: '7pm ET' }
  assert.equal(liveLine(live), 'Every Thursday at 7pm ET, we fix a broken AI-built app live.')
  assert.equal(nextItems(live).at(-1)!.label, 'The weekly live')
  assert.equal(email4(live).variant, 'live')
})

test('every email version renders cleanly: no "null", "undefined", placeholders or em dashes, and only allowed links', () => {
  assert.equal(UNSTUCK_PREVIEWS.length, 8)
  for (const e of UNSTUCK_PREVIEWS) {
    for (const name of ['Sam', null]) {
      const r = renderEmail(unstuck, e.content, { firstName: name, token: 'TOKEN', step: e.step })
      for (const out of [r.html, r.text, r.subject, e.content.preview]) {
        assert.equal(/\bnull\b|\bundefined\b|\{|TBC|\u2014/.test(out.replace(/<style[\s\S]*?<\/style>/g, '').replace(/style="[^"]*"/g, '')), false, `${e.label}: ${out.slice(0, 80)}`)
      }
      for (const m of r.text.matchAll(/[?&]l=([a-z_]+)/g)) assert.ok((unstuck.links as readonly string[]).includes(m[1]), `${e.label}: ${m[1]}`)
      assert.match(r.text, /Chanel Hicks-Gray/)
      assert.match(r.text, /You're getting this because you asked for the Unstuck Kit/)
    }
  }
})

test('email 1 says where the template is (copy flag 2)', () => {
  const p = email1.blocks.find((b) => 'p' in b && b.p.includes('#help-desk'))
  assert.ok(p && 'p' in p && p.p.startsWith("When the prompts aren't enough, the kit has a template for asking in #help-desk"))
})

// ─── One sequence at a time ────────────────────────────────────────────────────────────────────

for (const [name, join] of [
  ['Before You Launch', (email: string) => signup(deps, input(byl, email))],
  ['the Self-Audit', (email: string) => optInAudit(email)],
  ['the free look', (email: string) => signup(deps, input(freeLook, email))],
] as const) {
  const slugOf = { 'Before You Launch': 'before-you-launch', 'the Self-Audit': 'self-audit', 'the free look': 'free-look' }[name]

  test(`someone in ${name} who signs up for the kit gets Unstuck email 1 only; their own sequence keeps going`, async () => {
    await join('both@example.com')
    const theirs = subOf('both@example.com', slugOf)
    const before = sendsOf(theirs.id).map((r) => [r.step, r.status])
    sent = []
    await signup(deps, input(unstuck, 'both@example.com'))
    assert.deepEqual(
      sent.map((e) => e.subject),
      ['Your Unstuck Kit (and the Discord invite)'],
    )
    const u = sendsOf(subOf('both@example.com', 'unstuck').id)
    assert.deepEqual(
      u.map((r) => [r.step, r.status, r.error]),
      [
        [1, 'sent', null],
        [2, 'skipped', `replaced by ${slugOf}`],
        [3, 'skipped', `replaced by ${slugOf}`],
        [4, 'skipped', `replaced by ${slugOf}`],
        [5, 'skipped', `replaced by ${slugOf}`],
      ],
    )
    assert.deepEqual(
      sendsOf(theirs.id).map((r) => [r.step, r.status]),
      before,
    )
  })

  test(`someone in the Unstuck sequence who signs up for ${name}: remaining Unstuck steps skipped (replaced by ${slugOf}), the new sequence starts`, async () => {
    await signup(deps, input(unstuck, 'both@example.com'))
    await cronAt(2) // email 2 already out
    await join('both@example.com')
    const u = sendsOf(subOf('both@example.com', 'unstuck').id)
    assert.deepEqual(
      u.map((r) => [r.step, r.status, r.error]),
      [
        [1, 'sent', null],
        [2, 'sent', null],
        [3, 'skipped', `replaced by ${slugOf}`],
        [4, 'skipped', `replaced by ${slugOf}`],
        [5, 'skipped', `replaced by ${slugOf}`],
      ],
    )
    const theirs = sendsOf(subOf('both@example.com', slugOf).id)
    assert.equal(theirs[0].status, 'sent')
    assert.ok(theirs.slice(1).every((r) => r.status === 'scheduled'), JSON.stringify(theirs))
  })
}

test('once the Rescue-side sequence is over, an Unstuck signup gets the full series', async () => {
  await signup(deps, input(byl, 'later@example.com'))
  await cronAt(30) // Before You Launch finished
  await signup(deps, input(unstuck, 'later@example.com'))
  assert.ok(sendsOf(subOf('later@example.com', 'unstuck').id).slice(1).every((r) => r.status === 'scheduled'))
})

// ─── Page clicks ───────────────────────────────────────────────────────────────────────────────

test('page clicks: the page Discord button is logged with no subscriber; other keys go home, unlogged', async () => {
  assert.equal(await resolveClick(deps, null, 'discord', null, null, 'unstuck'), DISCORD_URL)
  assert.equal(await resolveClick(deps, null, 'rescue_form', null, null, 'unstuck'), 'https://www.stackdstudiosai.com/')
  assert.equal(await resolveClick(deps, null, 'kit', null, null, 'unstuck'), 'https://www.stackdstudiosai.com/')
  assert.deepEqual(
    (db().clicks as Array<{ subscriber_id: string | null; lead_magnet: string; step: number | null; link_key: string }>).map((c) => [
      c.subscriber_id,
      c.lead_magnet,
      c.step,
      c.link_key,
    ]),
    [[null, 'unstuck', null, 'discord']],
  )
})

// ─── The kit and the Discord post ──────────────────────────────────────────────────────────────

test('the kit: 5 routine steps, 12 prompts numbered 1 to 12, copy text is clean (no leading/trailing spaces, no numbering)', () => {
  assert.deepEqual(
    ROUTINE.map((s) => s.n),
    [1, 2, 3, 4, 5],
  )
  assert.deepEqual(
    PROMPTS.map((p) => p.n),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  )
  for (const text of [...PROMPTS.map((p) => p.text), HELP_TEMPLATE]) {
    assert.equal(text, text.trim())
    for (const line of text.split('\n')) {
      assert.equal(line, line.trimEnd(), JSON.stringify(line))
      assert.equal(/^\s|^\d+[.)]\s/.test(line), false, JSON.stringify(line))
    }
    assert.equal(/\*\*|`|\u2014/.test(text), false)
  }
  assert.ok(PROMPTS[9].text.endsWith('If my tool has its own version history, show me how to use that instead.'))
  assert.match(GOOD_EXAMPLE.text, /saving a new booking fails for every user/)
  assert.match(GOOD_EXAMPLE.text, /blocking the insert/)
})

test('the Discord post: generated from the kit, the committed file is up to date, every message under 2,000 characters, prompts in code blocks', () => {
  const committed = readFileSync(path.join(import.meta.dirname, '..', 'docs', 'unstuck-discord-post.md'), 'utf8').replace(/\r\n/g, '\n') // a Windows checkout may have CRLF
  assert.equal(committed, discordDoc(WEEKLY_LIVE), 'docs/unstuck-discord-post.md is out of date: run npm run discord:unstuck')
  for (const live of [null, { day: 'Wednesday', time: '6:30pm ET' }]) {
    const msgs = discordMessages(live)
    for (const m of msgs) assert.ok(m.length < 2000, `${m.length} characters`)
    const all = msgs.join('\n')
    for (const p of PROMPTS) assert.ok(all.includes('```\n' + p.text + '\n```'), `prompt ${p.n}`)
    assert.ok(all.includes('```\n' + HELP_TEMPLATE + '\n```'))
    assert.equal(all.includes('weekly live'), live !== null)
    assert.equal(/\bnull\b|undefined|\u2014/.test(all), false)
  }
})

test('the other three funnels keep their own replaces and add only unstuck', () => {
  assert.deepEqual(byl.replaces, ['unstuck'])
  assert.deepEqual(audit.replaces, ['before-you-launch', 'unstuck'])
  assert.deepEqual(freeLook.replaces, ['before-you-launch', 'self-audit', 'unstuck'])
  assert.equal(unstuck.replaces, undefined)
})
