'use client'

import { type ReactNode, type RefObject } from 'react'
import Faq, { type FaqItem } from '@/components/lead-magnets/Faq'
import { scoreAudit, STATUS_LABELS } from '@/lib/lead-magnets/self-audit-score'
import { mainSiteUrl } from '@/lib/site'
import { QUESTIONS } from './questions'
import { STATUS_STYLE } from './ResultsView'

// The /resources/check intro, shown before step 01. Copy as approved. Sections follow the main
// site's pattern (and the Before You Launch page): max-w-7xl, py-20/24, top border, mono eyebrow,
// Anton headline, surface cards. Both Start buttons jump straight into step 01.

const AREA_CARDS = [
  { n: '01', name: 'Security', line: 'Your secret keys stay out of your frontend and your GitHub history.' },
  { n: '02', name: 'Database', line: "Strangers can't read or change your tables." },
  { n: '03', name: 'Auth', line: 'Each user sees only their own data, and private pages stay private.' },
  { n: '04', name: 'Payments', line: "The price, the payment and the access all come from your server. Skipped if you don't take payments." },
  { n: '05', name: 'APIs', line: "Every route that touches private data checks who's asking." },
  { n: '06', name: 'Deploys', line: 'Your live site runs on live settings, and previews stay away from real data.' },
  { n: '07', name: 'Performance', line: 'Your app works on a real phone, on real mobile data.' },
  { n: '08', name: 'Cost', line: 'You hear about a growing bill before it hits your card.' },
]

const STEPS = [
  { n: '01', title: 'Answer 24 questions', body: 'Yes, No or Not sure, one area at a time. Every question comes with a hint on how to check.' },
  {
    n: '02',
    title: 'See where you stand',
    body: "Each area gets a status: Fix before launch, Fix soon or Looks good. You'll also see which area to start with.",
  },
  { n: '03', title: 'Get the full report', body: 'Want the details? Enter your email for an item-by-item report with how to fix each gap. Optional.' },
]

const FOR_YOU = [
  'You built your app with Claude Code, Cursor, Lovable, Bolt or a similar tool',
  "You're about to launch, or you're already live and wondering what you missed",
  "You'd rather find the gaps yourself than hear about them from a user",
]

const FAQ: FaqItem[] = [
  { q: 'Is it really free?', a: 'Yes. Your results show on screen without signing up. The emailed report is free too.' },
  { q: 'Do I have to share my code or give you access?', a: 'No. You answer questions about your own app, and we never see your code.' },
  {
    q: "My app doesn't take payments. Does that matter?",
    a: "No. You'll skip those three questions, and Payments shows as not applicable.",
  },
  {
    q: 'Is this a security audit?',
    a: "No. It's a self-check based on your answers, so it can point to likely gaps but can't see your code. For a real audit, Stackd Rescue looks at your app and gives you a plan and a quote before touching anything.",
  },
  {
    q: 'What happens to my answers?',
    a: (
      <>
        We save your answers without your name or email, along with which page or post sent you here and a scrambled version of your IP address
        that&apos;s only used to stop spam. That helps us see which areas builders struggle with most. Your answers are only linked to you if you ask
        for the emailed report. See our{' '}
        <a href={mainSiteUrl('/privacy')} className="underline underline-offset-4 text-[var(--t-text)] hover:text-[var(--t-neon)]">
          privacy policy
        </a>
        .
      </>
    ),
  },
]

/**
 * The example card in the hero. Scored by the real scoring function from made-up answers, so the
 * statuses and "Start here" always follow the real rules (Auth and Payments, for example, can never
 * be Fix soon). Labelled "Example result" so nobody reads it as their own data.
 */
const EXAMPLE = scoreAudit({
  takes_payments: 'yes',
  ...Object.fromEntries(QUESTIONS.map((q) => [q.id, 'yes'])),
  q04: 'no',
  q15: 'no',
  q17: 'not_sure',
  q23: 'no',
})

const primary =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow'
const h2 = 'text-[clamp(32px,4.6vw,56px)] leading-[1] text-[var(--t-text)] mb-6'

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">{children}</p>
}

function Section({ children }: { children: ReactNode }) {
  return (
    <section className="relative py-20 md:py-24 border-t border-[var(--t-line)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  )
}

function ExampleCard() {
  return (
    <figure className="rounded-lg border border-[var(--t-line-hi)] bg-[#0A0C10] overflow-hidden shadow-[0_0_60px_rgba(255,216,77,0.08)]" aria-labelledby="example-label">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--t-line)] px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--t-line-hi)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--t-line-hi)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--t-line-hi)]" />
        </span>
        <span className="hidden sm:inline font-mono-t text-[12px] text-[var(--t-muted)] truncate">stackd@audit: ~/your-app</span>
        <span id="example-label" className="font-mono-t text-[11px] font-bold uppercase tracking-[0.14em] text-[#07080A] bg-[var(--t-neon)] rounded px-2 py-0.5 shrink-0">
          Example result
        </span>
      </div>
      <div className="px-4 sm:px-5 py-4 font-mono-t text-[13px]">
        <p className="text-[var(--t-muted)] mb-3">
          <span className="text-[var(--t-neon)]">$</span> stackd audit --self
        </p>
        <ul className="divide-y divide-[var(--t-line)]">
          {EXAMPLE.areas.map((a, i) => {
            const st = STATUS_STYLE[a.status]
            return (
              <li key={a.area} className="flex items-center justify-between gap-3 py-2">
                <span className="text-[var(--t-text)]">
                  <span className="text-[var(--t-muted)] mr-2">{String(i + 1).padStart(2, '0')}</span>
                  {a.name}
                </span>
                <span className={`flex items-center gap-2 font-bold tracking-[0.06em] text-right ${st.text}`}>
                  <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${st.dot}`} aria-hidden="true" />
                  {STATUS_LABELS[a.status]}
                </span>
              </li>
            )
          })}
        </ul>
        {EXAMPLE.weakest && (
          <p className="mt-3 pt-3 border-t border-[var(--t-line)] text-[var(--t-neon)]">
            &gt; Start here: {EXAMPLE.areas.find((a) => a.area === EXAMPLE.weakest)!.name}
          </p>
        )}
      </div>
      <figcaption className="sr-only">An example of what a result looks like, not real data.</figcaption>
    </figure>
  )
}

export default function Intro({ onStart, headingRef }: { onStart: () => void; headingRef: RefObject<HTMLHeadingElement | null> }) {
  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(closest-side, rgba(255,216,77,0.14), transparent)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 md:pt-32 md:pb-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div>
            <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-muted)] mb-7 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-block w-8 h-px bg-[var(--t-neon)]" aria-hidden="true" />
              <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ stackd audit --self</span>
              <span>
                <span aria-hidden="true">· </span>Free self-audit
              </span>
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[clamp(52px,8.4vw,112px)] leading-[0.92] uppercase text-[var(--t-text)] mb-4 focus:outline-none"
            >
              How ready is your app?
            </h1>
            <p className="text-[clamp(28px,3.6vw,44px)] leading-[1.05] font-[family-name:var(--font-anton)] neon-text mb-8">8 checks. Straight answers.</p>
            <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl mb-10">
              You built it fast with AI. Before real people trust it with their data and their money, find out where it stands. 24 quick questions
              across the same 8 areas Stackd Rescue checks in every app, with your results on screen right away.
            </p>
            <button type="button" onClick={onStart} className={primary}>
              Start the self-audit
            </button>
            <p className="mt-4 font-mono-t text-[12px] text-[var(--t-muted)]">Free. No sign-up needed to see your results.</p>
          </div>
          <ExampleCard />
        </div>
      </section>

      {/* 2. The problem */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow>• Why this exists</Eyebrow>
            <h2 className={h2}>
              &ldquo;It works&rdquo; and &ldquo;it&apos;s ready&rdquo; are different questions.
            </h2>
          </div>
          <div className="space-y-5 text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
            <p>
              AI tools are great at getting an app to work. They&apos;re less reliable at the parts nobody sees: who can read your database, whether
              your server checks who&apos;s logged in, what happens when a payment fails, and what your bill looks like after a busy month.
            </p>
            <p>
              Those gaps rarely show up in a demo. They show up later, when a real user, a bot or a surprise invoice finds them. This self-audit helps
              you find them first.
            </p>
          </div>
        </div>
      </Section>

      {/* 3. The 8 areas */}
      <Section>
        <Eyebrow>• What it checks</Eyebrow>
        <h2 className={h2}>The 8 areas we check in every rescue.</h2>
        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AREA_CARDS.map((c) => (
            <li key={c.n} className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6">
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">{c.n}</p>
              <h3 className="text-[24px] leading-tight text-[var(--t-text)] mb-2">{c.name}</h3>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{c.line}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. How it works */}
      <Section>
        <Eyebrow>• How it works</Eyebrow>
        <h2 className={h2}>Three steps. Your answers, your results.</h2>
        <ol className="mt-10 grid md:grid-cols-3 gap-4">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6">
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">step.{s.n}</p>
              <h3 className="text-[24px] leading-tight text-[var(--t-text)] mb-2">{s.title}</h3>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 rounded-lg border border-[var(--t-neon)]/40 bg-[rgba(255,216,77,0.07)] px-5 py-4 text-[16px] leading-relaxed text-[var(--t-text)] max-w-4xl">
          <strong className="text-[var(--t-neon)]">A note on &ldquo;Not sure&rdquo;:</strong>{' '}it counts as a gap. If you can&apos;t confirm something is
          set up, it isn&apos;t checked yet. That&apos;s how we look at apps in a rescue too.
        </p>
      </Section>

      {/* 5. Who it's for */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow>• For builders</Eyebrow>
            <h2 className={h2}>Made for you if:</h2>
          </div>
          <div>
            <ul className="space-y-4">
              {FOR_YOU.map((f) => (
                <li key={f} className="flex gap-3 text-lg text-[var(--t-text)]">
                  <span className="font-mono-t text-[var(--t-cyan)] shrink-0" aria-hidden="true">
                    &#10003;
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <p className="mt-8 rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] px-5 py-4 text-[var(--t-muted)]">
              No coding background needed. Every question comes with a hint.
            </p>
          </div>
        </div>
      </Section>

      {/* 6. FAQ */}
      <Section>
        <Eyebrow>• FAQ</Eyebrow>
        <h2 className={h2}>Before you start</h2>
        <div className="mt-10">
          <Faq items={FAQ} />
        </div>
      </Section>

      {/* 7. Final CTA */}
      <section className="relative py-24 md:py-32 border-t border-[var(--t-line)] overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-[clamp(40px,6vw,76px)] leading-[0.95] text-[var(--t-text)] mb-5 max-w-4xl">
            Find out where your app <span className="neon-text">stands.</span>
          </h2>
          <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed mb-10">8 areas, 24 questions, results right away.</p>
          <button type="button" onClick={onStart} className={primary}>
            Start the self-audit
          </button>
          <p className="mt-8 font-mono-t text-[12px] leading-relaxed text-[var(--t-muted)] max-w-md">
            This is a self-check, not a security audit or a guarantee that your app is safe.
          </p>
        </div>
      </section>
    </>
  )
}
