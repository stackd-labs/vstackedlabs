import './print.css'
import type { ReactNode } from 'react'
import { DISCORD_URL } from '@/lib/links'
import {
  BAD_EXAMPLE,
  GOOD_EXAMPLE,
  HELP_HEADING,
  HELP_INTRO,
  HELP_TEMPLATE,
  KIT_TITLE,
  NEVER_HEADING,
  NEVER_INTRO,
  NEVER_OUTRO,
  NEVER_PASTE,
  NEXT_HEADING,
  nextItems,
  PROMPTS,
  PROMPTS_HEADING,
  ROUTINE,
  ROUTINE_HEADING,
  type WeeklyLive,
} from './kit'
import { card, CopyBox, Inline, NewTab, PromptCard, solid } from './ui'

// The full Unstuck Kit, drawn from kit.ts. Shown after the form on /resources/unstuck and on the
// private kit page. `kit-print-root` marks what "Save as PDF" keeps (see print.css).
//   level 2: the kit's sections are h2 (private kit page, under its h1)
//   level 3: they're h3 (landing page, under the form section's h2)

const sectionTitle = 'text-[clamp(28px,3.4vw,40px)] leading-[1.05] text-[var(--t-text)] mb-6'

export default function KitDoc({
  live,
  discordHref,
  level = 2,
  title,
}: {
  live: WeeklyLive | null
  /** The tracked Discord link: a page click on the public page, the subscriber's own on the private page. */
  discordHref: string
  level?: 2 | 3
  /** Optional heading drawn inside the printable area (the private page's h1). */
  title?: ReactNode
}) {
  const H = level === 2 ? 'h2' : 'h3'
  const sub = level === 2 ? 'h3' : 'h4'
  const next = nextItems(live)
  return (
    <div className="kit-print-root" aria-label={KIT_TITLE} role="region">
      {title}
      <p className="kit-print-only font-mono-t text-[12px] uppercase tracking-[0.2em] mb-6">{KIT_TITLE} · Stackd Studios AI · stackdstudiosai.com/unstuck</p>

      {/* The routine */}
      <section className="kit-section" aria-labelledby="kit-routine">
        <H id="kit-routine" className={sectionTitle}>
          {ROUTINE_HEADING}
        </H>
        <ol className="grid gap-3">
          {ROUTINE.map((s) => (
            <li key={s.n} className={`${card} kit-card p-5 sm:p-6 flex gap-4`}>
              <span className="font-mono-t text-[15px] font-bold text-[var(--t-neon)] shrink-0 w-8" aria-hidden="true">
                0{s.n}
              </span>
              <p className="text-[16px] leading-relaxed text-[var(--t-muted)]">
                <strong className="text-[var(--t-text)]">{s.title}</strong> {s.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* The 12 prompts */}
      <section className="kit-section mt-16" aria-labelledby="kit-prompts">
        <H id="kit-prompts" className={sectionTitle}>
          {PROMPTS_HEADING}
        </H>
        <ul className="grid gap-10">
          {PROMPTS.map((p) => (
            <li key={p.n}>
              <PromptCard p={p} Heading={sub} />
            </li>
          ))}
        </ul>
      </section>

      {/* How to ask for help */}
      <section className="kit-section mt-16" aria-labelledby="kit-help">
        <H id="kit-help" className={sectionTitle}>
          {HELP_HEADING}
        </H>
        <p className="text-[17px] leading-relaxed text-[var(--t-muted)] mb-4">
          <Inline text={HELP_INTRO} />
        </p>
        <CopyBox text={HELP_TEMPLATE} what="help-request template" label="The template" />
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          <div className={`${card} kit-card p-5 sm:p-6 border-[var(--t-cyan)]/50`}>
            <p className="font-mono-t text-[12px] uppercase tracking-[0.14em] text-[var(--t-cyan)] mb-3">
              <span aria-hidden="true">&#10003; </span>
              {GOOD_EXAMPLE.label}
            </p>
            <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">
              &ldquo;
              <Inline text={GOOD_EXAMPLE.text} />
              &rdquo;
            </p>
          </div>
          <div className={`${card} kit-card p-5 sm:p-6`}>
            <p className="font-mono-t text-[12px] uppercase tracking-[0.14em] text-[var(--t-red)] mb-3">
              <span aria-hidden="true">&times; </span>
              {BAD_EXAMPLE.label}
            </p>
            <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">&ldquo;{BAD_EXAMPLE.text}&rdquo;</p>
          </div>
        </div>
      </section>

      {/* Never paste */}
      <section className="kit-section mt-16" aria-labelledby="kit-never">
        <H id="kit-never" className={sectionTitle}>
          {NEVER_HEADING}
        </H>
        <div className="kit-card rounded-2xl border border-[var(--t-neon)]/40 bg-[rgba(255,216,77,0.07)] p-5 sm:p-6">
          <p className="text-[16px] leading-relaxed text-[var(--t-text)] mb-3">{NEVER_INTRO}</p>
          <ul className="space-y-2 mb-4">
            {NEVER_PASTE.map((n) => (
              <li key={n} className="flex gap-3 text-[16px] leading-relaxed text-[var(--t-text)]">
                <span className="font-mono-t text-[var(--t-neon)] shrink-0" aria-hidden="true">
                  &times;
                </span>
                <span>
                  <Inline text={n} />
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[16px] leading-relaxed text-[var(--t-text)] font-semibold">{NEVER_OUTRO}</p>
        </div>
      </section>

      {/* Where to go next */}
      <section className="kit-section mt-16" aria-labelledby="kit-next">
        <H id="kit-next" className={sectionTitle}>
          {NEXT_HEADING}
        </H>
        <ul className="space-y-3 mb-8">
          {next.map((n) => (
            <li key={n.label} className="text-[17px] leading-relaxed text-[var(--t-muted)]">
              <strong className="text-[var(--t-text)]">{n.label}:</strong> {n.body}
            </li>
          ))}
        </ul>
        <a href={discordHref} target="_blank" rel="noopener noreferrer" className={`${solid} kit-noprint`}>
          Join the Stackd Discord
          <NewTab />
        </a>
        <p className="kit-print-only mt-4 text-[14px]">Join the Stackd Discord: {DISCORD_URL.replace(/^https:\/\//, '')}</p>
      </section>
    </div>
  )
}
