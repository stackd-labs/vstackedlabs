import { getDeps } from '@/lib/lead-magnets/deps'
import { resolveClick } from '@/lib/lead-magnets/service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /resources/r?t=<token>&l=<link_key>&s=<step>. Every email link goes through here. It only
 * redirects to URLs in lib/links.ts (anything else goes to the homepage, so it is never an open
 * redirect) and logs the click when the token is valid.
 *
 * GET /resources/r?l=<rescue_form|discord>&rr=<result ref>: the Self-Audit results screen's
 * buttons. Logged against that result when the reference is valid (see resultClickRef).
 *
 * GET /resources/r?l=<link_key>&p=<lead magnet slug>: buttons on a lead magnet's own page (the free
 * look page). Only that lead magnet's pageLinks redirect; logged with no subscriber and no step.
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams
  const token = q.get('t')?.trim().slice(0, 100) || null
  const resultRef = q.has('rr') ? (q.get('rr') ?? '').trim().slice(0, 120) : null
  const page = q.has('p') ? (q.get('p') ?? '').trim().slice(0, 40) : null
  const target = await resolveClick(getDeps(), token, q.get('l'), q.get('s'), resultRef, page)
  return new Response(null, { status: 302, headers: { Location: target, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}
