import { isDemo } from '@/lib/lead-magnets/deps'
import { renderEmail } from '@/lib/lead-magnets/email'
import { getLeadMagnet } from '@/lib/lead-magnets/registry'
import { ALL_EMAILS } from '@/lead-magnets/before-you-launch/emails'
import { PREVIEW_EMAILS } from '@/lead-magnets/self-audit/samples'
import { FREE_LOOK_PREVIEWS } from '@/lead-magnets/free-look/previews'
import { UNSTUCK_PREVIEWS } from '@/lead-magnets/unstuck/previews'
import { STARTER_KIT_PREVIEWS } from '@/lead-magnets/starter-kit/previews'

export const dynamic = 'force-dynamic'

/**
 * LOCAL ONLY (LEAD_MAGNET_DEMO=1): /resources/api/lead-magnets/preview?i=0..5[&format=text]
 * renders each Before You Launch email (both versions of step 3) with a fake token.
 * ?m=self-audit&i=0..16 renders every Self-Audit variant from sample answers.
 * ?m=free-look&i=0..10 renders every What a Free Look Finds version (each switch combination).
 * ?m=unstuck&i=0..7 renders every Unstuck Kit version (weekly live set or not, each email 5 version).
 * ?m=starter-kit&i=0..5 renders every Starter Kit version (email 4 with and without the waitlist link).
 * 404 in production.
 */
export async function GET(req: Request) {
  if (!isDemo()) return new Response('Not found', { status: 404 })
  const q = new URL(req.url).searchParams
  const i = Number(q.get('i') ?? 0)
  if (q.get('m') === 'free-look' || q.get('m') === 'unstuck' || q.get('m') === 'starter-kit') {
    const slug = q.get('m')!
    const e = (slug === 'unstuck' ? UNSTUCK_PREVIEWS : slug === 'starter-kit' ? STARTER_KIT_PREVIEWS : FREE_LOOK_PREVIEWS)[i]
    if (!e) return new Response('No such email', { status: 404 })
    const r = renderEmail(getLeadMagnet(slug)!, e.content, { firstName: q.get('name'), token: 'PREVIEW_TOKEN', step: e.step })
    if (q.get('format') === 'text') return new Response(`Subject: ${r.subject}\nPreview: ${e.content.preview}\n\n${r.text}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    return new Response(r.html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  }
  const audit = q.get('m') === 'self-audit'
  const magnet = getLeadMagnet(audit ? 'self-audit' : 'before-you-launch')!
  const content = audit ? PREVIEW_EMAILS[i]?.content : ALL_EMAILS[i]
  if (!content) return new Response('No such email', { status: 404 })
  const step = audit ? PREVIEW_EMAILS[i].step : [1, 2, 3, 3, 4, 5][i]
  const r = renderEmail(magnet, content, { firstName: q.get('name'), token: 'PREVIEW_TOKEN', step })
  if (q.get('format') === 'text') return new Response(`Subject: ${r.subject}\nPreview: ${content.preview}\n\n${r.text}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  return new Response(r.html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
