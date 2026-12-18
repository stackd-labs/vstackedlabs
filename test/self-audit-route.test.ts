import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'

// Scenario 3 at the HTTP level: POST /api/lead-magnets/results in demo mode. Its own file (and so
// its own process), because demo mode picks its .data folder from the working directory when the
// store module first loads: this moves into a temp folder before anything is imported.

const dir = mkdtempSync(path.join(tmpdir(), 'lm-route-'))
const cwd = process.cwd()
process.chdir(dir)
process.env.LEAD_MAGNET_DEMO = '1'
after(() => process.chdir(cwd))

const { POST } = await import('../app/resources/api/lead-magnets/results/route')
const { GET: track } = await import('../app/resources/r/route')
const { SAMPLE_ANSWERS } = await import('../lead-magnets/self-audit/samples')

const call = (body: unknown) =>
  POST(
    new Request('http://x/resources/api/lead-magnets/results', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'x-forwarded-for': '203.0.113.9' },
    }),
  )
const demoDb = () => JSON.parse(readFileSync(path.join(dir, '.data', 'demo-db.json'), 'utf8'))
const saved = () => demoDb().results

test('3. the results route ignores statuses sent from the browser', async () => {
  const res = await call({
    leadMagnet: 'self-audit',
    answers: SAMPLE_ANSWERS.mixed,
    statuses: { security: 'green', auth: 'green' },
    area_statuses: { security: 'green' },
    weakest_area: 'cost',
    elapsedMs: 60_000,
    hp_ref: '',
  })
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.ok(body.resultId && body.resultToken)
  const row = saved()[0]
  assert.equal(row.area_statuses.security, 'red')
  assert.equal(row.area_statuses.auth, 'red')
  assert.equal(row.weakest_area, 'security')
  assert.ok(row.ip_hash && row.ip_hash !== '203.0.113.9')
})

test('bad answers are refused; bots get a fake success and nothing is saved', async () => {
  const before = saved().length
  assert.equal((await call({ leadMagnet: 'self-audit', answers: { takes_payments: 'yes' }, elapsedMs: 60_000 })).status, 400)
  assert.equal((await call({ leadMagnet: 'before-you-launch', answers: SAMPLE_ANSWERS.mixed, elapsedMs: 60_000 })).status, 400)
  const fast = await (await call({ leadMagnet: 'self-audit', answers: SAMPLE_ANSWERS.mixed, elapsedMs: 900 })).json()
  assert.deepEqual(fast, { ok: true, resultId: null, resultToken: null, clickRef: null })
  const trap = await (await call({ leadMagnet: 'self-audit', answers: SAMPLE_ANSWERS.mixed, elapsedMs: 60_000, hp_ref: 'x' })).json()
  assert.equal(trap.resultId, null)
  assert.equal(saved().length, before)
})

test('the results screen\'s Rescue button goes through /r and is logged against that result', async () => {
  const body = await (await call({ leadMagnet: 'self-audit', answers: SAMPLE_ANSWERS.mixed, elapsedMs: 60_000 })).json()
  assert.ok(body.clickRef)
  const res = await track(new Request(`http://x/resources/r?l=rescue_form&rr=${encodeURIComponent(body.clickRef)}`))
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), 'https://dash.stackdstudiosai.com/forms/rescue')
  const click = demoDb().clicks.at(-1)
  assert.equal(click.result_id, body.resultId)
  assert.equal(click.subscriber_id, null)
  assert.equal(click.step, null)
  assert.equal(click.lead_magnet, 'self-audit')

  // A made-up reference still redirects to the allowlisted page, but isn't logged.
  const before = demoDb().clicks.length
  const fake = await track(new Request(`http://x/resources/r?l=rescue_form&rr=${body.resultId}.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA`))
  assert.equal(fake.headers.get('location'), 'https://dash.stackdstudiosai.com/forms/rescue')
  assert.equal(demoDb().clicks.length, before)
})
