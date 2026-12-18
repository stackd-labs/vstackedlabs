import assert from 'node:assert/strict'
import { test } from 'node:test'
import { QUESTIONS } from '../lead-magnets/self-audit/questions'
import { cleanAnswers, scoreAudit, statusMap, type AuditAnswers } from '../lib/lead-magnets/self-audit-score'

const allYes = (): AuditAnswers => Object.fromEntries([['takes_payments', 'yes'], ...QUESTIONS.map((q) => [q.id, 'yes'])])
const status = (a: AuditAnswers) => statusMap(scoreAudit(a))

test('24 questions, 3 per area, critical/soon as listed', () => {
  assert.equal(QUESTIONS.length, 24)
  const soon = QUESTIONS.filter((q) => q.severity === 'soon').map((q) => q.id)
  assert.deepEqual(soon, ['q15', 'q19', 'q20', 'q21', 'q22', 'q23', 'q24'])
})

test('all green: every area LOOKS GOOD, no weakest area', () => {
  const r = scoreAudit(allYes())
  assert.ok(r.areas.every((a) => a.status === 'green'))
  assert.equal(r.weakest, null)
  assert.equal(r.redCount, 0)
  assert.equal(r.yellowCount, 0)
  assert.equal(r.applicableCount, 8)
  assert.deepEqual(r.areas.map((a) => `${a.checked}/${a.total}`), Array(8).fill('3/3'))
})

test('a single critical No makes that area red and the weakest', () => {
  const r = scoreAudit({ ...allYes(), q07: 'no' })
  assert.equal(statusMap(r).auth, 'red')
  assert.equal(r.redCount, 1)
  assert.equal(r.weakest, 'auth')
  assert.equal(r.areas.find((a) => a.area === 'auth')!.checked, 2)
})

test('Not sure on a critical question counts as a gap (red)', () => {
  const r = scoreAudit({ ...allYes(), q04: 'not_sure' })
  assert.equal(statusMap(r).database, 'red')
  assert.equal(r.areas.find((a) => a.area === 'database')!.gaps[0].answer, 'not_sure')
})

test('soon-only gaps make the area yellow, never red', () => {
  const r = scoreAudit({ ...allYes(), q15: 'no', q22: 'not_sure', q23: 'no', q24: 'no' })
  const s = statusMap(r)
  assert.equal(s.apis, 'yellow')
  assert.equal(s.cost, 'yellow')
  assert.equal(r.redCount, 0)
  assert.equal(r.yellowCount, 2)
  assert.equal(r.weakest, 'cost') // 3 gaps beats APIs' 1
})

test('a critical gap beats any number of soon gaps in the same area', () => {
  assert.equal(status({ ...allYes(), q13: 'no', q15: 'no' }).apis, 'red')
})

test('Payments not applicable: answers for its questions are not needed and ignored', () => {
  const a: AuditAnswers = allYes()
  a.takes_payments = 'no'
  delete a.q10
  delete a.q11
  a.q12 = 'no' // left over from before they changed the gate answer
  const clean = cleanAnswers(a)!
  assert.ok(clean)
  assert.equal(clean.q12, undefined)
  const r = scoreAudit(clean)
  assert.equal(statusMap(r).payments, 'na')
  assert.equal(r.applicableCount, 7)
  assert.equal(r.weakest, null)
})

test('Payments answered Yes needs all three of its questions', () => {
  const a = allYes()
  delete a.q11
  assert.equal(cleanAnswers(a), null)
})

test('weakest: red beats yellow even with fewer gaps', () => {
  const r = scoreAudit({ ...allYes(), q19: 'no', q20: 'no', q21: 'no', q18: 'not_sure' })
  assert.equal(r.weakest, 'deploys')
})

test('weakest: same status, most No/Not sure wins', () => {
  const r = scoreAudit({ ...allYes(), q01: 'no', q16: 'no', q17: 'no' })
  assert.equal(r.weakest, 'deploys')
})

test('weakest: full tie goes to the fixed order (Security, Database, Auth, ...)', () => {
  assert.equal(scoreAudit({ ...allYes(), q07: 'no', q04: 'no', q16: 'no' }).weakest, 'database')
  assert.equal(scoreAudit({ ...allYes(), q24: 'no', q19: 'no' }).weakest, 'performance')
  assert.equal(scoreAudit({ ...allYes(), q10: 'no', q13: 'no' }).weakest, 'payments')
})

test('cleanAnswers drops unknown keys and rejects bad values', () => {
  const a = { ...allYes(), area_statuses: { security: 'green' }, weakest: 'cost', q99: 'yes' } as Record<string, unknown>
  const clean = cleanAnswers(a)!
  assert.deepEqual(Object.keys(clean).sort(), Object.keys(allYes()).sort())
  assert.equal(cleanAnswers({ ...allYes(), q01: 'maybe' }), null)
  assert.equal(cleanAnswers({ ...allYes(), takes_payments: 'not_sure' }), null)
  assert.equal(cleanAnswers(null), null)
  assert.equal(cleanAnswers([]), null)
})
