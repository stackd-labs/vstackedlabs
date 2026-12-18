import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getDeps } from '@/lib/lead-magnets/deps'
import { downloadFor } from '@/lib/lead-magnets/service'
import { resourcesUrl } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'


/**
 * GET /resources/api/lead-magnets/download?t=<token>. Serves a gated file from private/ to someone
 * who signed up (the token is in their emails). Anyone else goes to the resources page.
 */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('t')?.trim()
  const deps = getDeps()
  const magnet = token && token.length <= 100 && deps ? await downloadFor(deps, token).catch(() => null) : null
  // No match, or a lead magnet without a file (the Self-Audit): send them to the resources page.
  const file = magnet?.file
  if (!file) return Response.redirect(resourcesUrl(''), 307)

  // File names come from our own config, never the request; basename() keeps them inside private/.
  const bytes = await readFile(path.join(process.cwd(), 'private', path.basename(file.name)))
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': file.contentType,
      'Content-Disposition': `attachment; filename="${file.downloadName}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
