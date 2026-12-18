/**
 * What the lead magnet flows need from the database. Two implementations:
 *   - store-supabase.ts: production. Service role key, dash schema. Server only.
 *   - store-demo.ts: local only (LEAD_MAGNET_DEMO=1), a JSON file under .data/.
 */

export type SendStatus = 'scheduled' | 'sending' | 'sent' | 'failed' | 'skipped'

export interface Subscriber {
  id: string
  intake_id: string | null
  email: string
  first_name: string | null
  lead_magnet: string
  source: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  referrer: string | null
  ip_hash: string | null
  consent_text: string | null
  consented_at: string | null
  unsubscribe_token: string
  unsubscribed_at: string | null
  welcome_last_sent_at: string | null
  /** The free look's "What did you build it with?" answer (sql/2026-12-15_free_look.sql). Only set for that lead magnet. */
  built_with?: string | null
  created_at: string
}

export type NewSubscriber = Omit<Subscriber, 'id' | 'created_at' | 'unsubscribed_at'>

export interface SendRow {
  id: string
  subscriber_id: string
  step: number
  variant: string | null
  scheduled_for: string
  status: SendStatus
  attempts: number
  claimed_at: string | null
  sent_at: string | null
  resend_id: string | null
  error: string | null
  created_at: string
}

export type NewSend = Pick<SendRow, 'subscriber_id' | 'step' | 'scheduled_for'>

/** One completed quiz (the Self-Audit). Saved with or without an email; linked on opt-in. */
export interface ResultRow {
  id: string
  lead_magnet: string
  subscriber_id: string | null
  /** The cleaned raw answers. Statuses are always recalculated from these on the server. */
  answers: Record<string, string>
  area_statuses: Record<string, string>
  weakest_area: string | null
  red_count: number
  yellow_count: number
  source: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  referrer: string | null
  ip_hash: string | null
  /** Hash of the one-time token the page got back; the opt-in must show the token to link the result. */
  claim_token_hash: string | null
  claimed_at: string | null
  created_at: string
}

export type NewResult = Omit<ResultRow, 'id' | 'created_at' | 'subscriber_id' | 'claimed_at'>

export interface IntakeRow {
  ref: string
  name: string
  email: string
  answers: Record<string, unknown>
}

export interface Store {
  /** Saves the signup to dash.site_intake so staff see it in Stackddash. Returns its id. */
  insertIntake(row: IntakeRow): Promise<string>
  countSignupsFromIp(ipHash: string, sinceIso: string): Promise<number>
  findSubscriber(email: string, leadMagnet: string): Promise<Subscriber | null>
  findSubscriberByToken(token: string): Promise<Subscriber | null>
  getSubscriber(id: string): Promise<Subscriber | null>
  /** Returns null when (email, lead_magnet) already exists (a double-click race). */
  insertSubscriber(row: NewSubscriber): Promise<Subscriber | null>
  updateSubscriber(id: string, patch: Partial<Subscriber>): Promise<void>
  /**
   * Sets welcome_last_sent_at to nowIso in one step, only if the subscriber hasn't unsubscribed and
   * email 1 was last sent at or before lastBeforeIso (or never). True if this call got the slot, false if another
   * request did (so parallel repeat signups can't all send).
   */
  claimWelcomeResend(id: string, nowIso: string, lastBeforeIso: string): Promise<boolean>
  /** Inserts steps; a (subscriber_id, step) that already exists is left alone. */
  insertSends(rows: NewSend[]): Promise<void>
  getSend(subscriberId: string, step: number): Promise<SendRow | null>
  /**
   * Rows the cron may work on, oldest first: scheduled and due; failed and due with attempts left
   * and not already tried in this run (claimed before retryBeforeIso); or stuck in 'sending' since
   * before staleBeforeIso (a run that died mid-send).
   */
  dueSends(nowIso: string, maxAttempts: number, staleBeforeIso: string, retryBeforeIso: string, limit: number): Promise<SendRow[]>
  /**
   * Moves a row to 'sending' only if nobody else changed it since it was read (same status and
   * attempts). Returns the claimed row, or null if another run got it first.
   */
  claimSend(row: SendRow, nowIso: string): Promise<SendRow | null>
  updateSend(id: string, patch: Partial<SendRow>): Promise<void>
  /**
   * Marks every still-scheduled step of a subscriber as skipped (only steps >= fromStep, when given).
   * The reason goes in the `error` column: with status 'skipped' it is the skip reason, not a failure.
   */
  skipScheduled(subscriberId: string, reason: string, fromStep?: number): Promise<void>
  /** True when the subscriber has any step still scheduled (their sequence is running). */
  hasScheduled(subscriberId: string): Promise<boolean>
  /**
   * For sequences that give way (LeadMagnetConfig.giveWay): true when the same email address, under
   * any other subscriber row that hasn't unsubscribed, has a send that went out at or after
   * `sentSinceIso`, or one scheduled or sending that is due by `dueByIso`.
   */
  otherSequenceActivity(email: string, exceptSubscriberId: string, sentSinceIso: string, dueByIso: string): Promise<boolean>
  /**
   * Subscribers of a lead magnet who were sent this version of this step and haven't unsubscribed
   * (the free look's "spots are open" email goes to everyone who got email 2's 'closed' version).
   */
  subscriberIdsSentVariant(leadMagnet: string, step: number, variant: string): Promise<string[]>
  /**
   * Email clicks carry the subscriber (and the step). Results-screen clicks have no subscriber and
   * no step, and carry the quiz result's id instead. Page clicks (pageLinks) have neither.
   */
  insertClick(row: { subscriber_id: string | null; lead_magnet: string; step: number | null; link_key: string; result_id?: string | null }): Promise<void>

  // Quiz results (dash.lead_magnet_results)
  insertResult(row: NewResult): Promise<ResultRow>
  countResultsFromIp(ipHash: string, sinceIso: string): Promise<number>
  /** The result with this id and claim token hash that nobody has linked yet, or null. */
  findClaimableResult(id: string, tokenHash: string): Promise<ResultRow | null>
  /** Links an unclaimed result to a subscriber. Returns null if it was already claimed (a race). */
  claimResult(id: string, tokenHash: string, subscriberId: string, nowIso: string): Promise<ResultRow | null>
  /** The subscriber's most recently linked result (latest wins on a repeat opt-in). */
  latestResultFor(subscriberId: string): Promise<ResultRow | null>
}
