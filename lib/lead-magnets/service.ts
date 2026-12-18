import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { FREE_LOOK, isLinkKey, linkTarget, UNSTUCK } from '../links'
import { resourcesUrl } from '../site'
import type { Deps } from './deps'
import { renderEmail } from './email'
import { getLeadMagnet, LEAD_MAGNETS } from './registry'
import { cleanAnswers, scoreAudit, statusMap, type AuditResult } from './self-audit-score'
import type { ResultRow, SendRow, Subscriber } from './store'
import type { EmailStep, LeadMagnetConfig } from './types'

// The rules every lead magnet shares. Routes stay thin and call these.

/** A failed send is retried on later cron runs until it has been tried this many times. */
export const MAX_ATTEMPTS = 3
/** A row left in 'sending' this long (a run that crashed mid-send) may be picked up again. */
const STALE_SENDING_MS = 15 * 60_000
/** New signups allowed from one IP per hour. */
export const SIGNUPS_PER_IP_PER_HOUR = 10
/** A repeat signup resends email 1 at most this often (unless it brings a new quiz result). */
// Repeat signups resend email 1, so anyone typing someone else's address could use the form to mail
// them. These caps bound that: at most one resend every 6 hours per address, or one a minute when they
// bring a new quiz result (each result is single-use and saving results is limited per IP).
const WELCOME_RESEND_COOLDOWN_MS = 6 * 60 * 60_000
const NEW_RESULT_RESEND_FLOOR_MS = 60_000
/** Completed quizzes saved from one IP per hour. */
export const RESULTS_PER_IP_PER_HOUR = 20

const DAY_MS = 24 * 60 * 60_000

export function newToken(): string {
  return randomBytes(24).toString('base64url')
}

function serverSecret(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.CRON_SECRET || 'local-demo'
}

/** HMAC of the IP so the database never holds raw addresses. */
export function hashIp(ip: string): string {
  return createHmac('sha256', `lead-magnet-ip:v1:${serverSecret()}`).update(ip).digest('base64url').slice(0, 32)
}

/**
 * The reference the results screen puts on its tracked links: "<result id>.<HMAC of the id>".
 * Only the server can make one, so nobody can log clicks against a result they didn't get back
 * themselves. It is separate from the claim token, so a link that ends up in a log can't be used
 * to claim the result.
 */
export function resultClickRef(resultId: string): string {
  const mac = createHmac('sha256', `lead-magnet-result-click:v1:${serverSecret()}`).update(resultId).digest('base64url').slice(0, 32)
  return `${resultId}.${mac}`
}

/** The result id in a click reference, or null when the reference is missing, malformed or forged. */
export function resultIdFromClickRef(ref: string | null): string | null {
  if (!ref || ref.length > 120) return null
  const id = ref.split('.')[0]
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const want = Buffer.from(resultClickRef(id))
  const got = Buffer.from(ref)
  return want.length === got.length && timingSafeEqual(want, got) ? id : null
}

/** Claim tokens are stored hashed, so the table alone can't be used to link someone else's result. */
export function hashToken(token: string): string {
  return createHash('sha256').update(`lead-magnet-claim:v1:${token}`).digest('base64url')
}

function makeRef() {
  return 'STK-' + randomBytes(4).toString('hex').slice(0, 5).toUpperCase()
}

function stepOf(magnet: LeadMagnetConfig, step: number): EmailStep | null {
  return magnet.steps.find((s) => s.step === step) ?? null
}

/** Thrown when a step can't be built (e.g. a Self-Audit subscriber with no stored result). The row is skipped, not retried. */
class SkipSend extends Error {}

async function sendStep(deps: Deps, magnet: LeadMagnetConfig, sub: Subscriber, def: EmailStep, idempotencyKey?: string) {
  const result = magnet.usesResult ? await deps.store.latestResultFor(sub.id) : null
  if (magnet.usesResult && !result) throw new SkipSend('no stored result')
  const content = def.email({ result })
  if (!content) throw new SkipSend('not sendable now')
  const r = renderEmail(magnet, content, { firstName: sub.first_name, token: sub.unsubscribe_token, step: def.step })
  const { id } = await deps.mailer.send({ to: sub.email, subject: r.subject, html: r.html, text: r.text, unsubscribeUrl: r.unsubscribeUrl, idempotencyKey })
  return { id, variant: content.variant ?? null }
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 500)

// ─── Signup ────────────────────────────────────────────────────────────────────────────────────

export interface SignupInput {
  magnet: LeadMagnetConfig
  email: string
  firstName: string | null
  ipHash: string | null
  source: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  referrer: string | null
  /** The saved quiz result to link (lead magnets with `usesResult`): the id and token from saveResult(). */
  result?: { id: string; token: string } | null
  /** "What did you build it with?" (lead magnets with `builtWithOptions`), already checked against the list. */
  builtWith?: string | null
  /** "What kind of work are you looking for?" (lead magnets with `workInterestOptions`), already checked. Saved in site_intake only. */
  workInterest?: string | null
}

export type SignupOutcome =
  | { kind: 'new'; emailed: boolean }
  | { kind: 'repeat'; emailed: boolean }
  | { kind: 'rate_limited' }
  /** usesResult and no claimable result (missing, wrong token or already used). */
  | { kind: 'no_result' }

/** Lead magnets whose `replaces` lists this one (the Self-Audit replaces Before You Launch). */
function replacedBy(slug: string): LeadMagnetConfig[] {
  return LEAD_MAGNETS.filter((m) => m.replaces?.includes(slug))
}

/**
 * One sequence at a time, part 1: joining `magnet` skips the still-scheduled steps of every
 * sequence it replaces, for the same email.
 */
async function replaceOtherSequences(deps: Deps, magnet: LeadMagnetConfig, email: string) {
  for (const slug of magnet.replaces ?? []) {
    const other = await deps.store.findSubscriber(email, slug)
    if (!other) continue
    await deps.store.skipScheduled(other.id, `replaced by ${magnet.slug}`)
    console.log(`[lead-magnets] ${slug}: remaining steps skipped, replaced by ${magnet.slug}`)
  }
}

/**
 * One sequence at a time, part 2: someone joining `magnet` while a sequence that replaces it is
 * still running gets email 1 only. Returns the replacing magnet's slug, or null.
 */
async function runningReplacement(deps: Deps, magnet: LeadMagnetConfig, email: string): Promise<string | null> {
  for (const other of replacedBy(magnet.slug)) {
    const sub = await deps.store.findSubscriber(email, other.slug)
    if (sub && !sub.unsubscribed_at && (await deps.store.hasScheduled(sub.id))) return other.slug
  }
  return null
}

/** What staff see in Stackddash for a Self-Audit opt-in (dash.site_intake answers). */
function resultIntakeAnswers(row: ResultRow) {
  return {
    result_id: row.id,
    area_statuses: row.area_statuses,
    weakest_area: row.weakest_area,
    red_count: row.red_count,
    yellow_count: row.yellow_count,
  }
}

/**
 * New: save to site_intake + subscribers, queue steps 1..n, send step 1 now.
 * Already signed up (even if unsubscribed): resend step 1 only. Never a second sequence.
 */
export async function signup(deps: Deps, input: SignupInput): Promise<SignupOutcome> {
  const { store } = deps
  const { magnet } = input
  const now = deps.now()

  // A quiz lead magnet needs a saved result the person can prove is theirs (the one-time token).
  let pending: ResultRow | null = null
  if (magnet.usesResult) {
    pending = input.result ? await store.findClaimableResult(input.result.id, hashToken(input.result.token)) : null
    if (!pending || pending.lead_magnet !== magnet.slug) return { kind: 'no_result' }
  }

  const existing = await store.findSubscriber(input.email, magnet.slug)
  if (existing) {
    // Latest result wins: link the new one, resend email 1 with it, keep the existing schedule.
    let claimedNew = false
    if (pending && input.result) {
      claimedNew = !!(await store.claimResult(pending.id, pending.claim_token_hash!, existing.id, now.toISOString()))
      if (!claimedNew) return { kind: 'no_result' }
    }
    if (magnet.replaces?.length && !existing.unsubscribed_at) await replaceOtherSequences(deps, magnet, input.email)
    if (input.builtWith && input.builtWith !== existing.built_with) await store.updateSubscriber(existing.id, { built_with: input.builtWith })
    return resendWelcome(deps, magnet, existing, claimedNew)
  }

  if (input.ipHash) {
    const recent = await store.countSignupsFromIp(input.ipHash, new Date(now.getTime() - 60 * 60_000).toISOString())
    if (recent >= SIGNUPS_PER_IP_PER_HOUR) return { kind: 'rate_limited' }
  }

  const consentedAt = now.toISOString()
  // Staff see signups in Stackddash through dash.site_intake. If that insert fails the signup
  // still goes ahead; the error is logged.
  let intakeId: string | null = null
  try {
    intakeId = await store.insertIntake({
      ref: makeRef(),
      name: input.firstName ?? '',
      email: input.email,
      answers: {
        form: magnet.slug,
        consent: magnet.consentText,
        consented_at: consentedAt,
        ...(input.source && { src: input.source }),
        ...(input.utm_source && { utm_source: input.utm_source }),
        ...(input.utm_medium && { utm_medium: input.utm_medium }),
        ...(input.utm_campaign && { utm_campaign: input.utm_campaign }),
        ...(pending && resultIntakeAnswers(pending)),
        ...(input.builtWith && { built_with: input.builtWith }),
        ...(input.workInterest && { work_interest: input.workInterest }),
      },
    })
  } catch (e) {
    console.error(`[lead-magnets] ${errText(e)}`)
  }

  const sub = await store.insertSubscriber({
    intake_id: intakeId,
    email: input.email,
    first_name: input.firstName,
    lead_magnet: magnet.slug,
    source: input.source,
    utm_source: input.utm_source,
    utm_medium: input.utm_medium,
    utm_campaign: input.utm_campaign,
    referrer: input.referrer,
    ip_hash: input.ipHash,
    consent_text: magnet.consentText,
    consented_at: consentedAt,
    unsubscribe_token: newToken(),
    welcome_last_sent_at: null,
    // Only sent when set, so other lead magnets' signups never need the column.
    ...(input.builtWith && { built_with: input.builtWith }),
  })
  // Lost a race with a double-click: the other request is sending email 1.
  if (!sub) return { kind: 'repeat', emailed: true }

  if (pending && !(await store.claimResult(pending.id, pending.claim_token_hash!, sub.id, now.toISOString()))) {
    // Someone used the same token a moment earlier. Email 1 can't be built without a result, so the
    // steps would only be skipped; leave the subscriber with no sequence and say so.
    console.warn(`[lead-magnets] ${magnet.slug}: result already claimed during signup`)
    return { kind: 'no_result' }
  }

  await store.insertSends(
    magnet.steps.filter((s) => !s.onDemand).map((s) => ({
      subscriber_id: sub.id,
      step: s.step,
      scheduled_for: new Date(now.getTime() + s.dayOffset * DAY_MS).toISOString(),
    })),
  )

  // One sequence at a time (see LeadMagnetConfig.replaces).
  if (magnet.replaces?.length) await replaceOtherSequences(deps, magnet, input.email)
  const replacement = await runningReplacement(deps, magnet, input.email)
  if (replacement) {
    await store.skipScheduled(sub.id, `replaced by ${replacement}`, magnet.steps[0].step + 1)
    console.log(`[lead-magnets] ${magnet.slug}: ${replacement} sequence running, email 1 only`)
  }

  // Email 1 goes out now. If Resend fails, the row stays 'failed' and the daily cron retries it.
  const first = magnet.steps[0]
  const row = await store.getSend(sub.id, first.step)
  const claimed = row && (await store.claimSend(row, now.toISOString()))
  if (!claimed) return { kind: 'new', emailed: false }
  try {
    const { id, variant } = await sendStep(deps, magnet, sub, first, claimed.id)
    await store.updateSend(claimed.id, { status: 'sent', sent_at: deps.now().toISOString(), resend_id: id, variant })
    await store.updateSubscriber(sub.id, { welcome_last_sent_at: deps.now().toISOString() })
    console.log(`[lead-magnets] ${magnet.slug}: new signup, email 1 sent`)
    return { kind: 'new', emailed: true }
  } catch (e) {
    await store.updateSend(claimed.id, { status: 'failed', error: errText(e) })
    console.error(`[lead-magnets] ${magnet.slug}: email 1 failed for new signup: ${errText(e)}`)
    return { kind: 'new', emailed: false }
  }
}

async function resendWelcome(deps: Deps, magnet: LeadMagnetConfig, sub: Subscriber, newResult = false): Promise<SignupOutcome> {
  const now = deps.now()
  const last = sub.welcome_last_sent_at ? Date.parse(sub.welcome_last_sent_at) : 0
  // Unsubscribed means no more email from us, even if someone enters the address again. The visitor
  // gets the same answer either way, so the form can't be used to learn who is on the list.
  if (sub.unsubscribed_at) {
    console.log(`[lead-magnets] ${magnet.slug}: repeat signup for an unsubscribed address, nothing sent`)
    return { kind: 'repeat', emailed: true }
  }
  // Asked again recently: the first one is on its way. Don't let the form become a mail cannon.
  // A retaken quiz gets a much shorter wait: they want the new report (see the caps above).
  // The check and the timestamp are one database step, so parallel requests can't all get through.
  const wait = newResult ? NEW_RESULT_RESEND_FLOOR_MS : WELCOME_RESEND_COOLDOWN_MS
  if (now.getTime() - last < wait) return { kind: 'repeat', emailed: true }
  const lastBefore = new Date(now.getTime() - wait).toISOString()
  if (!(await deps.store.claimWelcomeResend(sub.id, now.toISOString(), lastBefore))) return { kind: 'repeat', emailed: true }
  try {
    await sendStep(deps, magnet, sub, magnet.steps[0])
    console.log(`[lead-magnets] ${magnet.slug}: repeat signup, email 1 resent`)
    return { kind: 'repeat', emailed: true }
  } catch (e) {
    console.error(`[lead-magnets] ${magnet.slug}: email 1 resend failed: ${errText(e)}`)
    // Nothing went out: give the slot back so they can try again.
    await deps.store.updateSubscriber(sub.id, { welcome_last_sent_at: sub.welcome_last_sent_at }).catch(() => {})
    return { kind: 'repeat', emailed: false }
  }
}

// ─── Daily sender ──────────────────────────────────────────────────────────────────────────────

export interface CronSummary {
  sent: number
  failed: number
  skipped: number
  /** Rows another run claimed first. */
  raced: number
  /** Rows of a `giveWay` sequence moved to the next day (another sequence's email came first). */
  deferred: number
  /** True if the run stopped on its time or row budget with rows possibly left. */
  partial: boolean
}

/**
 * Sends every due row in batches. Each row is claimed (-> 'sending') before it is sent, so two
 * runs at once can't both send it, and marked sent / failed / skipped right after. Rows a run has
 * already tried are not retried in the same run.
 */
export async function runDueSends(deps: Deps, opts: { batch?: number; maxRows?: number; budgetMs?: number } = {}): Promise<CronSummary> {
  const { store } = deps
  const batch = opts.batch ?? 25
  const maxRows = opts.maxRows ?? 500
  const deadline = Date.now() + (opts.budgetMs ?? 45_000)
  const runStart = deps.now().toISOString()
  const summary: CronSummary = { sent: 0, failed: 0, skipped: 0, raced: 0, deferred: 0, partial: false }
  let handled = 0

  while (true) {
    if (handled >= maxRows || Date.now() > deadline) {
      summary.partial = true
      break
    }
    const now = deps.now()
    const staleBefore = new Date(now.getTime() - STALE_SENDING_MS).toISOString()
    const rows = await store.dueSends(now.toISOString(), MAX_ATTEMPTS, staleBefore, runStart, batch)
    if (!rows.length) break

    let progressed = false
    for (const row of rows) {
      const claimed = await store.claimSend(row, deps.now().toISOString())
      handled++
      if (!claimed) {
        summary.raced++
        continue
      }
      progressed = true
      const result = await processSend(deps, claimed)
      summary[result]++
    }
    // Every row in the batch was taken by another run: let that run finish them.
    if (!progressed) break
  }
  return summary
}

/** How long after another sequence's email a `giveWay` sequence waits before sending its own. */
export const GIVE_WAY_MS = 20 * 60 * 60_000

/**
 * True when the same email address, under any other lead magnet (still subscribed), was sent an
 * email in the last GIVE_WAY_MS or has one due now (scheduled, or being sent by this run).
 */
async function givesWayNow(deps: Deps, sub: Subscriber): Promise<boolean> {
  const now = deps.now()
  return deps.store.otherSequenceActivity(sub.email, sub.id, new Date(now.getTime() - GIVE_WAY_MS).toISOString(), now.toISOString())
}

async function processSend(deps: Deps, row: SendRow): Promise<'sent' | 'failed' | 'skipped' | 'deferred'> {
  const { store } = deps
  const skip = async (reason: string) => {
    await store.updateSend(row.id, { status: 'skipped', error: reason })
    return 'skipped' as const
  }
  const sub = await store.getSubscriber(row.subscriber_id)
  if (!sub) return skip('subscriber missing')
  if (sub.unsubscribed_at) return skip('unsubscribed')
  const magnet = getLeadMagnet(sub.lead_magnet)
  if (!magnet) return skip(`unknown lead magnet ${sub.lead_magnet}`)
  const def = stepOf(magnet, row.step)
  if (!def) return skip(`no step ${row.step} in ${magnet.slug}`)
  if (magnet.giveWay && row.step !== magnet.steps[0].step && (await givesWayNow(deps, sub))) {
    // Another sequence's email went to this address recently or is due now: try again tomorrow.
    // The claim counted an attempt; a postponed send hasn't been tried, so it gets it back.
    const next = new Date(deps.now().getTime() + DAY_MS).toISOString()
    await store.updateSend(row.id, { status: 'scheduled', scheduled_for: next, attempts: row.attempts - 1, error: null })
    console.log(`[lead-magnets] cron: ${magnet.slug} step ${row.step} moved a day (another sequence's email is due or just went out)`)
    return 'deferred'
  }
  try {
    // The send row id is the idempotency key: a retry of the same row can't email twice.
    const { id, variant } = await sendStep(deps, magnet, sub, def, row.id)
    await store.updateSend(row.id, { status: 'sent', sent_at: deps.now().toISOString(), resend_id: id, variant, error: null })
    if (row.step === magnet.steps[0].step) await store.updateSubscriber(sub.id, { welcome_last_sent_at: deps.now().toISOString() })
    return 'sent'
  } catch (e) {
    if (e instanceof SkipSend) return skip(e.message)
    await store.updateSend(row.id, { status: 'failed', error: errText(e) })
    console.error(`[lead-magnets] cron: ${magnet.slug} step ${row.step} failed: ${errText(e)}`)
    return 'failed'
  }
}

// ─── Quiz results (the Self-Audit) ─────────────────────────────────────────────────────────────

export interface SaveResultInput {
  magnet: LeadMagnetConfig
  /** Raw answers from the browser. Anything else it sent (statuses, scores) is never read. */
  answers: unknown
  ipHash: string | null
  source: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  referrer: string | null
}

export type SaveResultOutcome =
  /** token: one-time, for the report opt-in. clickRef: for the results screen's tracked links. */
  | { kind: 'saved'; id: string; token: string; clickRef: string; result: AuditResult }
  | { kind: 'invalid' }
  | { kind: 'rate_limited' }

/**
 * Saves every completed quiz, with or without an email, so completions can be counted. Statuses
 * are recalculated here from the raw answers. Returns a one-time token the opt-in uses to link it.
 */
export async function saveResult(deps: Deps, input: SaveResultInput): Promise<SaveResultOutcome> {
  if (!input.magnet.usesResult) return { kind: 'invalid' }
  const answers = cleanAnswers(input.answers)
  if (!answers) return { kind: 'invalid' }
  const now = deps.now()
  if (input.ipHash) {
    const recent = await deps.store.countResultsFromIp(input.ipHash, new Date(now.getTime() - 60 * 60_000).toISOString())
    if (recent >= RESULTS_PER_IP_PER_HOUR) return { kind: 'rate_limited' }
  }
  const result = scoreAudit(answers)
  const token = newToken()
  const row = await deps.store.insertResult({
    lead_magnet: input.magnet.slug,
    answers,
    area_statuses: statusMap(result),
    weakest_area: result.weakest,
    red_count: result.redCount,
    yellow_count: result.yellowCount,
    source: input.source,
    utm_source: input.utm_source,
    utm_medium: input.utm_medium,
    utm_campaign: input.utm_campaign,
    referrer: input.referrer,
    ip_hash: input.ipHash,
    claim_token_hash: hashToken(token),
  })
  return { kind: 'saved', id: row.id, token, clickRef: resultClickRef(row.id), result }
}

// ─── Unsubscribe, click tracking, download ─────────────────────────────────────────────────────

/** Returns false when the token matches nobody. Safe to call twice. */
export async function unsubscribe(deps: Deps, token: string): Promise<boolean> {
  const sub = await deps.store.findSubscriberByToken(token)
  if (!sub) return false
  if (!sub.unsubscribed_at) await deps.store.updateSubscriber(sub.id, { unsubscribed_at: deps.now().toISOString() })
  await deps.store.skipScheduled(sub.id, 'unsubscribed')
  return true
}

/** The links the Self-Audit results screen sends through the tracker. */
export const RESULT_SCREEN_LINKS = ['rescue_form', 'discord', 'free_look'] as const

/**
 * Where a tracked link goes. Only keys in the allowlist (lib/links.ts) redirect anywhere, narrowed
 * to the subscriber's lead magnet for email links and to RESULT_SCREEN_LINKS for results-screen
 * links; everything else goes to the homepage, so this is never an open redirect.
 *
 * The click is logged only when it can be attributed: an email link with a real subscriber's
 * token, or a results-screen link with a valid result reference (resultClickRef). Those are
 * logged as lead_magnet 'self-audit', no subscriber, step null, with the result's id.
 *
 * Page links (?p=<slug>, e.g. the free look page's buttons) go only to that lead magnet's
 * pageLinks and are logged with no subscriber and no step. Nothing checks who clicked, so those
 * counts can be inflated by anyone opening the link.
 */
export async function resolveClick(
  deps: Deps | null,
  token: string | null,
  key: string | null,
  stepRaw: string | null,
  resultRef: string | null = null,
  page: string | null = null,
): Promise<string> {
  if (!isLinkKey(key)) return linkTarget('home')
  const sub = deps && token ? await deps.store.findSubscriberByToken(token).catch(() => null) : null
  const magnet = sub ? getLeadMagnet(sub.lead_magnet) : null
  if (magnet && !magnet.links.includes(key)) return linkTarget('home')

  if (deps && sub && magnet) {
    const n = Number(stepRaw)
    const step = Number.isInteger(n) && n >= 1 && n <= 100 ? n : null
    await deps.store
      .insertClick({ subscriber_id: sub.id, lead_magnet: magnet.slug, step, link_key: key })
      .catch((e) => console.error(`[lead-magnets] click log failed: ${errText(e)}`))
  } else if (resultRef !== null) {
    // A results-screen link: only its own two keys, whether or not the reference checks out.
    if (!(RESULT_SCREEN_LINKS as readonly string[]).includes(key)) return linkTarget('home')
    const resultId = resultIdFromClickRef(resultRef)
    if (deps && resultId) {
      await deps.store
        .insertClick({ subscriber_id: null, lead_magnet: 'self-audit', step: null, link_key: key, result_id: resultId })
        .catch((e) => console.error(`[lead-magnets] results-screen click log failed: ${errText(e)}`))
    }
  } else if (page !== null) {
    const pageMagnet = getLeadMagnet(page)
    if (!pageMagnet?.pageLinks?.includes(key)) return linkTarget('home')
    if (deps) {
      await deps.store
        .insertClick({ subscriber_id: null, lead_magnet: pageMagnet.slug, step: null, link_key: key })
        .catch((e) => console.error(`[lead-magnets] page click log failed: ${errText(e)}`))
    }
  }

  if (key === 'sample') {
    // The private sample page, for this subscriber only. Without a valid token: the public page.
    if (sub && magnet) return sampleUrl(sub.unsubscribe_token)
    return FREE_LOOK.url
  }

  if (key === 'kit') {
    // The private kit page of the kit this subscriber joined, for them only. Without a valid token:
    // the Unstuck Kit's public page, as before.
    if (sub && magnet?.kitPath) return kitUrl(sub.unsubscribe_token, magnet.kitPath)
    return UNSTUCK.url
  }

  if (key === 'pdf') {
    // Without a valid token there's no file to unlock: send them to the signup page instead.
    if (sub && magnet) return resourcesUrl(`/api/lead-magnets/download?t=${encodeURIComponent(sub.unsubscribe_token)}`)
    return resourcesUrl('')
  }
  return linkTarget(key)
}

/** The free look's private sample page for one subscriber (the token can't be guessed). */
export function sampleUrl(token: string): string {
  return resourcesUrl(`/founding/sample?t=${encodeURIComponent(token)}`)
}

/**
 * True when the token belongs to a What a Free Look Finds subscriber, so the private sample page
 * can show. The sample is fictional, so the page never shows anyone's own data either way.
 */
export async function sampleAccess(deps: Deps, token: string | null): Promise<boolean> {
  if (!token || token.length > 100) return false
  const sub = await deps.store.findSubscriberByToken(token).catch(() => null)
  return sub?.lead_magnet === 'free-look'
}

/**
 * A private kit page for one subscriber (the token can't be guessed). `kitPath` is the lead magnet's
 * (LeadMagnetConfig.kitPath); without it, the Unstuck Kit's.
 */
export function kitUrl(token: string, kitPath = '/unstuck/kit'): string {
  return resourcesUrl(`${kitPath}?t=${encodeURIComponent(token)}`)
}

/**
 * True when the token belongs to a subscriber of `slug` (default the Unstuck Kit), so that kit's
 * private page can show. A kit is the same for everyone, so the page never shows anyone's own data
 * either way, and a token from one funnel never opens another funnel's kit.
 */
export async function kitAccess(deps: Deps, token: string | null, slug = 'unstuck'): Promise<boolean> {
  if (!token || token.length > 100) return false
  const sub = await deps.store.findSubscriberByToken(token).catch(() => null)
  return sub?.lead_magnet === slug
}

/**
 * Queues an on-demand step (EmailStep.onDemand) for every subscriber of `magnet` who was sent
 * `audience.variant` of step `audience.step` and hasn't unsubscribed. Each person can only ever
 * have one row for a step (unique subscriber_id + step), so calling this again never sends twice.
 * Returns how many matched and how many were newly queued. The cron (or the caller) sends them.
 */
export async function queueOnDemand(
  deps: Deps,
  magnet: LeadMagnetConfig,
  step: number,
  audience: { step: number; variant: string },
): Promise<{ matched: number; queued: number }> {
  const def = stepOf(magnet, step)
  if (!def?.onDemand) throw new Error(`step ${step} of ${magnet.slug} is not an on-demand step`)
  const ids = [...new Set(await deps.store.subscriberIdsSentVariant(magnet.slug, audience.step, audience.variant))]
  const fresh: string[] = []
  for (const id of ids) if (!(await deps.store.getSend(id, step))) fresh.push(id)
  const at = deps.now().toISOString()
  if (fresh.length) await deps.store.insertSends(fresh.map((id) => ({ subscriber_id: id, step, scheduled_for: at })))
  return { matched: ids.length, queued: fresh.length }
}

/** The lead magnet a download token unlocks, or null (also when that lead magnet has no file). */
export async function downloadFor(deps: Deps, token: string): Promise<LeadMagnetConfig | null> {
  const sub = await deps.store.findSubscriberByToken(token)
  const magnet = sub ? getLeadMagnet(sub.lead_magnet) : null
  return magnet?.file ? magnet : null
}
