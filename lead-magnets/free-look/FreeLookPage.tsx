import Faq, { type FaqItem } from '@/components/lead-magnets/Faq'
import { EXCEL_WAITLIST_URL } from '@/lib/links'
import { FOUNDING } from './config'
import SampleDoc from './SampleDoc'
import SampleGate from './SampleGate'
import { EXAMPLE_LABEL } from './sample'
import { claimState, turnaroundLine, underButton, type FoundingSwitches } from './switches'
import { card, Eyebrow, h2, NewTab, outline, pageHref, Section, solid, WantFixed } from './ui'

// /resources/founding: What a Free Look Finds. Copy as approved. Sections follow the main site's
// pattern (mono eyebrow, Anton headline, max-w-7xl, py-20/24, top border) with 16px cards.
// The switches (config.ts FOUNDING) pick the claim copy: open, not open yet, or spots full.

const GET = [
  'A quick look at one app',
  'The biggest security issues and obvious problems, in plain words',
  'A severity on each finding: Fix before launch or Fix soon',
  "What we'd do first, in one line",
]

const ISNT = [
  'No fixes or code changes',
  'No rewrite of your app',
  "No pressure to buy anything. If you want fixes, that's a Rescue request and a quote, and only if you ask.",
]

const STEPS = [
  { n: '01', title: 'Join the Discord', body: "It's free. Say hi in #introductions if you like." },
  { n: '02', title: 'Post in #stackd-rescue', body: 'Share the app link, what you built it with and anything you already know is broken.' },
  { n: '03', title: 'Get your summary', body: 'A short written summary of the biggest issues, like the sample above.' },
]

const PERKS = [
  { n: '01', title: 'A free look at one app', body: 'The short written summary you just saw, for your own app.' },
  { n: '02', title: 'Early access to Academy lessons', body: 'Get into the Stackd AI Builder Academy lessons before they open to everyone.' },
  {
    n: '03',
    title: 'Priority on the Stackd Excel waitlist',
    body: 'First in line when more paid work opens on Stackd Excel. Workers never pay to join.',
  },
]

const link = 'underline underline-offset-4 text-[var(--t-text)] hover:text-[var(--t-neon)]'

const FAQ: FaqItem[] = [
  { q: 'Is it really free?', a: "Yes. The free look is a founding-member perk. There's nothing to pay and nothing to sign." },
  { q: 'What do you need from me?', a: "The app link, what you built it with, and anything you already know is broken. That's it." },
  {
    q: 'Will you need my code or my keys?',
    a: "No keys or passwords, ever. If we need anything more to look properly, we'll ask in the thread and you decide.",
  },
  {
    q: 'Will you fix what you find?',
    a: "Not as part of the free look. If you want fixes, you can send a Rescue request and get a plan and a quote first. There's no obligation.",
  },
  {
    q: 'Is a free look a security audit?',
    a: "No. It's a quick look for the biggest and most obvious problems. A full Rescue audit goes through all 8 areas we check in every app.",
  },
  {
    q: 'Not sure your app needs one?',
    a: (
      <>
        <a href={pageHref('self_audit')} className={link}>
          Take the 8-Check Self-Audit first
        </a>
        . It&apos;s free and your results show on screen.
      </>
    ),
  },
]

/** The spots-full line: the hero, How it works and the final section all use it. */
const FULL_BODY =
  'Every founding free look has been claimed. You can still check your app yourself with the 8-Check Self-Audit, or ask in #help-desk. For a bigger job, a Rescue review gets you a plan and a quote.'

function FullButtons() {
  return (
    <div className="flex flex-wrap gap-3">
      <a href={pageHref('self_audit')} className={solid}>
        Take the self-audit
      </a>
      <a href={pageHref('discord')} target="_blank" rel="noopener noreferrer" className={outline}>
        Join the Stackd Discord
        <NewTab />
      </a>
    </div>
  )
}

function DiscordButton() {
  return (
    <a href={pageHref('discord')} target="_blank" rel="noopener noreferrer" className={solid}>
      Join the Stackd Discord
      <NewTab />
    </a>
  )
}

export default function FreeLookPage({ sw = FOUNDING }: { sw?: FoundingSwitches }) {
  const state = claimState(sw)
  const full = state === 'full'
  const turnaround = turnaroundLine(sw)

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
              <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ stackd rescue --free-look</span>
              <span>
                <span aria-hidden="true">· </span>Founding members
              </span>
            </p>
            {full ? (
              <>
                <h1 className="text-[clamp(48px,7.6vw,104px)] leading-[0.92] uppercase text-[var(--t-text)] mb-8">Founding spots are full.</h1>
                <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl mb-10">{FULL_BODY}</p>
                <FullButtons />
                <a
                  href={pageHref('rescue_form')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-5 font-mono-t text-[13px] text-[var(--t-muted)] underline underline-offset-4 hover:text-[var(--t-neon)] transition-colors"
                >
                  Request a Rescue review
                  <NewTab />
                </a>
              </>
            ) : (
              <>
                <h1 className="text-[clamp(48px,7.6vw,104px)] leading-[0.92] uppercase text-[var(--t-text)] mb-4">See what a free look finds.</h1>
                <p className="text-[clamp(24px,3.2vw,40px)] leading-[1.05] font-[family-name:var(--font-anton)] neon-text mb-8">
                  One app. A short written summary. No pressure.
                </p>
                <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl mb-10">
                  Founding members of the Stackd Discord can get a free quick look at one app: a short written summary of the biggest security issues
                  and obvious problems. Here&apos;s exactly what one looks like, so you know what you&apos;re getting before you ask.
                </p>
                <a href="#sample" className={solid}>
                  Show me the sample
                </a>
                <p className="mt-4 font-mono-t text-[12px] leading-relaxed text-[var(--t-muted)] max-w-md">{underButton(sw)}</p>
              </>
            )}
          </div>
          <SampleDoc mode="card" />
        </div>
      </section>

      {/* 2. Why we show the sample */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow>• Why this exists</Eyebrow>
            <h2 className={h2}>Asking for help is easier when you know what comes back.</h2>
          </div>
          <div className="space-y-5 text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
            <p>
              Most builders don&apos;t ask for a second opinion on their app because they don&apos;t know what they&apos;ll get. A long report they
              can&apos;t follow? A sales pitch? Someone judging their code?
            </p>
            <p>So here&apos;s the real format, for a made-up app. Short, plain words, the biggest problems first, and nothing you have to buy.</p>
          </div>
        </div>
      </Section>

      {/* 3. What's in a free look */}
      <Section>
        <Eyebrow>• What you get</Eyebrow>
        <h2 className={h2}>What a free look is, and what it isn&apos;t.</h2>
        <div className="mt-10 grid md:grid-cols-2 gap-4">
          <div className={`${card} p-6 sm:p-8`}>
            <h3 className="text-[26px] leading-tight text-[var(--t-text)] mb-5">What you get</h3>
            <ul className="space-y-3">
              {GET.map((g) => (
                <li key={g} className="flex gap-3 text-[16px] leading-relaxed text-[var(--t-text)]">
                  <span className="font-mono-t text-[var(--t-cyan)] shrink-0" aria-hidden="true">
                    &#10003;
                  </span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <div className={`${card} p-6 sm:p-8`}>
            <h3 className="text-[26px] leading-tight text-[var(--t-text)] mb-5">What it isn&apos;t</h3>
            <ul className="space-y-3">
              {ISNT.map((g) => (
                <li key={g} className="flex gap-3 text-[16px] leading-relaxed text-[var(--t-muted)]">
                  <span className="font-mono-t text-[var(--t-muted)] shrink-0" aria-hidden="true">
                    &times;
                  </span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
        {turnaround && <p className="mt-6 text-[var(--t-muted)] text-lg">{turnaround}</p>}
      </Section>

      {/* 4 + 5. The sample: preview and form, then the full sample (ungated when spots are full) */}
      <Section id="sample">
        <Eyebrow>• The sample</Eyebrow>
        <h2 className={h2}>An example free look at a made-up app.</h2>
        <p className="font-mono-t text-[13px] leading-relaxed text-[var(--t-neon)] max-w-2xl">{EXAMPLE_LABEL}</p>
        {full ? (
          <div className="mt-10">
            <div className="max-w-3xl">
              <SampleDoc mode="full" />
            </div>
            <WantFixed href={pageHref('rescue_form')} />
          </div>
        ) : (
          <SampleGate />
        )}
      </Section>

      {/* 6. How to claim yours */}
      <Section>
        <Eyebrow>• How it works</Eyebrow>
        {full ? (
          <>
            <h2 className={h2}>Founding spots are full.</h2>
            <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-2xl mb-8">{FULL_BODY}</p>
            <FullButtons />
          </>
        ) : (
          <>
            <h2 className={h2}>Three steps to your own free look.</h2>
            {state === 'closed' && (
              <p className="text-[var(--t-text)] text-lg leading-relaxed max-w-2xl">
                Founding spots aren&apos;t open just yet. Join the Discord now and we&apos;ll email you the moment they are.
              </p>
            )}
            <ol className="mt-10 grid md:grid-cols-3 gap-4">
              {STEPS.map((s) => (
                <li key={s.n} className={`${card} p-6`}>
                  <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">{s.n}</p>
                  <h3 className="text-[24px] leading-tight text-[var(--t-text)] mb-2">{s.title}</h3>
                  <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{s.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 rounded-2xl border border-[var(--t-neon)]/40 bg-[rgba(255,216,77,0.07)] px-5 py-4 text-[16px] leading-relaxed text-[var(--t-text)] max-w-4xl">
              <strong className="text-[var(--t-neon)]">Never send keys or passwords.</strong>
              {" We'll never ask for them, in Discord or anywhere else. If someone does, it isn't us."}
            </p>
            <div className="mt-8">
              <DiscordButton />
            </div>
          </>
        )}
      </Section>

      {/* 7. All the founding perks */}
      <Section>
        <Eyebrow>• Founding members</Eyebrow>
        <h2 className={h2}>Joining early comes with three perks.</h2>
        <ul className="mt-10 grid md:grid-cols-3 gap-4">
          {PERKS.map((p) => (
            <li key={p.n} className={`${card} p-6 flex flex-col`}>
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">{p.n}</p>
              <h3 className="text-[24px] leading-tight text-[var(--t-text)] mb-2">{p.title}</h3>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{p.body}</p>
              {p.n === '03' && EXCEL_WAITLIST_URL && (
                <a href={pageHref('excel_waitlist')} target="_blank" rel="noopener noreferrer" className={`${outline} mt-6 self-start`}>
                  Join the Excel waitlist
                  <NewTab />
                </a>
              )}
            </li>
          ))}
        </ul>
      </Section>

      {/* 8. FAQ */}
      <Section>
        <Eyebrow>• FAQ</Eyebrow>
        <h2 className={h2}>Before you ask</h2>
        <div className="mt-10">
          <Faq items={FAQ} className="rounded-2xl" />
        </div>
      </Section>

      {/* 9. Final CTA */}
      <section className="relative py-24 md:py-32 border-t border-[var(--t-line)] overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {full ? (
            <>
              <h2 className="text-[clamp(40px,6vw,76px)] leading-[0.95] text-[var(--t-text)] mb-5 max-w-4xl">Founding spots are full.</h2>
              <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed mb-10 max-w-2xl">{FULL_BODY}</p>
              <FullButtons />
            </>
          ) : (
            <>
              <h2 className="text-[clamp(40px,6vw,76px)] leading-[0.95] text-[var(--t-text)] mb-5 max-w-4xl">
                See what a free look finds, then <span className="neon-text">claim yours.</span>
              </h2>
              <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed mb-10">
                One app, a short written summary, and no pressure to buy anything.
              </p>
              <a href="#sample" className={solid}>
                Show me the sample
              </a>
            </>
          )}
          <p className="mt-8 font-mono-t text-[12px] leading-relaxed text-[var(--t-muted)] max-w-md">
            The free look is a quick look, not a full security audit or a guarantee that your app is safe.
          </p>
        </div>
      </section>
    </>
  )
}
