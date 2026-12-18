import SignupForm, { type SignupCopy } from '@/components/lead-magnets/SignupForm'
import { beforeYouLaunch } from './config'
import { PAGE_COUNT } from './emails'

// /resources/launch-guide. Copy as approved for the Before You Launch funnel. Sections follow the
// main site's pattern: max-w-7xl, py-20/24, top border, mono eyebrow, Anton headline.

const FORM_COPY: SignupCopy = {
  button: 'Send me the checklist',
  underButton: 'It lands in your inbox in about a minute, followed by 4 short emails over 10 days. Unsubscribe anytime.',
  consentText: beforeYouLaunch.consentText,
  successHeadline: 'Check your inbox.',
  successBody: 'Your checklist is on its way. While you wait, come say hi in the Discord.',
  successLink: 'Join the Stackd Discord',
}

const PROBLEMS = [
  'Secret keys sitting in frontend code anyone can read',
  'Database tables that anyone with your public key can open',
  'Private pages that hide a button but not the data behind it',
  'Test settings and keys still running on the live site',
]

const INSIDE = [
  { n: '01', title: 'The Top 5', body: 'The checks that tend to cause the most damage in AI-built apps. About ten minutes.' },
  {
    n: '02',
    title: '8 sections',
    body: 'Secrets, database, login, forms, packages, deploys, payments and a final test, with Supabase, Firebase, Vercel, Netlify and Stripe named where it helps.',
  },
  { n: '03', title: 'Clear tags', body: 'Every check is marked Fix before launch or Fix soon, so you know what can wait.' },
  { n: '04', title: 'An AI second look', body: 'A copy-and-paste prompt that asks your AI coding tool to review your project before launch.' },
]

const FOR_YOU = [
  'You built your app with AI, or with a lot of help from it',
  "You're about to launch, or you launched and now you're wondering",
  "You're not sure what you missed, and you'd rather find out before your users do",
]

const NEXT = [
  { n: '01', title: 'Get the checklist', body: 'It arrives in your inbox right away.' },
  { n: '02', title: 'Learn the big ones', body: 'Over 10 days, 4 short emails walk you through the checks people miss most.' },
  { n: '03', title: 'Get unstuck', body: "Ask in our Discord's #help-desk. If it's a bigger job, Stackd Rescue can take a look." },
]

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">{children}</p>
}

function Section({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="relative py-20 md:py-24 border-t border-[var(--t-line)] scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  )
}

const h2 = 'text-[clamp(32px,4.6vw,56px)] leading-[1] text-[var(--t-text)] mb-6'

export default function LandingPage() {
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
              <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ pre-launch --check</span>
              <span aria-hidden="true">·</span>
              <span>Free checklist</span>
            </p>
            <h1 className="text-[clamp(52px,8.4vw,112px)] leading-[0.92] uppercase text-[var(--t-text)] mb-4">Before you launch.</h1>
            <p className="text-[clamp(28px,3.6vw,44px)] leading-[1.05] font-[family-name:var(--font-anton)] neon-text mb-8">
              Check these first.
            </p>
            <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl">
              A free security and readiness checklist for apps built with Claude Code, Cursor, Lovable, Bolt and similar AI tools.
              Plain words, real checks, and the five that matter most up front.
            </p>
          </div>
          <SignupForm leadMagnet={beforeYouLaunch.slug} idPrefix="hero" copy={FORM_COPY} />
        </div>
      </section>

      {/* 2. The problem */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow>• Why this exists</Eyebrow>
            <h2 className={h2}>
              Built in a weekend. <span className="neon-text">Is it ready for strangers?</span>
            </h2>
            <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
              AI tools made it easy to build an app fast. Keeping it secure once real people use it is a different job, and the gaps are
              rarely visible from the outside.
            </p>
          </div>
          <ul className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] divide-y divide-[var(--t-line)]">
            {PROBLEMS.map((p) => (
              <li key={p} className="px-5 py-4 flex gap-3 text-[var(--t-text)]">
                <span className="font-mono-t text-[var(--t-neon)] shrink-0" aria-hidden="true">
                  &gt;
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 3. What's inside */}
      <Section>
        <Eyebrow>• What you get</Eyebrow>
        <h2 className={h2}>
          {PAGE_COUNT} pages. <span className="neon-text">Start with 10 minutes.</span>
        </h2>
        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INSIDE.map((c) => (
            <li key={c.n} className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6">
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">
                {c.n} / {c.title}
              </p>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{c.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Who it's for */}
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
              No question is too basic here. Every check is written in plain words.
            </p>
          </div>
        </div>
      </Section>

      {/* 5. What happens next */}
      <Section>
        <Eyebrow>• How it works</Eyebrow>
        <h2 className="sr-only">What happens next</h2>
        <ol className="grid md:grid-cols-3 gap-4">
          {NEXT.map((s) => (
            <li key={s.n} className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6">
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">step.{s.n}</p>
              <p className="text-[24px] leading-tight font-[family-name:var(--font-anton)] text-[var(--t-text)] mb-2">{s.title}</p>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 6. Final CTA */}
      <section className="relative py-24 md:py-32 border-t border-[var(--t-line)] overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_1fr] gap-12 items-center">
          <div>
            <h2 className="text-[clamp(40px,6vw,76px)] leading-[0.95] text-[var(--t-text)] mb-6">
              Launch knowing <span className="neon-text">what you checked.</span>
            </h2>
            <p className="font-mono-t text-[12px] leading-relaxed text-[var(--t-muted)] max-w-md">
              This is a general checklist, not a security audit or a guarantee that your app is safe.
            </p>
          </div>
          <SignupForm leadMagnet={beforeYouLaunch.slug} idPrefix="final" copy={FORM_COPY} />
        </div>
      </section>
    </>
  )
}
