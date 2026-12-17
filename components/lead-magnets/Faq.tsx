'use client'

import { useState, type ReactNode } from 'react'

// The accessible FAQ accordion every lead magnet page uses (pattern from the main site's Careers
// list): one question open at a time, aria-expanded / aria-controls, a labelled region, keyboard
// friendly because each question is a real <button>.

export interface FaqItem {
  q: string
  a: ReactNode
}

export default function Faq({ items, idPrefix = 'faq', className = 'rounded-lg' }: { items: readonly FaqItem[]; idPrefix?: string; className?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <ul className={`${className} border border-[var(--t-line-hi)] divide-y divide-[var(--t-line-hi)] overflow-hidden max-w-4xl`}>
      {items.map((f, i) => {
        const isOpen = open === i
        return (
          <li key={f.q} className={isOpen ? 'bg-[var(--t-surface)]' : 'bg-[var(--t-bg)]'}>
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`${idPrefix}-${i}`}
                id={`${idPrefix}-${i}-q`}
                className="group w-full text-left px-5 sm:px-7 py-5 flex items-center justify-between gap-5 hover:bg-[var(--t-surface)] transition-colors"
              >
                <span
                  className={`text-[19px] sm:text-[21px] leading-snug font-[family-name:var(--font-instrument-sans)] font-semibold transition-colors ${
                    isOpen ? 'text-[var(--t-neon)]' : 'text-[var(--t-text)] group-hover:text-[var(--t-neon)]'
                  }`}
                >
                  {f.q}
                </span>
                <span className={`font-mono-t text-[var(--t-neon)] text-xl shrink-0 transition-transform ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true">
                  +
                </span>
              </button>
            </h3>
            <div id={`${idPrefix}-${i}`} role="region" aria-labelledby={`${idPrefix}-${i}-q`} hidden={!isOpen} className="px-5 sm:px-7 pb-6 -mt-1">
              <p className="text-[16px] leading-relaxed text-[var(--t-muted)] max-w-3xl">{f.a}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
