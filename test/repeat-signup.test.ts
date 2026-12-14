import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { beforeEach, test } from 'node:test'
import type { Deps } from '../lib/lead-magnets/deps'
import type { Mailer, OutgoingEmail } from '../lib/lead-magnets/mailer'
import { getLeadMagnet } from '../lib/lead-magnets/registry'
import { signup, unsubscribe, type SignupInput } from '../lib/lead-magnets/service'
import { createDemoStore } from '../lib/lead-magnets/store-demo'
import type { Store } from '../lib/lead-magnets/store'

// Repeat signups resend email 1. Someone typing another person's address must not be able to use
// that to mail them over and over, or to mail someone who unsubscribed.

const HOUR = 60 * 60_000
const byl = getLeadMagnet('before-you-launch')!

let store: Store
let sent: OutgoingEmail[]
let clock: Date
let deps: Deps

beforeEach(() => {
  store = createDemoStore(mkdtempSync(path.join(tmpdir(), 'lm-repeat-')))
  sent = []
  clock = new Date()
  const mailer: Mailer = {
    async send(e) {
      sent.push(e)
      return { id: `fake-${sent.length}` }
    },
  }
  deps = { store, mailer, now: () => new Date(clock) }
})

const input = (ipHash = 'ip-1'): SignupInput => ({
  magnet: byl,
  email: 'someone@example.com',
  firstName: null,
  ipHash,
  source: null,
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  referrer: null,
})

test('repeat signups resend email 1 at most once every 6 hours, from any IP', async () => {
  assert.equal((await signup(deps, input())).kind, 'new')
  assert.equal(sent.length, 1)
  for (const [i, minutes] of [11, 30, 90, 200].entries()) {
    clock = new Date(clock.getTime() + minutes * 60_000)
    assert.deepEqual(await signup(deps, input(`ip-${i + 2}`)), { kind: 'repeat', emailed: true })
  }
  assert.equal(sent.length, 1, 'no resend inside 6 hours')
  clock = new Date(clock.getTime() + 30 * 60_000) // 361 minutes after email 1
  await signup(deps, input('ip-9'))
  assert.equal(sent.length, 2, 'one resend after 6 hours')
})

test('an unsubscribed address gets nothing more, and the visitor sees the usual answer', async () => {
  await signup(deps, input())
  const sub = (await store.findSubscriber('someone@example.com', byl.slug))!
  await unsubscribe(deps, sub.unsubscribe_token)
  clock = new Date(clock.getTime() + 24 * HOUR)
  assert.deepEqual(await signup(deps, input('ip-2')), { kind: 'repeat', emailed: true })
  assert.equal(sent.length, 1)
})

test('repeat signups sent at the same moment resend email 1 only once', async () => {
  await signup(deps, input())
  clock = new Date(clock.getTime() + 7 * HOUR)
  const out = await Promise.all([1, 2, 3, 4, 5].map((n) => signup(deps, input(`ip-${n + 1}`))))
  assert.ok(out.every((o) => o.kind === 'repeat'))
  assert.equal(sent.length, 2, 'email 1 plus exactly one resend')
})
