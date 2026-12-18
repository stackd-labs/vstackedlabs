'use client'

import type { RefObject } from 'react'
import SignupForm, { type SignupCopy } from '@/components/lead-magnets/SignupForm'
import { FREE_LOOK } from '@/lib/links'
import { BASE_PATH } from '@/lib/site'
import { areaCount, STATUS_LABELS, type AreaStatus, type AuditResult } from '@/lib/lead-magnets/self-audit-score'
import { AREA_NAMES } from './questions'
import { selfAudit } from './config'

// The result on screen: headline, 8 area cards, the weakest area, the report opt-in and next steps.
// Colours are the main site's palette; all three pass AA contrast on #07080A and on the card
// colour #0D0F13 (red #FF6B6B 7.2:1 / 6.9:1, green #4ADE80 11.5:1 / 11.0:1, yellow #FFD84D
// 14.5:1 / 13.9:1), and every card also says its status in words, so nothing relies on colour alone.

export const STATUS_STYLE: Record<AreaStatus, { text: string; border: string; dot: string }> = {
  red: { text: 'text-[#FF6B6B]', border: 'border-[#FF6B6B]/60', dot: 'bg-[#FF6B6B]' },
  yellow: { text: 'text-[var(--t-neon)]', border: 'border-[var(--t-neon)]/50', dot: 'bg-[var(--t-neon)]' },
  green: { text: 'text-[#4ADE80]', border: 'border-[#4ADE80]/40', dot: 'bg-[#4ADE80]' },
  na: { text: 'text-[var(--t-muted)]', border: 'border-[var(--t-line-hi)]', dot: 'bg-[var(--t-line-hi)]' },
}

const FORM_COPY: SignupCopy = {
  button: 'Email me my report',
  underButton: '',
  consentText: selfAudit.consentText,
  successHeadline: 'Check your inbox.',
  successBody: 'Your report is on its way.',
  successLink: 'Join the Stackd Discord',
}

export function headline(r: AuditResult): string {
  if (r.redCount > 0) return `${areaCount(r.redCount)} to fix before launch.`
  if (r.yellowCount > 0) return 'No launch blockers found. A few things to fix soon.'
  return `All ${r.applicableCount} areas look good from here.`
}

const outline =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] text-[var(--t-neon)] border border-[var(--t-neon)] px-5 py-3 rounded-md hover:shadow-[0_0_24px_rgba(255,216,77,0.35)] transition-shadow'
const solid =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-5 py-3 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow'

/**
 * The Rescue and Discord buttons go through the click tracker (/resources/r), which only redirects
 * to allowlisted URLs. With the result's reference the click is logged against this result, so the
 * stats can split Rescue clicks by red vs no-red results. Without one (save still running or
 * failed) the link still works, it just isn't counted.
 */
function tracked(key: 'rescue_form' | 'discord' | 'free_look', clickRef: string | null): string {
  return `${BASE_PATH}/r?l=${key}${clickRef ? `&rr=${encodeURIComponent(clickRef)}` : ''}`
}

function NewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>
}

export default function ResultsView({
  result,
  clickRef,
  headingRef,
  onRetake,
  savedResultFields,
}: {
  result: AuditResult
  clickRef: string | null
  headingRef: RefObject<HTMLHeadingElement | null>
  onRetake: () => void
  savedResultFields: () => Promise<Record<string, unknown>>
}) {
  const anyRed = result.redCount > 0
  return (
    <>
      <section className="relative overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 md:pt-32">
          <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-muted)] mb-7 flex items-center gap-3">
            <span className="inline-block w-8 h-px bg-[var(--t-neon)]" aria-hidden="true" />
            <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ audit --result</span>
          </p>
          <h1 ref={headingRef} tabIndex={-1} className="text-[clamp(40px,6.4vw,84px)] leading-[0.95] uppercase text-[var(--t-text)] mb-5 max-w-5xl focus:outline-none">
            {headline(result)}
          </h1>
          <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-2xl mb-3">
            Based on your answers. A self-check can&apos;t see your code, so treat this as a starting point, not a clean bill of health.
          </p>
          <p className="text-[var(--t-muted)] text-[15px] leading-relaxed max-w-2xl mb-10">
            &ldquo;Not sure&rdquo; counts as a gap on purpose: if you can&apos;t confirm it, it isn&apos;t checked yet.
          </p>

          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {result.areas.map((a, i) => {
              const st = STATUS_STYLE[a.status]
              const weakest = a.area === result.weakest
              return (
                <li
                  key={a.area}
                  className={`rounded-lg border bg-[var(--t-surface)] p-5 flex flex-col ${
                    weakest ? 'border-[var(--t-neon)] shadow-[0_0_32px_rgba(255,216,77,0.18)] ring-1 ring-[var(--t-neon)]' : st.border
                  }`}
                >
                  {weakest && (
                    <p className="font-mono-t text-[12px] font-bold uppercase tracking-[0.12em] text-[#07080A] bg-[var(--t-neon)] rounded px-2 py-1 self-start mb-3">
                      Start here: {AREA_NAMES[a.area]}.
                    </p>
                  )}
                  <p className="font-mono-t text-[12px] text-[var(--t-muted)] mb-1">{String(i + 1).padStart(2, '0')}</p>
                  <h2 className="text-[26px] leading-tight text-[var(--t-text)] mb-3">{a.name}</h2>
                  <p className={`font-mono-t text-[13px] font-bold tracking-[0.08em] flex items-center gap-2 ${st.text}`}>
                    <span className={`inline-block w-2.5 h-2.5 rounded-full ${st.dot}`} aria-hidden="true" />
                    {STATUS_LABELS[a.status]}
                  </p>
                  <p className="mt-2 text-[14px] text-[var(--t-muted)]">{a.status === 'na' ? 'No payments' : `${a.checked} of ${a.total} checked`}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="relative py-16 md:py-20 border-t border-[var(--t-line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_1fr] gap-12 items-start">
          <div>
            <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">• Your report</p>
            <h2 className="text-[clamp(32px,4.6vw,56px)] leading-[1] text-[var(--t-text)] mb-6">Get your full report.</h2>
            <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
              Your report lists every item you answered No or Not sure, with how to check it and what to do about it, area by area. Plus 4 short emails
              over the next 10 days, starting with your weakest area.
            </p>
          </div>
          <SignupForm leadMagnet={selfAudit.slug} idPrefix="report" copy={FORM_COPY} extraFields={savedResultFields} />
        </div>
      </section>

      <section className="relative py-16 md:py-20 border-t border-[var(--t-line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">• Next steps</p>
          {anyRed ? (
            <>
              <h2 className="text-[clamp(32px,4.6vw,56px)] leading-[1] text-[var(--t-text)] mb-5">Want a second pair of eyes?</h2>
              <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-2xl mb-8">
                Stackd Rescue audits what you have, rates every finding by severity and gives you a plan and a quote before touching any code.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href={tracked('rescue_form', clickRef)} target="_blank" rel="noopener noreferrer" className={solid}>
                  Request a Rescue review
                  <NewTab />
                </a>
                <a href={tracked('discord', clickRef)} target="_blank" rel="noopener noreferrer" className={outline}>
                  Ask in #help-desk
                  <NewTab />
                </a>
              </div>
              {FREE_LOOK.ready && (
                <p className="mt-8 text-[var(--t-muted)] text-lg leading-relaxed max-w-2xl">
                  Want a second opinion first? Founding members can get a free look at one app.{' '}
                  <a
                    href={tracked('free_look', clickRef)}
                    className="text-[var(--t-text)] underline underline-offset-4 hover:text-[var(--t-neon)]"
                  >
                    See what a free look finds
                  </a>
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="text-[clamp(32px,4.6vw,56px)] leading-[1] text-[var(--t-text)] mb-5">Questions about any of these?</h2>
              <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-2xl mb-8">Ask in #help-desk. No question is too basic.</p>
              <a href={tracked('discord', clickRef)} target="_blank" rel="noopener noreferrer" className={outline}>
                Join the Stackd Discord
                <NewTab />
              </a>
            </>
          )}
          <p className="mt-12">
            <button type="button" onClick={onRetake} className="font-mono-t text-[13px] text-[var(--t-muted)] underline underline-offset-4 hover:text-[var(--t-neon)]">
              Retake the self-audit
            </button>
          </p>
        </div>
      </section>
    </>
  )
}
