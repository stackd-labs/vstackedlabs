import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import type { ResultRow, SendRow, Store, Subscriber } from './store'

/**
 * LOCAL ONLY (LEAD_MAGNET_DEMO=1 with `next dev`). A JSON file standing in for the three tables
 * and dash.site_intake, so the whole funnel can be clicked through and tested without touching
 * live data. Mirrors the SQL's rules: unique (email, lead_magnet), unique (subscriber_id, step),
 * unique token, and the claim-before-send check.
 */

interface DemoDb {
  site_intake: Array<Record<string, unknown> & { id: string }>
  subscribers: Subscriber[]
  sends: SendRow[]
  clicks: Array<{ id: string; subscriber_id: string | null; lead_magnet: string; step: number | null; link_key: string; result_id?: string | null; clicked_at: string }>
  results: ResultRow[]
}

export const DEMO_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), '.data')

/** `dir` defaults to .data/ under the app; tests pass a temp folder. */
export function createDemoStore(dir: string = DEMO_DIR): Store {
  const FILE = path.join(dir, 'demo-db.json')

  function load(): DemoDb {
    try {
      // `results` was added with the Self-Audit; older demo files don't have it yet.
      return { results: [], ...(JSON.parse(readFileSync(FILE, 'utf8')) as Partial<DemoDb>) } as DemoDb
    } catch {
      return { site_intake: [], subscribers: [], sends: [], clicks: [], results: [] }
    }
  }

  function save(db: DemoDb) {
    mkdirSync(dir, { recursive: true })
    const tmp = `${FILE}.${process.pid}.tmp`
    writeFileSync(tmp, JSON.stringify(db, null, 2))
    renameSync(tmp, FILE)
  }

  function tx<T>(fn: (db: DemoDb) => T): T {
    const db = load()
    const out = fn(db)
    save(db)
    return out
  }

  return {
    async insertIntake(row) {
      return tx((db) => {
        const id = randomUUID()
        db.site_intake.push({ id, kind: 'guide', source: 'website', created_at: new Date().toISOString(), ...row })
        return id
      })
    },
    async countSignupsFromIp(ipHash, sinceIso) {
      return load().subscribers.filter((s) => s.ip_hash === ipHash && s.created_at >= sinceIso).length
    },
    async findSubscriber(email, leadMagnet) {
      return load().subscribers.find((s) => s.email === email && s.lead_magnet === leadMagnet) ?? null
    },
    async findSubscriberByToken(token) {
      return load().subscribers.find((s) => s.unsubscribe_token === token) ?? null
    },
    async getSubscriber(id) {
      return load().subscribers.find((s) => s.id === id) ?? null
    },
    async insertSubscriber(row) {
      return tx((db) => {
        if (db.subscribers.some((s) => s.email === row.email && s.lead_magnet === row.lead_magnet)) return null
        const sub: Subscriber = { ...row, id: randomUUID(), unsubscribed_at: null, created_at: new Date().toISOString() }
        db.subscribers.push(sub)
        return sub
      })
    },
    async updateSubscriber(id, patch) {
      tx((db) => {
        const s = db.subscribers.find((x) => x.id === id)
        if (s) Object.assign(s, patch)
      })
    },
    async claimWelcomeResend(id, nowIso, lastBeforeIso) {
      return tx((db) => {
        const s = db.subscribers.find((x) => x.id === id)
        if (!s || s.unsubscribed_at || (s.welcome_last_sent_at && s.welcome_last_sent_at > lastBeforeIso)) return false
        s.welcome_last_sent_at = nowIso
        return true
      })
    },
    async insertSends(rows) {
      tx((db) => {
        for (const r of rows) {
          if (db.sends.some((s) => s.subscriber_id === r.subscriber_id && s.step === r.step)) continue
          db.sends.push({
            ...r,
            id: randomUUID(),
            variant: null,
            status: 'scheduled',
            attempts: 0,
            claimed_at: null,
            sent_at: null,
            resend_id: null,
            error: null,
            created_at: new Date().toISOString(),
          })
        }
      })
    },
    async getSend(subscriberId, step) {
      return load().sends.find((s) => s.subscriber_id === subscriberId && s.step === step) ?? null
    },
    async dueSends(nowIso, maxAttempts, staleBeforeIso, retryBeforeIso, limit) {
      return load()
        .sends.filter(
          (s) =>
            s.scheduled_for <= nowIso &&
            (s.status === 'scheduled' ||
              (s.status === 'failed' && s.attempts < maxAttempts && (s.claimed_at ?? '') < retryBeforeIso) ||
              (s.status === 'sending' && s.attempts < maxAttempts && (s.claimed_at ?? '') < staleBeforeIso)),
        )
        .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))
        .slice(0, limit)
    },
    async claimSend(row, nowIso) {
      return tx((db) => {
        const s = db.sends.find((x) => x.id === row.id)
        if (!s || s.status !== row.status || s.attempts !== row.attempts) return null
        Object.assign(s, { status: 'sending', attempts: row.attempts + 1, claimed_at: nowIso, error: null })
        return { ...s }
      })
    },
    async updateSend(id, patch) {
      tx((db) => {
        const s = db.sends.find((x) => x.id === id)
        if (s) Object.assign(s, patch)
      })
    },
    async skipScheduled(subscriberId, reason, fromStep) {
      tx((db) => {
        for (const s of db.sends)
          if (s.subscriber_id === subscriberId && s.status === 'scheduled' && s.step >= (fromStep ?? 1)) Object.assign(s, { status: 'skipped', error: reason })
      })
    },
    async hasScheduled(subscriberId) {
      return load().sends.some((s) => s.subscriber_id === subscriberId && s.status === 'scheduled')
    },
    async otherSequenceActivity(email, exceptSubscriberId, sentSinceIso, dueByIso) {
      const db = load()
      const ids = new Set(db.subscribers.filter((s) => s.email === email && s.id !== exceptSubscriberId && !s.unsubscribed_at).map((s) => s.id))
      return db.sends.some(
        (s) =>
          ids.has(s.subscriber_id) &&
          ((s.status === 'sent' && (s.sent_at ?? '') >= sentSinceIso) || ((s.status === 'scheduled' || s.status === 'sending') && s.scheduled_for <= dueByIso)),
      )
    },
    async subscriberIdsSentVariant(leadMagnet, step, variant) {
      const db = load()
      const live = new Set(db.subscribers.filter((s) => s.lead_magnet === leadMagnet && !s.unsubscribed_at).map((s) => s.id))
      return db.sends.filter((s) => live.has(s.subscriber_id) && s.step === step && s.variant === variant && s.status === 'sent').map((s) => s.subscriber_id)
    },
    async insertClick(row) {
      tx((db) => {
        db.clicks.push({ ...row, id: randomUUID(), clicked_at: new Date().toISOString() })
      })
    },
    async insertResult(row) {
      return tx((db) => {
        const r: ResultRow = { ...row, id: randomUUID(), subscriber_id: null, claimed_at: null, created_at: new Date().toISOString() }
        db.results.push(r)
        return r
      })
    },
    async countResultsFromIp(ipHash, sinceIso) {
      return load().results.filter((r) => r.ip_hash === ipHash && r.created_at >= sinceIso).length
    },
    async findClaimableResult(id, tokenHash) {
      return load().results.find((r) => r.id === id && r.claim_token_hash === tokenHash && !r.subscriber_id) ?? null
    },
    async claimResult(id, tokenHash, subscriberId, nowIso) {
      return tx((db) => {
        const r = db.results.find((x) => x.id === id && x.claim_token_hash === tokenHash && !x.subscriber_id)
        if (!r) return null
        Object.assign(r, { subscriber_id: subscriberId, claimed_at: nowIso })
        return { ...r }
      })
    },
    async latestResultFor(subscriberId) {
      return (
        load()
          .results.filter((r) => r.subscriber_id === subscriberId)
          .sort((a, b) => (b.claimed_at ?? '').localeCompare(a.claimed_at ?? ''))[0] ?? null
      )
    },
  }
}
