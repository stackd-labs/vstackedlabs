import { getDeps } from '@/lib/lead-magnets/deps'
import { getLeadMagnet } from '@/lib/lead-magnets/registry'
import { clientIp, opt } from '@/lib/lead-magnets/request'
import { hashIp, signup } from '@/lib/lead-magnets/service'
import { logSpam, overLength, spamReason } from '@/lib/spam-guard'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_BODY = 8_000

type Json = Record<string, unknown>

const reply = (status: number, body: Json) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const oops = (status: number, error: string) => reply(status, { ok: false, error })

/**
 * POST /resources/api/lead-magnets/subscribe
 * Body: { leadMagnet, firstName?, email, consent, hp_ref, elapsedMs, src?, utm_source?, utm_medium?,
 * utm_campaign?, referrer?, resultId?, resultToken?, builtWith?, workInterest? }. The Self-Audit also sends the id and one-time
 * token it got back from /api/lead-magnets/results, so the opt-in is linked to that result. Short, friendly errors for people; details go to the server log.
 */
export async function POST(req: Request) {
  let body: Json
  try {
    const raw = await req.text()
    if (raw.length > MAX_BODY) return oops(413, 'That was too much text. Please try again.')
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    body = parsed as Json
  } catch {
    return oops(400, 'Something went wrong. Please refresh the page and try again.')
  }

  const magnet = getLeadMagnet(body.leadMagnet)
  if (!magnet) return oops(400, 'Something went wrong. Please refresh the page and try again.')

  const tooLong = overLength(body, { firstName: 60, email: 254, resultId: 64, resultToken: 100 })
  if (tooLong) return oops(400, tooLong === 'email' ? 'That email address is too long.' : 'That first name is too long.')

  // Honest mistakes get a real message; only then screen for bots.
  const firstName = typeof body.firstName === 'string' ? body.firstName.trim().replace(/\s+/g, ' ') : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email) return oops(400, 'Please enter your email address.')
  if (!EMAIL_RE.test(email)) return oops(400, 'Please enter a valid email address.')
  // Lead magnets with a "What did you build it with?" dropdown: only the listed options are kept.
  // An optional dropdown (the Unstuck Kit) saves null instead of stopping the signup.
  let builtWith: string | null = null
  if (magnet.builtWithOptions) {
    builtWith = typeof body.builtWith === 'string' && magnet.builtWithOptions.includes(body.builtWith) ? body.builtWith : null
    if (!builtWith && !magnet.builtWithOptional) return oops(400, 'Please choose what you built it with.')
  }
  // The Starter Kit's "What kind of work are you looking for?": required, only the listed options kept.
  let workInterest: string | null = null
  if (magnet.workInterestOptions) {
    workInterest = typeof body.workInterest === 'string' && magnet.workInterestOptions.includes(body.workInterest) ? body.workInterest : null
    if (!workInterest) return oops(400, "Please choose what kind of work you're looking for.")
  }
  if (body.consent !== true) return oops(400, 'Please tick the box to agree before you continue.')

  const spam = spamReason(body, { email: 'email', names: ['firstName'], minMs: 1500 })
  if (spam || /[<>]/.test(firstName)) {
    logSpam(`lead-magnet ${magnet.slug}`, spam ?? 'markup-in-name')
    return reply(200, { ok: true, emailed: true })
  }

  const deps = getDeps()
  if (!deps) return oops(503, "The checklist isn't available right now. Please try again in a few minutes.")

  const resultId = opt(body.resultId, 64)
  const resultToken = opt(body.resultToken, 100)
  if (magnet.usesResult && (!resultId || !resultToken)) return oops(400, 'Please finish the self-audit first, then ask for your report.')

  const ip = clientIp(req)
  try {
    const result = await signup(deps, {
      magnet,
      email,
      firstName: firstName || null,
      ipHash: ip ? hashIp(ip) : null,
      source: opt(body.src, 60),
      utm_source: opt(body.utm_source, 100),
      utm_medium: opt(body.utm_medium, 100),
      utm_campaign: opt(body.utm_campaign, 100),
      referrer: opt(body.referrer, 500),
      result: resultId && resultToken ? { id: resultId, token: resultToken } : null,
      builtWith,
      workInterest,
    })
    if (result.kind === 'rate_limited') {
      console.warn(`[lead-magnets] ${magnet.slug}: per-IP signup limit hit`)
      return oops(429, 'Too many signups from this connection. Please try again in an hour.')
    }
    if (result.kind === 'no_result') return oops(400, "We couldn't find your result. Please retake the self-audit and try again.")
    return reply(200, { ok: true, emailed: result.emailed })
  } catch (e) {
    console.error(`[lead-magnets] ${magnet.slug}: signup failed:`, e)
    return oops(500, 'Something went wrong on our side. Please try again in a minute.')
  }
}
