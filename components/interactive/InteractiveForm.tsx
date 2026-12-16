'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HoneypotField, useSpamGuard } from '@/components/HoneypotField'
import { submitInteractive } from '@/app/actions/interactive'
import { FORMS, INTERACTIVE_CONSENT_TEXT, type Topic } from './forms'
import { btnPrimary } from './ui'

const input =
  'w-full rounded-md border border-[var(--t-line-hi)] bg-[#0A0C10] px-4 py-3 text-[15px] text-[var(--t-text)] placeholder:text-[#8A909B] focus:outline-none focus:border-[var(--t-neon)]'

const AUTOCOMPLETE: Record<string, string> = { name: 'name', email: 'email', company: 'organization' }

/** Renders any form from forms.ts. `context` is saved with it (the game, role or event clicked). */
export default function InteractiveForm({ topic, context = '' }: { topic: Topic; context?: string }) {
  const def = FORMS[topic]
  const uid = useId()
  const guard = useSpamGuard()
  const [values, setValues] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state === 'done') doneRef.current?.focus()
  }, [state])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setState('sending')
    const res = await submitInteractive({ ...values, topic, context, consent, ...guard.fields() }).catch(() => null)
    if (res?.ok) return setState('done')
    setState('idle')
    setError(res ? res.error : 'Something went wrong. Please try again.')
  }

  if (state === 'done') {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="rounded-xl border border-[#1E3B38] bg-[#0A0C10] p-6">
        <p className="font-mono-t text-[11px] uppercase tracking-[0.16em] text-[var(--t-cyan)] mb-2">&#10003; Got it</p>
        <p className="text-[17px] text-[var(--t-text)]">{def.done}</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <HoneypotField value={guard.hp} onChange={guard.setHp} />
      <div className="grid sm:grid-cols-2 gap-4">
        {def.fields.map((f) => {
          const shared = {
            id: `${uid}-${f.key}`,
            name: f.key,
            maxLength: f.max,
            required: !f.optional,
            placeholder: f.placeholder,
            value: values[f.key] ?? '',
            onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
            className: input,
          }
          const wide = f.type === 'long' || f.type === 'url' || def.fields.length === 1 || f.key === 'company' || f.key === 'roles' || f.key === 'others'
          return (
            <div key={f.key} className={wide ? 'sm:col-span-2' : ''}>
              <label htmlFor={shared.id} className="block font-mono-t text-[11px] uppercase tracking-[0.14em] text-[var(--t-muted)] mb-2">
                {f.label}
                {f.optional && <span className="normal-case tracking-normal"> (optional)</span>}
              </label>
              {f.type === 'long' ? (
                <textarea rows={4} {...shared} />
              ) : (
                <input type={f.type} autoComplete={AUTOCOMPLETE[f.key] ?? 'off'} {...shared} />
              )}
            </div>
          )
        })}
      </div>
      {def.consent && (
        <label className="flex items-start gap-3 mt-5 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="text-[13px] leading-relaxed text-[var(--t-muted)]">{INTERACTIVE_CONSENT_TEXT}</span>
        </label>
      )}
      {error && (
        <p role="alert" className="mt-4 text-[14px] text-[#FF6B6B]">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state === 'sending'} className={btnPrimary}>
          {state === 'sending' ? 'Sending...' : def.submit}
        </button>
        <a href="/privacy" className="font-mono-t text-[11px] text-[var(--t-dim)] underline underline-offset-4 hover:text-[var(--t-neon)]">
          Privacy policy
        </a>
      </div>
    </form>
  )
}
