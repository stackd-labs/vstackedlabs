import { getDeps } from '@/lib/lead-magnets/deps'
import { getLeadMagnet } from '@/lib/lead-magnets/registry'
import { clientIp, opt } from '@/lib/lead-magnets/request'
import { hashIp, saveResult } from '@/lib/lead-magnets/service'
import { logSpam, spamReason } from '@/lib/spam-guard'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY = 8_000
/** Answering 24 questions takes longer than this; anything faster is a script. */
const MIN_QUIZ_MS = 8_000

type Json = Record<string, unknown>

const reply = (status: number, body: Json) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * POST /resources/api/lead-magnets/results
 * Body: { leadMagnet: 'self-audit', answers, hp_ref, elapsedMs, src?, utm_*?, referrer? }.
 * Saves a completed quiz (no email needed) and returns { ok, resultId, resultToken, clickRef }:
 * the id and one-time token for the optional opt-in, and the reference the results screen puts on
 * its tracked Rescue and Discord links. The statuses are recalculated here from `answers`; anything else the browser
 * sends (statuses, weakest area) is ignored. The page shows the result whatever this returns.
 */
export async function POST(req: Request) {
  let body: Json
  try {
    const raw = await req.text()
    if (raw.length > MAX_BODY) return reply(413, { ok: false })
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    body = parsed as Json
  } catch {
    return reply(400, { ok: false })
  }

  const magnet = getLeadMagnet(body.leadMagnet)
  if (!magnet?.usesResult) return reply(400, { ok: false })

  const spam = spamReason(body, { minMs: MIN_QUIZ_MS })
  if (spam) {
    logSpam(`lead-magnet ${magnet.slug} result`, spam)
    // Looks fine to a bot; nothing is saved and there's no token to opt in with.
    return reply(200, { ok: true, resultId: null, resultToken: null, clickRef: null })
  }

  const deps = getDeps()
  if (!deps) return reply(503, { ok: false })

  const ip = clientIp(req)
  try {
    const out = await saveResult(deps, {
      magnet,
      answers: body.answers,
      ipHash: ip ? hashIp(ip) : null,
      source: opt(body.src, 60),
      utm_source: opt(body.utm_source, 100),
      utm_medium: opt(body.utm_medium, 100),
      utm_campaign: opt(body.utm_campaign, 100),
      referrer: opt(body.referrer, 500),
    })
    if (out.kind === 'invalid') return reply(400, { ok: false })
    if (out.kind === 'rate_limited') {
      console.warn(`[lead-magnets] ${magnet.slug}: per-IP result limit hit`)
      return reply(429, { ok: false, error: 'Too many audits from this connection. Please try again in an hour.' })
    }
    return reply(200, { ok: true, resultId: out.id, resultToken: out.token, clickRef: out.clickRef })
  } catch (e) {
    console.error(`[lead-magnets] ${magnet.slug}: saving result failed:`, e)
    return reply(500, { ok: false })
  }
}
