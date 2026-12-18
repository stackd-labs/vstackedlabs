import { timingSafeEqual } from 'node:crypto'
import { getDeps } from '@/lib/lead-magnets/deps'
import { queueOnDemand, runDueSends } from '@/lib/lead-magnets/service'
import { FOUNDING, freeLook } from '@/lead-magnets/free-look/config'
import { SPOTS_OPEN_STEP } from '@/lead-magnets/free-look/emails'
import { claimState } from '@/lead-magnets/free-look/switches'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET
  // Fail closed: no secret configured means nobody gets in.
  if (!secret) return false
  const given = Buffer.from(req.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

/**
 * POST /resources/api/lead-magnets/free-look/spots-open, with "Authorization: Bearer $CRON_SECRET".
 * Run it once after a deploy that sets FOUNDING.claimsOpen = true (lead-magnets/free-look/config.ts).
 *
 * Sends the "Founding free looks are open" email to everyone who got email 2's 'closed' version and
 * hasn't unsubscribed. Each person can only ever have one row for it, so running this again never
 * emails anyone twice (it only picks up people who got the 'closed' email since). Refuses while
 * claims are closed or spots are full. Sends right away; anything left over goes with the daily cron.
 */
export async function POST(req: Request) {
  if (!authorized(req)) return new Response('Unauthorized', { status: 401 })
  const state = claimState(FOUNDING)
  if (state !== 'open') {
    return Response.json(
      { ok: false, error: state === 'full' ? 'spotsFull is true: nothing sent' : 'claimsOpen is false: set it to true and deploy first' },
      { status: 409 },
    )
  }
  const deps = getDeps()
  if (!deps) return Response.json({ ok: false, error: 'not configured' }, { status: 503 })
  try {
    const { matched, queued } = await queueOnDemand(deps, freeLook, SPOTS_OPEN_STEP, { step: 2, variant: 'closed' })
    const summary = queued ? await runDueSends(deps) : null
    console.log(`[lead-magnets] free-look spots-open: matched ${matched}, newly queued ${queued}, ${JSON.stringify(summary)}`)
    return Response.json({ ok: true, matched, queued, alreadyHad: matched - queued, sends: summary })
  } catch (e) {
    console.error('[lead-magnets] free-look spots-open failed:', e)
    return Response.json({ ok: false, error: 'failed, see logs' }, { status: 500 })
  }
}
