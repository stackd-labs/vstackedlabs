// Small helpers the public lead magnet routes share.

/** Optional tracking text: trimmed, capped, empty -> null. Never an error for the visitor. */
export function opt(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim().slice(0, max)
  return s || null
}

/**
 * The visitor's IP, or null. Prefers the header Vercel sets itself (a visitor can't supply it); Vercel
 * also overwrites x-forwarded-for, which stays as the fallback for local runs.
 */
export function clientIp(req: Request): string | null {
  const vercel = req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
  const fwd = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return vercel || req.headers.get('x-real-ip')?.trim() || fwd || null
}
