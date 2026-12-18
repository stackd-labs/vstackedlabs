import { createClient } from '@supabase/supabase-js'
import type { IntakeRow, NewResult, NewSend, NewSubscriber, ResultRow, SendRow, Store, Subscriber } from './store'

// Server only. The service role key bypasses RLS, so this file must never be imported by a
// 'use client' component (none of the browser code touches Supabase at all).

const SUBSCRIBERS = 'lead_magnet_subscribers'
const SENDS = 'lead_magnet_email_sends'
const CLICKS = 'lead_magnet_clicks'
const RESULTS = 'lead_magnet_results'

function fail(what: string, error: { message: string; code?: string } | null): never {
  throw new Error(`[lead-magnets] ${what} failed: ${error?.code ?? ''} ${error?.message ?? 'unknown error'}`)
}

export function createSupabaseStore(): Store | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    db: { schema: process.env.NEXT_PUBLIC_DB_SCHEMA || 'dash' },
  })

  return {
    async insertIntake(row: IntakeRow) {
      const base = { ...row, source: 'website' }
      let res = await db.from('site_intake').insert({ ...base, kind: 'guide' }).select('id').single()
      // Same fallback as the main site's launch guide: if 'guide' isn't in the kind check yet, save as 'other'.
      if (res.error?.code === '23514') res = await db.from('site_intake').insert({ ...base, kind: 'other' }).select('id').single()
      if (res.error || !res.data) fail('site_intake insert', res.error)
      return res.data.id as string
    },

    async countSignupsFromIp(ipHash, sinceIso) {
      const { count, error } = await db
        .from(SUBSCRIBERS)
        .select('id', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', sinceIso)
      if (error) fail('ip count', error)
      return count ?? 0
    },

    async findSubscriber(email, leadMagnet) {
      const { data, error } = await db.from(SUBSCRIBERS).select('*').eq('email', email).eq('lead_magnet', leadMagnet).maybeSingle()
      if (error) fail('subscriber lookup', error)
      return (data as Subscriber) ?? null
    },

    async findSubscriberByToken(token) {
      const { data, error } = await db.from(SUBSCRIBERS).select('*').eq('unsubscribe_token', token).maybeSingle()
      if (error) fail('token lookup', error)
      return (data as Subscriber) ?? null
    },

    async getSubscriber(id) {
      const { data, error } = await db.from(SUBSCRIBERS).select('*').eq('id', id).maybeSingle()
      if (error) fail('subscriber get', error)
      return (data as Subscriber) ?? null
    },

    async insertSubscriber(row: NewSubscriber) {
      const { data, error } = await db.from(SUBSCRIBERS).insert(row).select('*').single()
      if (error?.code === '23505') return null
      if (error || !data) fail('subscriber insert', error)
      return data as Subscriber
    },

    async updateSubscriber(id, patch) {
      const { error } = await db.from(SUBSCRIBERS).update(patch).eq('id', id)
      if (error) fail('subscriber update', error)
    },

    async claimWelcomeResend(id, nowIso, lastBeforeIso) {
      const { data, error } = await db
        .from(SUBSCRIBERS)
        .update({ welcome_last_sent_at: nowIso })
        .eq('id', id)
        .is('unsubscribed_at', null)
        .or(`welcome_last_sent_at.is.null,welcome_last_sent_at.lte."${lastBeforeIso}"`)
        .select('id')
      if (error) fail('claim welcome resend', error)
      return ((data as unknown[]) ?? []).length > 0
    },

    async insertSends(rows: NewSend[]) {
      if (!rows.length) return
      const { error } = await db.from(SENDS).upsert(rows, { onConflict: 'subscriber_id,step', ignoreDuplicates: true })
      if (error) fail('sends insert', error)
    },

    async getSend(subscriberId, step) {
      const { data, error } = await db.from(SENDS).select('*').eq('subscriber_id', subscriberId).eq('step', step).maybeSingle()
      if (error) fail('send get', error)
      return (data as SendRow) ?? null
    },

    async dueSends(nowIso, maxAttempts, staleBeforeIso, retryBeforeIso, limit) {
      const { data, error } = await db
        .from(SENDS)
        .select('*')
        .lte('scheduled_for', nowIso)
        .or(
          [
            'status.eq.scheduled',
            `and(status.eq.failed,attempts.lt.${maxAttempts},claimed_at.lt."${retryBeforeIso}")`,
            `and(status.eq.sending,attempts.lt.${maxAttempts},claimed_at.lt."${staleBeforeIso}")`,
          ].join(','),
        )
        .order('scheduled_for', { ascending: true })
        .limit(limit)
      if (error) fail('due sends', error)
      return (data as SendRow[]) ?? []
    },

    async claimSend(row, nowIso) {
      const { data, error } = await db
        .from(SENDS)
        .update({ status: 'sending', attempts: row.attempts + 1, claimed_at: nowIso, error: null })
        .eq('id', row.id)
        .eq('status', row.status)
        .eq('attempts', row.attempts)
        .select('*')
      if (error) fail('claim send', error)
      return (data as SendRow[])[0] ?? null
    },

    async updateSend(id, patch) {
      const { error } = await db.from(SENDS).update(patch).eq('id', id)
      if (error) fail('send update', error)
    },

    async skipScheduled(subscriberId, reason, fromStep) {
      // With status 'skipped', `error` holds the skip reason (e.g. 'unsubscribed'), not a failure.
      const { error } = await db
        .from(SENDS)
        .update({ status: 'skipped', error: reason })
        .eq('subscriber_id', subscriberId)
        .eq('status', 'scheduled')
        .gte('step', fromStep ?? 1)
      if (error) fail('skip scheduled', error)
    },

    async hasScheduled(subscriberId) {
      const { count, error } = await db
        .from(SENDS)
        .select('id', { count: 'exact', head: true })
        .eq('subscriber_id', subscriberId)
        .eq('status', 'scheduled')
      if (error) fail('scheduled check', error)
      return (count ?? 0) > 0
    },

    async otherSequenceActivity(email, exceptSubscriberId, sentSinceIso, dueByIso) {
      const { data: others, error } = await db.from(SUBSCRIBERS).select('id').eq('email', email).neq('id', exceptSubscriberId).is('unsubscribed_at', null)
      if (error) fail('other sequences lookup', error)
      const ids = ((others as { id: string }[] | null) ?? []).map((o) => o.id)
      if (!ids.length) return false
      const { count, error: sendsError } = await db
        .from(SENDS)
        .select('id', { count: 'exact', head: true })
        .in('subscriber_id', ids)
        .or(`and(status.eq.sent,sent_at.gte."${sentSinceIso}"),and(status.in.(scheduled,sending),scheduled_for.lte."${dueByIso}")`)
      if (sendsError) fail('other sequences sends', sendsError)
      return (count ?? 0) > 0
    },

    async subscriberIdsSentVariant(leadMagnet, step, variant) {
      const ids: string[] = []
      const PAGE = 1000
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from(SENDS)
          .select(`subscriber_id, ${SUBSCRIBERS}!inner(lead_magnet, unsubscribed_at)`)
          .eq('step', step)
          .eq('variant', variant)
          .eq('status', 'sent')
          .eq(`${SUBSCRIBERS}.lead_magnet`, leadMagnet)
          .is(`${SUBSCRIBERS}.unsubscribed_at`, null)
          .order('id')
          .range(from, from + PAGE - 1)
        if (error) fail('sent variant list', error)
        const rows = (data ?? []) as Array<{ subscriber_id: string }>
        ids.push(...rows.map((r) => r.subscriber_id))
        if (rows.length < PAGE) return ids
      }
    },

    async insertClick(row) {
      const { error } = await db.from(CLICKS).insert(row)
      if (error) fail('click insert', error)
    },

    async insertResult(row: NewResult) {
      const { data, error } = await db.from(RESULTS).insert(row).select('*').single()
      if (error || !data) fail('result insert', error)
      return data as ResultRow
    },

    async countResultsFromIp(ipHash, sinceIso) {
      const { count, error } = await db
        .from(RESULTS)
        .select('id', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', sinceIso)
      if (error) fail('result ip count', error)
      return count ?? 0
    },

    async findClaimableResult(id, tokenHash) {
      const { data, error } = await db
        .from(RESULTS)
        .select('*')
        .eq('id', id)
        .eq('claim_token_hash', tokenHash)
        .is('subscriber_id', null)
        .maybeSingle()
      if (error) fail('result lookup', error)
      return (data as ResultRow) ?? null
    },

    async claimResult(id, tokenHash, subscriberId, nowIso) {
      // Only links a result nobody has claimed yet, so a token works once.
      const { data, error } = await db
        .from(RESULTS)
        .update({ subscriber_id: subscriberId, claimed_at: nowIso })
        .eq('id', id)
        .eq('claim_token_hash', tokenHash)
        .is('subscriber_id', null)
        .select('*')
      if (error) fail('result claim', error)
      return (data as ResultRow[])[0] ?? null
    },

    async latestResultFor(subscriberId) {
      const { data, error } = await db
        .from(RESULTS)
        .select('*')
        .eq('subscriber_id', subscriberId)
        .order('claimed_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) fail('latest result', error)
      return (data as ResultRow) ?? null
    },
  }
}
