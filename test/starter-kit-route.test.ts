import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'

// The Starter Kit at the HTTP level, in demo mode: the required "What kind of work are you looking
// for?" dropdown (saved in site_intake only), and the page click. Own file (own process) because demo
// mode picks its .data folder from the working directory when the store first loads.

const dir = mkdtempSync(path.join(tmpdir(), 'lm-starter-route-'))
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
      body: JSON.stringify({ leadMagnet: 'starter-kit', firstName: 'Sam', consent: true, elapsedMs: 20_000, hp_ref: '', ...body }),
      headers: { 'x-forwarded-for': `203.0.113.${ip++}` },
    }),
  )

test('"What kind of work are you looking for?" is required, and only the listed answers are accepted', async () => {
  for (const [i, workInterest] of [undefined, '', 'Shifts', 42].entries()) {
    const res = await join({ email: `bad${i}@example.com`, workInterest })
    assert.equal(res.status, 400, String(workInterest))
    assert.equal((await res.json()).error, "Please choose what kind of work you're looking for.")
  }
  // Nothing was saved: the demo database file isn't even created until the first signup.
  assert.equal(existsSync(path.join(dir, '.data', 'demo-db.json')), false)
})

test('a valid signup saves work_interest in site_intake only, and sends email 1', async () => {
  const res = await join({ email: 'w@example.com', workInterest: 'Social media', builtWith: 'Bolt' })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true, emailed: true })
  const sub = demoDb().subscribers.at(-1)
  assert.equal(sub.lead_magnet, 'starter-kit')
  assert.equal('work_interest' in sub, false)
  assert.equal('built_with' in sub, false)
  const intake = demoDb().site_intake.at(-1)
  assert.equal(intake.answers.form, 'starter-kit')
  assert.equal(intake.answers.work_interest, 'Social media')
  assert.equal('built_with' in intake.answers, false)
})

test('consent is still required', async () => {
  const res = await join({ email: 'noconsent@example.com', workInterest: 'Design', consent: false })
  assert.equal(res.status, 400)
})

test('/r?l=excel_waitlist&p=starter-kit redirects to the Excel waitlist and is logged as a page click', async () => {
  const res = await track(new Request('http://x/resources/r?l=excel_waitlist&p=starter-kit'))
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), 'https://excel.stackdstudiosai.com/waitlist')
  const c = demoDb().clicks.at(-1)
  assert.deepEqual([c.subscriber_id, c.lead_magnet, c.step, c.link_key], [null, 'starter-kit', null, 'excel_waitlist'])
})
