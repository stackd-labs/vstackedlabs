'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { HoneypotField, useSpamGuard } from '@/components/HoneypotField'
import { DISCORD_URL } from '@/lib/links'
import { BASE_PATH, mainSiteUrl } from '@/lib/site'

// The signup form every lead magnet page uses. Styling follows the main site's LaunchGuide form
// (stackd-labs/vstackedlabs components/tech/LaunchGuide.tsx). It only talks to our own API route:
// the browser never touches Supabase.

const input =
  'w-full rounded-md border border-[var(--t-line-hi)] bg-[#0A0C10] px-4 py-3 text-[15px] text-[var(--t-text)] placeholder:text-[#8A909A] focus:outline-none focus:border-[var(--t-neon)]'
const label = 'block font-mono-t text-[11px] uppercase tracking-[0.16em] text-[var(--t-muted)] mb-2'
const button =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow disabled:opacity-60'

export interface SignupCopy {
  button: string
  underButton: string
  consentText: string
  successHeadline: string
  successBody: string
  /** The Discord link under the success message. Leave empty for none (the free look page has its own). */
  successLink: string
}

/**
 * An extra dropdown, sent in the request body as `name` (the free look's "What did you build it with?").
 * Required unless `optional` is set (the Unstuck Kit's "What do you build with?").
 */
export interface SignupChoice {
  name: string
  label: string
  options: readonly string[]
  placeholder: string
  /** Error shown when nothing is picked. Not used when the dropdown is optional. */
  missing: string
  /** Optional dropdown: "(optional)" next to the label, and the form sends without a pick. */
  optional?: boolean
}

const TRACKING = ['src', 'utm_source', 'utm_medium', 'utm_campaign'] as const

export default function SignupForm({
  leadMagnet,
  idPrefix,
  copy,
  extraFields,
  choice,
  onDone,
  cardClass = 'rounded-lg',
}: {
  leadMagnet: string
  idPrefix: string
  copy: SignupCopy
  /**
   * Optional: more fields for the request body, fetched right before sending (the Self-Audit's
   * saved result id and token). Throw an Error to stop and show its message.
   */
  extraFields?: () => Promise<Record<string, unknown>>
  /** Optional required dropdown (see SignupChoice). */
  choice?: SignupChoice
  /** Called once the signup succeeds (the free look page opens the full sample). */
  onDone?: () => void
  /** Corner radius of the form card. Default rounded-lg (8px); the free look page uses 16px. */
  cardClass?: string
}) {
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [picked, setPicked] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<null | { emailed: boolean }>(null)
  const guard = useSpamGuard()
  const successRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (done) successRef.current?.focus()
  }, [done])

  useEffect(() => {
    if (done && onDone) onDone()
  }, [done, onDone])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim()) return setError('Please enter your email address.')
    if (choice && !choice.optional && !picked) return setError(choice.missing)
    if (!consent) return setError('Please tick the box to agree before you continue.')
    setSending(true)
    const q = new URLSearchParams(window.location.search)
    const tracking = Object.fromEntries(TRACKING.map((k) => [k, q.get(k) ?? undefined]))
    try {
      let extra: Record<string, unknown> = {}
      if (extraFields) {
        try {
          extra = await extraFields()
        } catch (err) {
          return setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        }
      }
      const res = await fetch(`${BASE_PATH}/api/lead-magnets/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadMagnet,
          firstName,
          email,
          consent,
          referrer: document.referrer || undefined,
          ...tracking,
          ...(choice && (picked || !choice.optional) && { [choice.name]: picked }),
          ...extra,
          ...guard.fields(),
        }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; emailed?: boolean; error?: string } | null
      if (!data?.ok) return setError(data?.error || 'Something went wrong. Please try again.')
      setDone({ emailed: data.emailed !== false })
    } catch {
      setError('Something went wrong. Please check your connection and try again.')
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div className={`${cardClass} border border-[var(--t-line-hi)] bg-[#0A0C10] p-6 sm:p-8`} aria-live="polite">
        <p className="font-mono-t text-[11px] uppercase tracking-[0.16em] text-[var(--t-cyan)] mb-2">&#10003; You&apos;re in</p>
        <h3 ref={successRef} tabIndex={-1} className="text-[28px] leading-tight text-[var(--t-text)] mb-3 focus:outline-none">
          {copy.successHeadline}
        </h3>
        <p className={`text-[15px] leading-relaxed text-[var(--t-muted)] ${copy.successLink ? 'mb-6' : ''}`}>
          {done.emailed
            ? copy.successBody
            : "You're signed up, but the email is taking longer than usual. We'll keep trying, so watch your inbox (and your spam folder)."}
        </p>
        {copy.successLink && (
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] text-[var(--t-neon)] border border-[var(--t-neon)] px-5 py-3 rounded-md hover:shadow-[0_0_24px_rgba(255,216,77,0.35)] transition-shadow"
          >
            {copy.successLink}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    )
  }

  const id = (f: string) => `${idPrefix}-${f}`
  return (
    <form onSubmit={onSubmit} noValidate className={`${cardClass} border border-[var(--t-line-hi)] bg-[#0A0C10] p-6 sm:p-8`}>
      <HoneypotField value={guard.hp} onChange={guard.setHp} />
      <div className="mb-4">
        <label htmlFor={id('first-name')} className={label}>
          First name <span className="normal-case tracking-normal text-[var(--t-muted)]">(optional)</span>
        </label>
        <input
          id={id('first-name')}
          name="firstName"
          autoComplete="given-name"
          maxLength={60}
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className={input}
          placeholder="Your first name"
        />
      </div>
      <div className="mb-5">
        <label htmlFor={id('email')} className={label}>
          Email
        </label>
        <input
          id={id('email')}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={input}
          placeholder="you@example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id('error') : undefined}
        />
      </div>
      {choice && (
        <div className="mb-5">
          <label htmlFor={id(choice.name)} className={label}>
            {choice.label}
            {choice.optional && <span className="normal-case tracking-normal text-[var(--t-muted)]"> (optional)</span>}
          </label>
          <select
            id={id(choice.name)}
            name={choice.name}
            required={!choice.optional}
            value={picked}
            onChange={(e) => setPicked(e.target.value)}
            className={`${input} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23FFD84D' stroke-width='2' fill='none'/%3E%3C/svg%3E")] bg-no-repeat bg-[position:right_16px_center] pr-10 ${picked ? '' : 'text-[#8A909A]'}`}
          >
            <option value="" disabled={!choice.optional}>
              {choice.placeholder}
            </option>
            {choice.options.map((o) => (
              <option key={o} value={o} className="text-[var(--t-text)] bg-[#0A0C10]">
                {o}
              </option>
            ))}
          </select>
        </div>
      )}
      <label className="flex items-start gap-3 mb-6 cursor-pointer">
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-[#FFD84D]"
        />
        <span className="text-[13px] leading-relaxed text-[var(--t-muted)]">{copy.consentText}</span>
      </label>
      {error && (
        <p id={id('error')} role="alert" className="mb-4 text-[14px] text-[#FF8A8A]">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className={`${button} w-full sm:w-auto`}>
        {sending ? 'Sending...' : copy.button}
      </button>
      {copy.underButton && <p className="mt-3 text-[13px] leading-relaxed text-[var(--t-muted)]">{copy.underButton}</p>}
      <p className="mt-2 font-mono-t text-[11px] text-[var(--t-muted)]">
        See our{' '}
        <a href={mainSiteUrl('/privacy')} className="underline underline-offset-4 hover:text-[var(--t-neon)]">
          privacy policy
        </a>
        .
      </p>
    </form>
  )
}
