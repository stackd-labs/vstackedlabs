import Faq, { type FaqItem } from '@/components/lead-magnets/Faq'
import { PROMPTS, promptNo } from './kit'
import KitGate from './KitGate'
import CopyButton from './CopyButton'
import { card, Eyebrow, h2, PromptCard, Section, solid } from './ui'

// /resources/unstuck: the Unstuck Kit. Copy as approved. Same section pattern and 16px cards as the
// free look page. The kit content itself lives in kit.ts.

const FIRST = PROMPTS[0]

const INSIDE = [
  { n: '01', title: 'The 5-step routine', body: 'What to do before you prompt again, so you stop digging the hole deeper.' },
  { n: '02', title: '12 copy-paste prompts', body: 'Each one with when to use it. They make your AI explain, plan and change only what it should.' },
  { n: '03', title: 'The help-request template', body: 'How to ask in #help-desk so you get a real answer the first time.' },
  { n: '04', title: 'What never to paste', body: 'Keys, passwords and customer data, and how to share a screenshot safely.' },
]

const FOR = [
  "You're building with an AI tool and it keeps breaking things that used to work",
  "You've thought about starting over more than once this week",
  "You're not sure how to ask for help without sounding lost",
]

const FAQ: FaqItem[] = [
  { q: 'Is it really free?', a: 'Yes. No payment, and the kit opens right after the form.' },
  { q: 'Which tools does it work with?', a: 'Any AI coding tool you can type into: Claude Code, Cursor, Lovable, Bolt, Replit and others.' },
  { q: "I'm already in the Discord. Do I need to sign up?", a: 'No. The whole kit is pinned in #resources.' },
  {
    q: "What if the prompts don't fix it?",
    a: 'Post in #help-desk using the template in the kit. Other builders and the Stackd team answer there, and no question is too basic.',
  },
]

/** The hero visual: prompt 01 as a terminal card, with a working copy button. */
function TerminalCard() {
  const no = promptNo(FIRST.n)
  return (
    <figure className="rounded-2xl overflow-hidden border border-[var(--t-line-hi)] bg-[#0A0C10] shadow-[0_0_60px_rgba(255,216,77,0.08)]">
      <div className="flex items-center gap-2 border-b border-[var(--t-line)] px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--t-red)]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--t-neon)]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--t-cyan)]" aria-hidden="true" />
        <span className="ml-3 font-mono-t text-[12px] text-[var(--t-muted)]">stackd@unstuck: ~/prompts/{no}</span>
      </div>
      <div className="p-5 sm:p-6">
        <figcaption className="flex items-center justify-between gap-3 mb-4">
          <span className="font-mono-t text-[11px] uppercase tracking-[0.2em] text-[var(--t-neon)]">From the kit</span>
          <CopyButton text={FIRST.text} what={`prompt ${no}`} />
        </figcaption>
        <p className="font-mono-t text-[13px] text-[var(--t-muted)] mb-2">
          {no} / {FIRST.name}
        </p>
        <pre className="font-mono-t text-[14px] leading-relaxed text-[var(--t-text)] whitespace-pre-wrap break-words">
          <span className="text-[var(--t-neon)]" aria-hidden="true">
            ${' '}
          </span>
          {FIRST.text}
        </pre>
      </div>
    </figure>
  )
}

export default function UnstuckPage() {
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
              <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ stackd unstuck</span>
              <span>
                <span aria-hidden="true">· </span>Free kit
              </span>
            </p>
            <h1 className="text-[clamp(48px,7.6vw,104px)] leading-[0.92] uppercase text-[var(--t-text)] mb-4">Your AI keeps breaking things.</h1>
            <p className="text-[clamp(24px,3.2vw,40px)] leading-[1.05] font-[family-name:var(--font-anton)] neon-text mb-8">
              Here&apos;s how to get unstuck without starting over.
            </p>
            <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl mb-10">
              12 copy-paste prompts and a 5-step routine for when your AI tool fixes one bug and causes two more. Built for Claude Code, Cursor, Lovable,
              Bolt and similar tools.
            </p>
            <a href="#get-kit" className={solid}>
              Get the Unstuck Kit
            </a>
            <p className="mt-4 font-mono-t text-[12px] leading-relaxed text-[var(--t-muted)]">Free. Opens right away.</p>
          </div>
          <TerminalCard />
        </div>
      </section>

      {/* 2. The problem */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow>• Why this exists</Eyebrow>
            <h2 className={h2}>The loop most AI builders know too well.</h2>
          </div>
          <div className="space-y-5 text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
            <p>
              You ask your AI to fix a bug. It fixes it, and something else breaks. You ask again, and it rewrites a file that was working fine. An hour
              later you&apos;re further from a working app than when you started.
            </p>
            <p>
              Nothing is wrong with you or your tool. What helps is a different routine: slow the AI down, make it explain before it edits, and change one
              thing at a time.
            </p>
          </div>
        </div>
      </Section>

      {/* 3. What's inside */}
      <Section>
        <Eyebrow>• What you get</Eyebrow>
        <h2 className={h2}>Everything in the kit.</h2>
        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INSIDE.map((c) => (
            <li key={c.n} className={`${card} p-6`}>
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">{c.n}</p>
              <h3 className="text-[24px] leading-tight text-[var(--t-text)] mb-2">{c.title}</h3>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)]">{c.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. A prompt from the kit */}
      <Section>
        <Eyebrow>• Try one now</Eyebrow>
        <h2 className={h2}>Start with this one.</h2>
        <div className="mt-8 max-w-3xl">
          <PromptCard p={FIRST} />
          <p className="mt-6 text-[var(--t-muted)] text-lg leading-relaxed">11 more inside, plus the routine and the help-request template.</p>
        </div>
      </Section>

      {/* 5. The form, then the full kit */}
      <Section id="get-kit">
        <KitGate />
      </Section>

      {/* 6. Who it's for */}
      <Section>
        <Eyebrow>• For builders</Eyebrow>
        <h2 className={h2}>Made for you if:</h2>
        <ul className="mt-8 space-y-4 max-w-3xl">
          {FOR.map((f) => (
            <li key={f} className="flex gap-3 text-[18px] leading-relaxed text-[var(--t-text)]">
              <span className="font-mono-t text-[var(--t-neon)] shrink-0" aria-hidden="true">
                &gt;
              </span>
              {f}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[var(--t-muted)] text-lg leading-relaxed">No coding background needed. Every prompt is written in plain words.</p>
      </Section>

      {/* 7. FAQ */}
      <Section>
        <Eyebrow>• FAQ</Eyebrow>
        <h2 className={h2}>Before you start</h2>
        <div className="mt-10">
          <Faq items={FAQ} idPrefix="unstuck-faq" className="rounded-2xl" />
        </div>
      </Section>

      {/* 8. Final CTA */}
      <section className="relative py-24 md:py-32 border-t border-[var(--t-line)] overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-[clamp(40px,6vw,76px)] leading-[0.95] text-[var(--t-text)] mb-5 max-w-4xl">
            Stop the loop. <span className="neon-text">Get unstuck.</span>
          </h2>
          <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed mb-10">12 prompts, a 5-step routine and a template that gets you real answers.</p>
          <a href="#get-kit" className={solid}>
            Get the Unstuck Kit
          </a>
        </div>
      </section>
    </>
  )
}
