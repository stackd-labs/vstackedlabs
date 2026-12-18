import { createOutboxMailer, createResendMailer, type Mailer } from './mailer'
import type { Store } from './store'
import { createDemoStore, DEMO_DIR } from './store-demo'
import { createSupabaseStore } from './store-supabase'

export interface Deps {
  store: Store
  mailer: Mailer
  now: () => Date
}

/** Demo mode is for local clicking-through only and can never switch on in a production build. */
export function isDemo(): boolean {
  return process.env.LEAD_MAGNET_DEMO === '1' && process.env.NODE_ENV !== 'production'
}

/** The live database and Resend, or null (and a log line saying what's missing) if not configured. */
export function getDeps(): Deps | null {
  if (isDemo()) return { store: createDemoStore(), mailer: createOutboxMailer(DEMO_DIR), now: () => new Date() }
  const store = createSupabaseStore()
  const mailer = createResendMailer()
  if (!store || !mailer) {
    const missing = [
      !store && 'NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY',
      !mailer && 'RESEND_API_KEY / LEAD_MAGNET_FROM_EMAIL',
    ].filter(Boolean)
    console.error(`[lead-magnets] not configured: missing ${missing.join(' and ')}`)
    return null
  }
  return { store, mailer, now: () => new Date() }
}
