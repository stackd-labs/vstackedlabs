import { getDeps } from '@/lib/lead-magnets/deps'
import { unsubscribe } from '@/lib/lead-magnets/service'
import { resourcesUrl } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function run(req: Request): Promise<'done' | 'invalid' | 'error'> {
  const token = new URL(req.url).searchParams.get('token')?.trim()
  if (!token || token.length > 100) return 'invalid'
  const deps = getDeps()
  if (!deps) return 'error'
  try {
    return (await unsubscribe(deps, token)) ? 'done' : 'invalid'
  } catch (e) {
    console.error('[lead-magnets] unsubscribe failed:', e)
    return 'error'
  }
}

/** The link in every email footer: unsubscribe, then show the "You're unsubscribed" page. */
export async function GET(req: Request) {
  const result = await run(req)
  const page = result === 'done' ? '/unsubscribed' : `/unsubscribed?status=${result}`
  return Response.redirect(resourcesUrl(page), 303)
}

/** One-click unsubscribe from the inbox's own button (List-Unsubscribe-Post, RFC 8058). */
export async function POST(req: Request) {
  const result = await run(req)
  return new Response(result === 'error' ? 'Try again later' : 'Unsubscribed', { status: result === 'error' ? 500 : 200 })
}
