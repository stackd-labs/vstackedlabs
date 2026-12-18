import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'

// The Unstuck Kit at the HTTP level, in demo mode: the optional "What do you build with?" dropdown
// and the free look's dropdown staying required. Own file (own process) because demo mode picks its
// .data folder from the working directory when the store first loads.

const dir = mkdtempSync(path.join(tmpdir(), 'lm-unstuck-route-'))
const cwd = process.cwd()
process.chdir(dir)
process.env.LEAD_MAGNET_DEMO = '1'
after(() => process.chdir(cwd))

const { POST: subscribe } = await import('../app/resources/api/lead-magnets/subscribe/route')
const { GET: track } = await import('../app/resources/r/route')

const demoDb = () => JSON.parse(readFileSync(path.join(dir, '.data', 'demo-db.json'), 'utf8'))
let ip = 10
const join = (body: Record<string, unknown>) =>
  subscribe(
    new Request('http://x/resources/api/lead-magnets/subscribe', {
      method: 'POST',
      body: JSON.stringify({ leadMagnet: 'unstuck', firstName: 'Sam', consent: true, elapsedMs: 20_000, hp_ref: '', ...body }),
      headers: { 'x-forwarded-for': `203.0.113.${ip++}` },
    }),
  )

test('the Unstuck signup works with or without "What do you build with?"; only listed answers are kept', async () => {
  const cases: Array<[unknown, string | null]> = [
    [undefined, null],
    ['', null],
    ['Notepad', null],
    [42, null],
    ['Bolt', 'Bolt'],
  ]
  for (const [i, [builtWith, saved]] of cases.entries()) {
    const res = await join({ email: `u${i}@example.com`, builtWith })
    assert.equal(res.status, 200, String(builtWith))
    assert.deepEqual(await res.json(), { ok: true, emailed: true })
    const sub = demoDb().subscribers.at(-1)
    assert.equal(sub.lead_magnet, 'unstuck')
    assert.equal(sub.built_with ?? null, saved, String(builtWith))
    assert.equal(demoDb().site_intake.at(-1).answers.form, 'unstuck')
  }
})

test('consent is still required', async () => {
  const res = await join({ email: 'noconsent@example.com', consent: false })
  assert.equal(res.status, 400)
})

test('the free look dropdown stays required', async () => {
  const res = await subscribe(
    new Request('http://x/resources/api/lead-magnets/subscribe', {
      method: 'POST',
      body: JSON.stringify({ leadMagnet: 'free-look', email: 'fl@example.com', consent: true, elapsedMs: 20_000, hp_ref: '' }),
      headers: { 'x-forwarded-for': '198.51.100.9' },
    }),
  )
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Please choose what you built it with.')
})

test('/r?l=discord&p=unstuck redirects to the Discord and is logged as a page click', async () => {
  const res = await track(new Request('http://x/resources/r?l=discord&p=unstuck'))
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), 'https://discord.gg/3CYtcjavfd')
  const c = demoDb().clicks.at(-1)
  assert.deepEqual([c.subscriber_id, c.lead_magnet, c.step, c.link_key], [null, 'unstuck', null, 'discord'])
})
