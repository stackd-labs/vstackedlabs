// Small helpers the public lead magnet routes share.

/** Optional tracking text: trimmed, capped, empty -> null. Never an error for the visitor. */
export function opt(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim().slice(0, max)
  return s || null
}

/** The visitor's IP as Vercel passes it on (first x-forwarded-for entry), or null. */
export function clientIp(req: Request): string | null {
  const fwd = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return fwd || req.headers.get('x-real-ip')?.trim() || null
}
