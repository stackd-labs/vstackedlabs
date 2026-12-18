import '../unstuck/print.css'
import type { ReactNode } from 'react'
import { DISCORD_URL, EXCEL_WAITLIST_URL, type LinkKey } from '@/lib/links'
import {
  CHECKLIST,
  CHECKLIST_HEADING,
  EXCEL_HEADING,
  EXCEL_PAID_LINE,
  EXCEL_POINTS,
  FLAGS_HEADING,
  FLAGS_INTRO,
  FLAGS_OUTRO,
  KIT_TITLE,
  LEVEL_POINTS,
  LEVELS_HEADING,
  NEXT_HEADING,
  nextSteps,
  PROMISE,
  RED_FLAGS,
} from './kit'
import FlagCard from './FlagCard'
import { card, Inline, NewTab, outline, solid } from './ui'

// The full Starter Kit, drawn from kit.ts. Shown after the form on /resources/work and on the private
// kit page. `kit-print-root` marks what "Save as PDF" keeps (the Unstuck Kit's print.css).
//   level 2: the kit's sections are h2 (private kit page, under its h1)
//   level 3: they're h3 (landing page, under the form section's h2)

const sectionTitle = 'text-[clamp(28px,3.4vw,40px)] leading-[1.05] text-[var(--t-text)] mb-6'
const bare = (url: string) => url.replace(/^https:\/\//, '')

export default function KitDoc({
  hrefFor,
  level = 2,
  title,
}: {
  /** Tracked links: page clicks on the public page, the subscriber's own on the private page. */
  hrefFor: (key: LinkKey) => string
  level?: 2 | 3
  /** Optional heading drawn inside the printable area (the private page's h1). */
  title?: ReactNode
}) {
  const H = level === 2 ? 'h2' : 'h3'
  const sub = level === 2 ? 'h3' : 'h4'
  const next = nextSteps(EXCEL_WAITLIST_URL !== null)
  return (
    <div className="kit-print-root" aria-label={KIT_TITLE} role="region">
      {title}
      <p className="kit-print-only font-mono-t text-[12px] uppercase tracking-[0.2em] mb-6">{KIT_TITLE} · Stackd Studios AI · stackdstudiosai.com/work</p>

      {/* 1. Red flags */}
      <section className="kit-section" aria-labelledby="kit-flags">
        <H id="kit-flags" className={sectionTitle}>
          1. {FLAGS_HEADING}
        </H>
        <p className="text-[17px] leading-relaxed text-[var(--t-text)] mb-6">{FLAGS_INTRO}</p>
        <ol className="grid gap-3" aria-label={FLAGS_HEADING}>
          {RED_FLAGS.map((f) => (
            <li key={f.n}>
              <FlagCard f={f} Heading={sub} />
            </li>
          ))}
        </ol>
        <div className="kit-card mt-6 rounded-2xl border border-[var(--t-neon)]/40 bg-[rgba(255,216,77,0.07)] p-5 sm:p-6">
          <p className="text-[16px] leading-relaxed text-[var(--t-text)] font-semibold">{FLAGS_OUTRO}</p>
        </div>
      </section>

      {/* 2. How Stackd Excel works */}
      <section className="kit-section mt-16" aria-labelledby="kit-excel">
        <H id="kit-excel" className={sectionTitle}>
          2. {EXCEL_HEADING}
        </H>
        <div className="space-y-5">
          {EXCEL_POINTS.map((p) => (
            <p key={p.title} className="text-[17px] leading-relaxed text-[var(--t-muted)]">
              <strong className="text-[var(--t-text)]">{p.title}</strong> <Inline text={p.body} />
            </p>
          ))}
        </div>
        <div className={`${card} kit-card mt-6 p-5 sm:p-6 border-[var(--t-cyan)]/50`}>
          <p className="text-[16px] leading-relaxed text-[var(--t-text)]">{EXCEL_PAID_LINE}</p>
        </div>
        <p className="mt-6 text-[17px] leading-relaxed text-[var(--t-text)]">
          <strong>Our promise in plain words:</strong> {PROMISE.charAt(0).toLowerCase() + PROMISE.slice(1)}
        </p>
      </section>

      {/* 3. Levels and skill checks */}
      <section className="kit-section mt-16" aria-labelledby="kit-levels">
        <H id="kit-levels" className={sectionTitle}>
          3. {LEVELS_HEADING}
        </H>
        <div className="space-y-5">
          {LEVEL_POINTS.map((p) => (
            <p key={p.title} className="text-[17px] leading-relaxed text-[var(--t-muted)]">
              <strong className="text-[var(--t-text)]">{p.title}</strong> <Inline text={p.body} />
            </p>
          ))}
        </div>
      </section>

      {/* 4. First project checklist */}
      <section className="kit-section mt-16" aria-labelledby="kit-checklist">
        <H id="kit-checklist" className={sectionTitle}>
          4. {CHECKLIST_HEADING}
        </H>
        <ol className="grid gap-3">
          {CHECKLIST.map((c, i) => (
            <li key={c.title} className={`${card} kit-card p-5 sm:p-6 flex gap-4`}>
              <span className="font-mono-t text-[15px] font-bold text-[var(--t-neon)] shrink-0 w-8" aria-hidden="true">
                0{i + 1}
              </span>
              <p className="text-[16px] leading-relaxed text-[var(--t-muted)]">
                <strong className="text-[var(--t-text)]">{c.title}</strong> {c.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Next steps */}
      <section className="kit-section mt-16" aria-labelledby="kit-next">
        <H id="kit-next" className={sectionTitle}>
          5. {NEXT_HEADING}
        </H>
        <ul className="space-y-6">
          {next.map((n, i) => (
            <li key={n.title}>
              <p className="text-[17px] leading-relaxed text-[var(--t-muted)] mb-4">
                <strong className="text-[var(--t-text)]">{n.title}</strong> {n.body}
              </p>
              <a href={hrefFor(n.button.link)} target="_blank" rel="noopener noreferrer" className={`${i === 0 ? solid : outline} kit-noprint`}>
                {n.button.label}
                <NewTab />
              </a>
              <p className="kit-print-only text-[14px]">
                {n.button.label}: {bare(n.button.link === 'discord' ? DISCORD_URL : (EXCEL_WAITLIST_URL ?? DISCORD_URL))}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
