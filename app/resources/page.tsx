import type { Metadata } from 'next'
import Link from 'next/link'
import { LEAD_MAGNETS } from '@/lib/lead-magnets/registry'

const TITLE = 'Free resources'
const DESCRIPTION = 'Free checklists and tools for people building apps with AI.'
const URL = 'https://www.stackdstudiosai.com/resources'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: `${TITLE} | Stackd Studios AI`,
    description: DESCRIPTION,
    url: URL,
    images: [{ url: 'https://www.stackdstudiosai.com/og-image.png', width: 1200, height: 630, alt: 'Stackd Studios AI' }],
  },
}

/** /resources: every lead magnet in the registry, newest additions appended by the registry order. */
export default function ResourcesIndex() {
  return (
    <section className="relative overflow-hidden tech-noise">
      <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 md:pt-32">
        <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-muted)] mb-7 flex items-center gap-3">
          <span className="inline-block w-8 h-px bg-[var(--t-neon)]" aria-hidden="true" />
          <span className="normal-case tracking-[0.08em] text-[var(--t-neon)]">$ ls resources</span>
        </p>
        <h1 className="text-[clamp(48px,7.4vw,96px)] leading-[0.92] uppercase text-[var(--t-text)] mb-6">
          Free <span className="neon-text">resources.</span>
        </h1>
        <p className="text-[var(--t-muted)] text-lg md:text-xl leading-relaxed max-w-2xl mb-12">{DESCRIPTION}</p>

        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LEAD_MAGNETS.map((m, i) => (
            <li key={m.slug} className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6 flex flex-col">
              <p className="font-mono-t text-[12px] text-[var(--t-neon)] mb-3">{String(i + 1).padStart(2, '0')} / Free</p>
              <h2 className="text-[28px] leading-tight text-[var(--t-text)] mb-3">{m.title}</h2>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)] mb-6 flex-1">{m.oneLine}</p>
              <Link
                href={m.path}
                className="self-start font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-5 py-3 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow"
              >
                {m.cta}
                <span className="sr-only">: {m.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
