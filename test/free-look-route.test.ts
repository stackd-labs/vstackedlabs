import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'

// What a Free Look Finds at the HTTP level, in demo mode: the subscribe route's dropdown check,
// the tracker's page clicks and the protected "spots are open" route. Own file (own process)
// because demo mode picks its .data folder from the working directory when the store first loads.

const dir = mkdtempSync(path.join(tmpdir(), 'lm-fl-route-'))
const cwd = process.cwd()
process.chdir(dir)
process.env.LEAD_MAGNET_DEMO = '1'
process.env.CRON_SECRET = 'test-secret'
after(() => process.chdir(cwd))

const { POST: subscribe } = await import('../app/resources/api/lead-magnets/subscribe/route')
const { POST: spotsOpen } = await import('../app/resources/api/lead-magnets/free-look/spots-open/route')
const { GET: track } = await import('../app/resources/r/route')
const { FOUNDING } = await import('../lead-magnets/free-look/config')

const demoDb = () => JSON.parse(readFileSync(path.join(dir, '.data', 'demo-db.json'), 'utf8'))
let ip = 10
const join = (body: Record<string, unknown>) =>
  subscribe(
    new Request('http://x/resources/api/lead-magnets/subscribe', {
      method: 'POST',
      body: JSON.stringify({ leadMagnet: 'free-look', firstName: 'Sam', consent: true, elapsedMs: 20_000, hp_ref: '', ...body }),
      headers: { 'x-forwarded-for': `203.0.113.${ip++}` },
    }),
  )
const open = (auth?: string) =>
  spotsOpen(new Request('http://x/resources/api/lead-magnets/free-look/spots-open', { method: 'POST', headers: auth ? { authorization: auth } : {} }))

test('the free look signup needs a listed "What did you build it with?" answer, and saves it', async () => {
  for (const builtWith of [undefined, '', 'Notepad', 42]) {
    const res = await join({ email: 'a@example.com', builtWith })
    assert.equal(res.status, 400, String(builtWith))
    assert.equal((await res.json()).error, 'Please choose what you built it with.')
  }
  const ok = await join({ email: 'a@example.com', builtWith: 'Replit' })
  assert.equal(ok.status, 200)
  assert.equal(demoDb().subscribers.at(-1).built_with, 'Replit')
  assert.equal(demoDb().site_intake.at(-1).answers.built_with, 'Replit')
})

test('other lead magnets ignore builtWith', async () => {
  const res = await subscribe(
    new Request('http://x/resources/api/lead-magnets/subscribe', {
      method: 'POST',
      body: JSON.stringify({ leadMagnet: 'before-you-launch', email: 'b@example.com', consent: true, elapsedMs: 20_000, hp_ref: '', builtWith: 'Bolt' }),
      headers: { 'x-forwarded-for': '198.51.100.7' },
    }),
  )
  assert.equal(res.status, 200)
  assert.equal('built_with' in demoDb().subscribers.at(-1), false)
})

test('page buttons go through /r?p=free-look: allowlisted keys redirect and are logged, others go home', async () => {
  const before = demoDb().clicks?.length ?? 0
  const res = await track(new Request('http://x/resources/r?l=discord&p=free-look'))
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), 'https://discord.gg/3CYtcjavfd')
  const bad = await track(new Request('http://x/resources/r?l=launch_guide&p=free-look'))
  assert.equal(bad.headers.get('location'), 'https://www.stackdstudiosai.com/')
  const clicks = demoDb().clicks
  assert.equal(clicks.length, before + 1)
  assert.deepEqual([clicks.at(-1).lead_magnet, clicks.at(-1).subscriber_id, clicks.at(-1).step], ['free-look', null, null])
})

test('the "spots are open" route: needs the secret, refuses while claims are closed or spots are full, then sends once', async () => {
  assert.equal((await open()).status, 401)
  assert.equal((await open('Bearer wrong')).status, 401)
  const closed = await open('Bearer test-secret')
  assert.equal(closed.status, 409)
  assert.match((await closed.json()).error, /claimsOpen is false/)

  // a@example.com got email 2 version B (pretend the cron ran on day 1).
  const { getDeps } = await import('../lib/lead-magnets/deps')
  const { runDueSends } = await import('../lib/lead-magnets/service')
  const deps = getDeps()!
  const db = demoDb()
  const sub = db.subscribers.find((s: { email: string; lead_magnet: string }) => s.email === 'a@example.com' && s.lead_magnet === 'free-look')
  await runDueSends({ ...deps, now: () => new Date(Date.now() + 1.1 * 24 * 60 * 60_000) })
  assert.equal(demoDb().sends.find((s: { subscriber_id: string; step: number }) => s.subscriber_id === sub.id && s.step === 2).variant, 'closed')

  FOUNDING.spotsFull = true
  const full = await open('Bearer test-secret')
  assert.equal(full.status, 409)
  assert.match((await full.json()).error, /spotsFull/)
  FOUNDING.spotsFull = false

  FOUNDING.claimsOpen = true
  const first = await (await open('Bearer test-secret')).json()
  assert.deepEqual([first.ok, first.matched, first.queued, first.alreadyHad, first.sends.sent], [true, 1, 1, 0, 1])
  const again = await (await open('Bearer test-secret')).json()
  assert.deepEqual([again.ok, again.matched, again.queued, again.alreadyHad, again.sends], [true, 1, 0, 1, null])
  const row = demoDb().sends.find((s: { subscriber_id: string; step: number }) => s.subscriber_id === sub.id && s.step === 5)
  assert.deepEqual([row.status, row.variant], ['sent', 'spots-open'])
  FOUNDING.claimsOpen = false
})
