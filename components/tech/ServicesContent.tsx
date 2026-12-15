'use client'

import { motion } from 'framer-motion'
import PageLink from './PageLink'
import StackaCam from './StackaCam'
import { openIntake } from './TerminalForm'
import { SERVICE_PAGES, offerCount, type ServiceOffer, type ServicePage } from './services-data'
import type { IntakeKind } from './intake-steps'

// /services, /learn and /companies share this layout; the content is SERVICE_PAGES in services-data.ts.
// No prices (Chanel, 2026-10-07): every project is scoped to fit, pricing is fair.

const btnPrimary =
  'font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md hover:shadow-[0_0_32px_rgba(var(--accent-rgb),0.6)] transition-shadow'
const btnGhost =
  'font-mono-t text-sm font-bold uppercase tracking-[0.1em] text-[var(--t-text)] border border-[var(--t-line-hi)] hover:border-[var(--t-neon)] hover:text-[var(--t-neon)] px-6 py-4 rounded-md transition-colors'

/** Which free-text question carries "Interested in: <offer>" for each form path. */
const DETAIL_FIELD: Partial<Record<IntakeKind, string>> = {
  build: 'details',
  rescue: 'issues',
  learn: 'details',
  hire: 'details',
  other: 'details',
}

function quote(kind: IntakeKind, offer?: string) {
  const field = DETAIL_FIELD[kind]
  openIntake(kind, offer && field ? { [field]: `Interested in: ${offer}. ` } : {})
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">{children}</p>
}

/* ─── Hero ─────────────────────────────────────────────────────────── */

function Hero({ page }: { page: ServicePage }) {
  const total = page.divisions.reduce((n, dv) => n + offerCount(dv), 0)
  const k = 'text-[var(--t-cyan)]'
  const v = 'text-[var(--t-neon)]'
  const d = 'text-[var(--t-dim)]'
  return (
    <section className="relative min-h-[80svh] flex items-center overflow-hidden tech-noise">
      <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(closest-side, rgba(var(--accent-rgb),0.14), transparent)' }}
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-28 pb-16 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
        <div>
          <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-muted)] mb-7 flex items-center gap-3">
            <span className="inline-block w-8 h-px bg-[var(--t-neon)]" aria-hidden="true" />
            {page.label}
          </p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-[clamp(56px,9vw,120px)] leading-[0.92] text-[var(--t-text)] mb-8"
          >
            {page.title[0]} <span className="neon-text">{page.title[1]}</span>
          </motion.h1>
          <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-xl mb-10">
            {page.intro}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={`#${page.divisions[0].id}`} className={btnPrimary}>
              See the list
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                openIntake()
              }}
              className={btnGhost}
            >
              {page.form.cta}
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--t-line-hi)] bg-[#0A0C10] overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between px-4 h-10 border-b border-[var(--t-line)] bg-[var(--t-surface)]">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2A303B]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#2A303B]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--t-neon)]" />
            </div>
            <span className="font-mono-t text-[11px] tracking-[0.12em] text-[var(--t-dim)]">{page.command}</span>
            <span className="w-10" aria-hidden="true" />
          </div>
          <pre className="font-mono-t text-[12.5px] sm:text-[13px] leading-[1.9] p-5 overflow-x-auto text-[var(--t-text)]">
            {page.divisions.flatMap((dv) =>
              dv.groups.map((g) => (
                <span key={dv.id + g.label}>
                  <span className={k}>{g.label.toLowerCase().replaceAll(' ', '-').padEnd(26)}</span>
                  <span className={v}>{g.offers.length}</span>
                  <span className={d}>  {dv.verb}</span>
                  {'\n'}
                </span>
              )),
            )}
            {'\n'}
            <span className={k}>total</span>: <span className={v}>{total}</span>
            {'\n'}
            <span className={k}>pricing</span>: <span className={v}>scoped to fit, quoted first</span>
            {'\n'}
            <span className={k}>reviewed_by</span>: <span className={v}>a real person</span>
          </pre>
        </div>
      </div>
    </section>
  )
}

/* ─── Pricing promise ──────────────────────────────────────────────── */

const PROMISES = [
  {
    title: 'Scoped to fit',
    body: 'No two projects are the same, so we do not sell off a price list. We scope every project around what you actually need, and nothing you do not.',
  },
  {
    title: 'Priced fairly',
    body: 'You pay for the work your project needs, at a fair rate for the people doing it. Small fixes stay small. Big builds are broken into clear stages.',
  },
  {
    title: 'Clear before we start',
    body: 'You get a written quote after a 15-minute call, before any work begins. If the scope changes, we talk first. No surprise invoices.',
  },
]

function PricingPromise() {
  return (
    <section id="pricing" className="t-yellow-band py-20 md:py-24 border-t border-[var(--t-line)] scroll-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
        <div>
          <Eyebrow>How pricing works</Eyebrow>
          <h2 className="text-[clamp(36px,5.2vw,64px)] leading-[1] text-[var(--t-text)] mb-5">
            Scoped to fit. Priced <span className="neon-text">fairly.</span>
          </h2>
          <p className="text-[var(--t-muted)] text-lg max-w-xl mb-10">
            Every project is priced for the project in front of us. Tell us what you need, and we will come back with a
            fair, clear quote built around it.
          </p>
          <ol className="grid sm:grid-cols-3 gap-4">
            {PROMISES.map((p, i) => (
              <li key={p.title} className="rounded-xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-5">
                <div className="font-mono-t text-[11px] text-[var(--t-neon)] mb-3">0{i + 1}</div>
                <h3 className="text-[22px] leading-none text-[var(--t-text)] mb-2">{p.title}</h3>
                <p className="text-[var(--t-muted)] text-[14.5px] leading-relaxed">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <StackaCam
          src="/stacka-call.jpg"
          alt="Stacka, the Stackd robot mascot, on a phone call from a couch"
          label="cam.03 / scoping call"
          caption="Stacka, scoping your project."
          position="62% 52%"
          className="max-w-[300px] w-full justify-self-center lg:justify-self-end"
        />
      </div>
    </section>
  )
}

/* ─── Division sections ────────────────────────────────────────────── */

function JumpBar({ page }: { page: ServicePage }) {
  const links = [
    ...page.divisions.map((d) => ({ id: d.id, label: d.name.replace('Stackd ', '') })),
    { id: 'people', label: page.related.eyebrow },
    { id: 'contact', label: page.form.cta },
  ]
  return (
    <div className="sticky top-16 z-30 bg-[#07080A]/85 backdrop-blur-xl border-y border-[var(--t-line)]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto py-2" aria-label={`${page.label} sections`}>
        {links.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className="shrink-0 font-mono-t text-[11.5px] uppercase tracking-[0.14em] text-[var(--t-muted)] hover:text-[var(--t-neon)] px-3 py-2 rounded-md transition-colors"
          >
            <span className="text-[var(--t-dim)]">#</span>
            {l.label}
          </a>
        ))}
      </nav>
    </div>
  )
}

// Closes out each offer grid so the last row never shows empty cells: it spans whatever is left of the row.
const MD_SPAN = ['', 'md:col-span-1', 'md:col-span-2']
const LG_SPAN = ['', 'lg:col-span-1', 'lg:col-span-2', 'lg:col-span-3']

function FillerCard({ count, kind }: { count: number; kind: IntakeKind }) {
  const total = count + 1
  const md = 1 + ((2 - (total % 2)) % 2)
  const lg = 1 + ((3 - (total % 3)) % 3)
  return (
    <div className={`${MD_SPAN[md]} ${LG_SPAN[lg]} bg-[var(--t-surface)] p-6 sm:p-7 flex flex-col justify-center gap-4`}>
      <p className="font-mono-t text-[11px] uppercase tracking-[0.18em] text-[var(--t-dim)]">Not on the list?</p>
      <p className="text-[var(--t-text)] text-[20px] leading-snug max-w-md font-[family-name:var(--font-anton)]">
        Tell us what you need and we will scope it with you.
      </p>
      <button onClick={() => quote(kind)} className={`${btnGhost} self-start`}>
        Ask about it
      </button>
    </div>
  )
}

function OfferCard({ offer, kind, index, cta }: { offer: ServiceOffer; kind: IntakeKind; index: number; cta: string }) {
  return (
    <motion.article
      id={offer.slug}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.06 }}
      className="group relative bg-[var(--t-bg)] p-6 sm:p-7 flex flex-col overflow-hidden scroll-mt-32"
    >
      <span
        className="absolute top-0 left-0 h-[2px] w-0 group-hover:w-full bg-[var(--t-neon)] shadow-[0_0_12px_var(--t-neon-glow)] transition-all duration-500"
        aria-hidden="true"
      />
      {offer.viaTalent && (
        <div className="mb-4 font-mono-t text-[10.5px] uppercase tracking-[0.14em]">
          <span className="text-[var(--t-neon)] border border-[rgba(var(--accent-rgb),0.25)] rounded px-2 py-1">via Stackd Talent</span>
        </div>
      )}
      <h4 className="text-[24px] leading-[1.05] text-[var(--t-text)] group-hover:text-[var(--t-neon)] transition-colors mb-2 font-[family-name:var(--font-anton)]">
        {offer.name}
      </h4>
      <p className="text-[var(--t-muted)] text-[15px] leading-relaxed mb-5">{offer.pitch}</p>
      <ul className="flex flex-col gap-1.5 mb-6">
        {offer.bullets.map((b) => (
          <li key={b} className="flex gap-2.5 text-[14px] text-[var(--t-muted)] leading-snug">
            <span className="font-mono-t text-[var(--t-neon)] shrink-0" aria-hidden="true">
              +
            </span>
            {b}
          </li>
        ))}
      </ul>
      <button
        onClick={() => quote(kind, offer.name)}
        className="mt-auto self-start font-mono-t text-[12px] font-bold uppercase tracking-[0.1em] text-[var(--t-text)] border border-[var(--t-line-hi)] group-hover:border-[var(--t-neon)] hover:bg-[var(--t-neon)] hover:text-[#07080A] px-4 py-2.5 rounded-md transition-colors"
      >
        {cta}
        <span className="sr-only">: {offer.name}</span>
      </button>
    </motion.article>
  )
}

function DivisionSections({ page }: { page: ServicePage }) {
  return (
    <>
      {page.divisions.map((d, di) => (
        <section key={d.id} id={d.id} className="py-20 md:py-28 border-t border-[var(--t-line)] scroll-mt-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <Eyebrow>
                  0{di + 1} / {d.verb}
                </Eyebrow>
                <h2 className="text-[clamp(36px,5.2vw,64px)] leading-[1] text-[var(--t-text)] mb-4">{d.name}</h2>
                <p className="text-[var(--t-muted)] text-lg">{d.intro}</p>
              </div>
              <button onClick={() => quote(d.intake)} className={btnPrimary}>
                {d.cta}
              </button>
            </div>

            <div className="flex flex-col gap-10">
              {d.groups.map((g) => (
                <div key={g.label}>
                  <h3 className="font-mono-t text-[13px] text-[var(--t-muted)] mb-4">
                    <span className="text-[var(--t-neon)]">##</span> {g.label}
                    <span className="text-[var(--t-dim)]"> ({g.offers.length})</span>
                  </h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--t-line)] border border-[var(--t-line)] rounded-2xl overflow-hidden">
                    {g.offers.map((o, i) => (
                      <OfferCard key={o.slug} offer={o} kind={d.intake} index={i} cta={page.offerCta} />
                    ))}
                    <FillerCard count={g.offers.length} kind={d.intake} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  )
}

/* ─── Related pages and divisions ──────────────────────────────────── */

function Related({ page }: { page: ServicePage }) {
  return (
    <section id="people" className="py-20 md:py-28 border-t border-[var(--t-line)] scroll-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <Eyebrow>
            0{page.divisions.length + 1} / {page.related.eyebrow}
          </Eyebrow>
          <h2 className="text-[clamp(36px,5.2vw,64px)] leading-[1] text-[var(--t-text)] mb-4">{page.related.title}</h2>
          <p className="text-[var(--t-muted)] text-lg">{page.related.intro}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {page.related.cards.map((p) => (
            <article key={p.id} className="rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6 sm:p-7 flex flex-col">
              <p className="font-mono-t text-[11px] uppercase tracking-[0.16em] text-[var(--t-neon)] mb-3">{p.verb}</p>
              <h3 className="text-[28px] leading-none text-[var(--t-text)] mb-3">{p.name}</h3>
              <p className="text-[var(--t-muted)] mb-6">{p.line}</p>
              <ol className="flex flex-col gap-2.5 mb-8">
                {p.steps.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-[14.5px] text-[var(--t-text)]">
                    <span className="font-mono-t text-[11px] text-[var(--t-neon)] w-6 shrink-0">0{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <div className="mt-auto flex flex-wrap gap-3">
                {p.links.map((l) =>
                  l.href ? (
                    <PageLink key={l.label} href={l.href} className={btnGhost}>
                      {l.label}
                    </PageLink>
                  ) : (
                    <button key={l.label} onClick={() => quote(l.intake!)} className={btnGhost}>
                      {l.label}
                    </button>
                  ),
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function ServicesContent({ page: id }: { page: keyof typeof SERVICE_PAGES }) {
  const page = SERVICE_PAGES[id]
  return (
    <>
      <Hero page={page} />
      {page.showPricing && <PricingPromise />}
      <JumpBar page={page} />
      <DivisionSections page={page} />
      <Related page={page} />
    </>
  )
}
