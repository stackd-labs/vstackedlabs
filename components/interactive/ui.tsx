'use client'

import type { KeyboardEvent, ReactNode } from 'react'
import type { Topic } from './forms'

export const btnPrimary =
  'inline-block text-center font-mono-t text-[13px] font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-5 py-3.5 rounded-md hover:shadow-[0_0_32px_rgba(var(--accent-rgb),0.6)] transition-shadow disabled:opacity-60'
export const btnGhost =
  'inline-block text-center font-mono-t text-[13px] font-bold uppercase tracking-[0.1em] text-[var(--t-text)] border border-[var(--t-line-hi)] hover:border-[var(--t-neon)] hover:text-[var(--t-neon)] px-5 py-3.5 rounded-md transition-colors'
export const btnSmall =
  'inline-block text-center font-mono-t text-[12px] font-bold uppercase tracking-[0.1em] text-[var(--t-neon)] border border-[var(--t-neon)] px-4 py-2.5 rounded-md hover:shadow-[0_0_24px_rgba(var(--accent-rgb),0.35)] transition-shadow'

/** Opens the sign-up window. `context` is what they clicked, e.g. a guild or game name. */
export function openSignup(topic: Topic, context = '') {
  window.dispatchEvent(new CustomEvent('interactive:signup', { detail: { topic, context } }))
}

/** One page section. `num` and `label` make the small "01 / Label" line above the heading. */
export function Card({
  num,
  label,
  title,
  intro,
  aside,
  band = false,
  children,
}: {
  num: string
  label: string
  title: ReactNode
  intro?: ReactNode
  /** Sits beside the heading on wide screens. */
  aside?: ReactNode
  /** Yellow version. Use once per page. */
  band?: boolean
  children: ReactNode
}) {
  const id = `card-${num}`
  return (
    <section
      aria-labelledby={id}
      className={`relative py-20 md:py-28 ${band ? 't-yellow-band' : ''}`}
    >
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-9">
          <div className="max-w-2xl">
            <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-3">
              {num} / {label}
            </p>
            <h2 id={id} className="text-[clamp(34px,4.6vw,58px)] leading-[1] text-[var(--t-text)]">
              {title}
            </h2>
            {intro && <p className="mt-4 text-[var(--t-muted)] text-lg leading-relaxed">{intro}</p>}
          </div>
          {aside}
        </div>
        {children}
      </div>
    </section>
  )
}

/** Dates show in Eastern time with the zone spelled out, so server and browser always agree. */
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  }).format(new Date(iso))
}

/** Arrow keys, Home and End for a row of role="tab" buttons. */
export function tabKeys(e: KeyboardEvent<HTMLElement>, count: number, current: number, select: (i: number) => void) {
  let next = -1
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (current + 1) % count
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (current - 1 + count) % count
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = count - 1
  if (next < 0) return
  e.preventDefault()
  select(next)
  e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
}

/** Expandable row built on native <details>, so it works with the keyboard and without JavaScript. */
export function Expander({ summary, children, name }: { summary: ReactNode; children: ReactNode; name?: string }) {
  return (
    <details name={name} className="group/ex border-b border-[var(--t-line-hi)]">
      <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[17px] text-[var(--t-text)] hover:text-[var(--t-neon)] transition-colors">
        <span>{summary}</span>
        <span className="font-mono-t text-[var(--t-neon)] text-xl leading-none transition-transform group-open/ex:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="pb-5 pr-8 text-[16px] leading-relaxed text-[var(--t-muted)]">{children}</div>
    </details>
  )
}
