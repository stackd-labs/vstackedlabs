import Faq, { type FaqItem } from '@/components/lead-magnets/Faq'
import { PROMISE, RED_FLAGS } from './kit'
import KitGate from './KitGate'
import FlagCard from './FlagCard'
import { card, Eyebrow, h2, Section, solid } from './ui'

// /resources/work: the First Paid Task Starter Kit. Copy as approved, with the Excel code rewrites
// (docs/lead-magnets.md). Same section pattern and cards as the Unstuck Kit page. The kit content
// itself lives in kit.ts. No earnings examples, income claims or job counts anywhere.

const PREVIEW = RED_FLAGS.slice(0, 3)

const INSIDE = [
  { n: '01', title: '12 red flags of a fake job offer', body: "Each one with a line on why it's a warning sign." },
  { n: '02', title: 'How Stackd Excel works', body: 'How tasks and projects work, from listing to payment.' },
  { n: '03', title: 'Levels and skill checks', body: "How you move up, and why it's earned, never bought." },
  { n: '04', title: 'Your first project checklist', body: 'How to deliver work that comes back right the first time.' },
]

const FOR = [
  'You want paid work you can do from home',
  "You've seen job offers that felt off and want to know what to look for",
  "You're new to remote work, or new to working with clients online",
]

const FAQ: FaqItem[] = [
  { q: 'Is it really free?', a: 'Yes. The kit is free, and workers never pay to join, browse, apply or qualify on Stackd.' },
  { q: 'Do I have to join Stackd Excel?', a: 'No. The red flags and the first project checklist help on any platform.' },
  {
    q: 'Is there work available right now?',
    a: 'Stackd Excel is opening in stages, and waitlist members hear first when new work opens. The kit explains how to save your spot.',
  },
  { q: 'Will this get me a job?', a: "The kit helps you spot fake offers and deliver good work. It can't promise work or income, and nobody honest can." },
]

/** The hero visual: the kit's first 3 red flags, labeled "From the kit". */
function FlagsCard() {
  return (
    <figure className="rounded-2xl overflow-hidden border border-[var(--t-line-hi)] bg-[#0A0C10] shadow-[0_0_60px_rgba(255,216,77,0.08)]">
      <div className="flex items-center gap-2 border-b border-[var(--t-line)] px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--t-red)]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--t-neon)]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--t-cyan)]" aria-hidden="true" />
        <span className="ml-3 font-mono-t text-[12px] text-[var(--t-muted)]">stackd@excel: ~/starter-kit/red-flags</span>
      </div>
      <div className="p-5 sm:p-6">
        <figcaption className="font-mono-t text-[11px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">From the kit</figcaption>
        <ol className="grid gap-3">
          {PREVIEW.map((f) => (
            <li key={f.n}>
              <FlagCard f={f} Heading="p" compact />
            </li>
          ))}
        </ol>
      </div>
    </figure>
  )
}

export default function StarterKitPage() {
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
              <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ stackd excel --start</span>
              <span>
                <span aria-hidden="true">· </span>Free starter kit
              </span>
            </p>
            <h1 className="text-[clamp(48px,7.6vw,104px)] leading-[0.92] uppercase text-[var(--t-text)] mb-4">Real work. From home. Start here.</h1>
            <p className="text-[clamp(24px,3.2vw,40px)] leading-[1.05] font-[family-name:var(--font-anton)] neon-text mb-8">
              Find legitimate remote work, and do your first project right.
            </p>
            <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl mb-10">
              A free starter kit for anyone looking for paid work from home, including first-timers. Learn how to spot a fake job offer before it costs
              you, how Stackd Excel works, and how to deliver your first project the right way.
            </p>
            <a href="#get-kit" className={solid}>
              Get the starter kit
            </a>
            <p className="mt-4 font-mono-t text-[12px] leading-relaxed text-[var(--t-muted)]">Free. {PROMISE}</p>
          </div>
          <FlagsCard />
        </div>
      </section>

      {/* 2. The problem */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow>• Why this exists</Eyebrow>
            <h2 className={h2}>Looking for remote work shouldn&apos;t feel risky.</h2>
          </div>
          <div className="space-y-5 text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
            <p>
              If you&apos;ve looked for work online, you&apos;ve probably seen offers that felt off. Someone asks you to pay for training, moves you to a chat
              app within minutes, or promises great pay for almost no work.
            </p>
            <p>This kit helps you spot those offers fast, so you can put your time into work that&apos;s real.</p>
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

      {/* 4. Preview: red flags 01 to 03 */}
      <Section>
        <Eyebrow>• A preview</Eyebrow>
        <h2 className={h2}>3 of the 12 red flags.</h2>
        <ol className="mt-8 max-w-3xl grid gap-3">
          {PREVIEW.map((f) => (
            <li key={f.n}>
              <FlagCard f={f} Heading="h3" />
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-[var(--t-muted)] text-lg leading-relaxed">9 more inside, plus how Excel works and your first project checklist.</p>
      </Section>

      {/* 5. The form, then the full kit */}
      <Section id="get-kit">
        <KitGate />
      </Section>

      {/* 6. Who it's for */}
      <Section>
        <Eyebrow>• For workers</Eyebrow>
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
        <p className="mt-8 text-[var(--t-muted)] text-lg leading-relaxed">No experience needed to read the kit. Every page is written in plain words.</p>
      </Section>

      {/* 7. FAQ */}
      <Section>
        <Eyebrow>• FAQ</Eyebrow>
        <h2 className={h2}>Before you start</h2>
        <div className="mt-10">
          <Faq items={FAQ} idPrefix="starter-faq" className="rounded-2xl" />
        </div>
      </Section>

      {/* 8. Final CTA */}
      <section className="relative py-24 md:py-32 border-t border-[var(--t-line)] overflow-hidden tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-[clamp(40px,6vw,76px)] leading-[0.95] text-[var(--t-text)] mb-5 max-w-4xl">
            Find real work, <span className="neon-text">and skip the fake offers.</span>
          </h2>
          <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed mb-10">
            12 red flags, how Stackd Excel works, and a checklist for your first project.
          </p>
          <a href="#get-kit" className={solid}>
            Get the starter kit
          </a>
        </div>
      </section>
    </>
  )
}
