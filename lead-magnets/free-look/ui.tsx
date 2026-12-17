import type { ReactNode } from 'react'
import type { LinkKey } from '@/lib/links'
import { BASE_PATH } from '@/lib/site'

// Shared bits of the free look page. Every outside link goes through the click tracker as a page
// click (?p=free-look): logged with no subscriber, limited to the config's pageLinks.

export function pageHref(key: LinkKey): string {
  return `${BASE_PATH}/r?l=${key}&p=free-look`
}

/** On the private sample page the subscriber is known, so its links are logged against them. */
export function subscriberHref(key: LinkKey, token: string): string {
  return `${BASE_PATH}/r?t=${encodeURIComponent(token)}&l=${key}`
}

export const solid =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow'
export const outline =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] text-[var(--t-neon)] border border-[var(--t-neon)] px-6 py-4 rounded-md hover:shadow-[0_0_24px_rgba(255,216,77,0.35)] transition-shadow'
export const h2 = 'text-[clamp(32px,4.6vw,56px)] leading-[1] text-[var(--t-text)] mb-6'
export const card = 'rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)]'

export function NewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-4">{children}</p>
}

export function Section({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <section id={id} className="relative py-20 md:py-24 border-t border-[var(--t-line)] scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  )
}

/** The ending under every full sample, the same as every real free look. */
export function WantFixed({ href }: { href: string }) {
  return (
    <div className={`${card} mt-8 p-6 sm:p-8 max-w-3xl`}>
      <p className="text-[18px] leading-relaxed text-[var(--t-muted)]">
        <strong className="text-[var(--t-text)]">Want these fixed?</strong> A free look shows the biggest problems. A Stackd Rescue request gets you a
        full audit across all 8 areas, a severity on every finding, and a plan and a quote before anyone touches your code.
      </p>
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${solid} mt-6`}>
        Request a Rescue review
        <NewTab />
      </a>
    </div>
  )
}
