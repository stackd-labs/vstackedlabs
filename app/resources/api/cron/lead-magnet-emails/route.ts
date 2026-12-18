import { timingSafeEqual } from 'node:crypto'
import { getDeps } from '@/lib/lead-magnets/deps'
import { runDueSends } from '@/lib/lead-magnets/service'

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
 * GET /resources/api/cron/lead-magnet-emails. Vercel runs it daily (vercel.json) with
 * "Authorization: Bearer $CRON_SECRET". Sends every due email for every lead magnet.
 * Safe to run twice: each row is claimed before it is sent.
 */
export async function GET(req: Request) {
  if (!authorized(req)) return new Response('Unauthorized', { status: 401 })
  const deps = getDeps()
  if (!deps) return Response.json({ ok: false, error: 'not configured' }, { status: 503 })
  try {
    const summary = await runDueSends(deps)
    console.log(`[lead-magnets] cron: ${JSON.stringify(summary)}`)
    return Response.json({ ok: true, ...summary })
  } catch (e) {
    console.error('[lead-magnets] cron failed:', e)
    return Response.json({ ok: false, error: 'cron failed, see logs' }, { status: 500 })
  }
}
