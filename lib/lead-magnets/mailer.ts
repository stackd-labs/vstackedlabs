import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { Resend } from 'resend'
import { SENDER_NAME } from './email'

export interface OutgoingEmail {
  to: string
  subject: string
  html: string
  text: string
  unsubscribeUrl: string
  /** Same key twice within 24h = Resend sends once. Lets the cron retry a failed send safely. */
  idempotencyKey?: string
}

export interface Mailer {
  send(email: OutgoingEmail): Promise<{ id: string | null }>
}

function fromAddress(): string | null {
  const raw = process.env.LEAD_MAGNET_FROM_EMAIL?.trim()
  if (!raw) return null
  // Accept either "Name <a@b.c>" or a bare address; a bare one gets the sender name.
  return raw.includes('<') ? raw : `${SENDER_NAME} <${raw}>`
}

function headers(e: OutgoingEmail): Record<string, string> {
  const replyTo = process.env.LEAD_MAGNET_REPLY_TO?.trim()
  const mailto = replyTo ? `, <mailto:${replyTo}?subject=unsubscribe>` : ''
  return {
    'List-Unsubscribe': `<${e.unsubscribeUrl}>${mailto}`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  }
}

export function createResendMailer(): Mailer | null {
  const key = process.env.RESEND_API_KEY
  const from = fromAddress()
  if (!key || !from) return null
  const resend = new Resend(key)
  const replyTo = process.env.LEAD_MAGNET_REPLY_TO?.trim() || undefined
  return {
    async send(e) {
      const { data, error } = await resend.emails.send(
        { from, to: e.to, replyTo, subject: e.subject, html: e.html, text: e.text, headers: headers(e) },
        e.idempotencyKey ? { idempotencyKey: e.idempotencyKey } : undefined,
      )
      if (error) throw new Error(`Resend: ${error.name}: ${error.message}`)
      return { id: data?.id ?? null }
    },
  }
}

/** LOCAL ONLY (LEAD_MAGNET_DEMO=1): writes each email to .data/outbox instead of sending it. */
export function createOutboxMailer(dir: string): Mailer {
  return {
    async send(e) {
      const out = path.join(dir, 'outbox')
      mkdirSync(out, { recursive: true })
      const id = `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const safe = `${id}-${e.to.replace(/[^a-z0-9]+/gi, '_')}`
      writeFileSync(path.join(out, `${safe}.html`), e.html)
      writeFileSync(
        path.join(out, `${safe}.txt`),
        `To: ${e.to}\nSubject: ${e.subject}\n${Object.entries(headers(e))
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n')}\nIdempotency-Key: ${e.idempotencyKey ?? '(none)'}\n\n${e.text}`,
      )
      return { id }
    },
  }
}
