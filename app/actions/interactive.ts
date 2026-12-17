'use server'

import { after } from 'next/server'
import { sendInteractiveEmails } from '@/lib/emails/form-emails'
import { logSpam, overLength, spamReason } from '@/lib/spam-guard'
import { createServerClient } from '@/lib/supabase-server'
import { FORMS, INTERACTIVE_CONSENT_TEXT, isTopic } from '@/components/interactive/forms'

export type InteractiveResult = { ok: true } | { ok: false; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const URL_RE = /^https?:\/\/\S+\.\S+/i
const SAVE_ERROR = 'We could not save that right now. Please email Chanel@stackdstudiosai.com and we will help.'

/**
 * Every form on /interactive. Saves to dash.site_intake (Stackd Dash inbox) as kind 'other', with
 * answers.form = 'interactive-<topic>', so no database change is needed. Then emails the person a receipt and Chanel an alert.
 */
export async function submitInteractive(raw: Record<string, unknown>): Promise<InteractiveResult> {
  const topic = raw?.topic
  if (!isTopic(topic)) return { ok: false, error: 'Something went wrong. Please reload the page and try again.' }
  const form = FORMS[topic]

  const tooLong = overLength(raw, { context: 200, ...Object.fromEntries(form.fields.map((f) => [f.key, f.max])) })
  if (tooLong) {
    const label = form.fields.find((f) => f.key === tooLong)?.label ?? 'One answer'
    return { ok: false, error: `${label} is too long.` }
  }

  // Honest mistakes get a real message; only then screen for bots.
  const answers: Record<string, string> = {}
  for (const f of form.fields) {
    const value = typeof raw[f.key] === 'string' ? (raw[f.key] as string).trim() : ''
    if (!value) {
      if (!f.optional) return { ok: false, error: `${f.label} is required.` }
      continue
    }
    if (f.type === 'email' && !EMAIL_RE.test(value)) return { ok: false, error: 'Please enter a valid email address.' }
    if (f.type === 'url' && !URL_RE.test(value)) return { ok: false, error: `${f.label} should start with https://` }
    answers[f.key] = f.type === 'email' ? value.toLowerCase() : value
  }
  if (form.consent && raw.consent !== true) return { ok: false, error: 'Please tick the box to agree before you continue.' }

  const spam = spamReason(raw, {
    email: 'email',
    names: ['name', 'company', 'gameTitle'],
    messages: form.fields.filter((f) => f.type === 'long').map((f) => f.key),
    minMs: form.fields.length <= 2 ? 1500 : undefined,
  })
  if (spam) {
    logSpam(`interactive:${topic}`, spam)
    return { ok: true }
  }

  const db = createServerClient()
  if (!db) {
    console.error(`[interactive] ${topic} NOT saved (database not configured)`)
    return { ok: false, error: SAVE_ERROR }
  }

  const { name, email, company, ...rest } = answers
  const context = typeof raw.context === 'string' ? raw.context.trim() : ''
  const ref = 'STK-' + crypto.randomUUID().slice(0, 8).toUpperCase()
  const { error } = await db.from('site_intake').insert({
    ref,
    kind: 'other',
    name: name ?? '(email sign-up)',
    email,
    company: company ?? null,
    answers: {
      form: `interactive-${topic}`,
      ...(context ? { about_item: context } : {}),
      ...rest,
      ...(form.consent ? { consent: INTERACTIVE_CONSENT_TEXT, consented_at: new Date().toISOString() } : {}),
    },
  })
  if (error) {
    console.error(`[interactive] ${topic} insert failed: ${error.message}`)
    return { ok: false, error: SAVE_ERROR }
  }
  after(() => sendInteractiveEmails(topic, { db, ref, answers, context }))
  return { ok: true }
}
