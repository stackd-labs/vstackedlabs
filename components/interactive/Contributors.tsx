'use client'

import { useState } from 'react'
import Image from 'next/image'
import { CONTRIBUTORS, type Contributor } from './data'
import { btnSmall, Card, openSignup } from './ui'

function Profile({ c, open, onToggle }: { c: Contributor; open: boolean; onToggle: () => void }) {
  const name = c.name ?? 'Open spot'
  return (
    <li className={`rounded-2xl border bg-[var(--t-surface)] transition-colors ${open ? 'border-[var(--t-neon)]' : 'border-[var(--t-line-hi)]'}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`profile-${c.id}`}
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-5 text-left rounded-2xl"
      >
        <span className="relative w-14 h-14 shrink-0 rounded-full overflow-hidden border border-[var(--t-line-hi)] bg-[var(--t-raised)] flex items-center justify-center">
          {c.photo ? (
            <Image src={c.photo} alt="" fill sizes="56px" className="object-cover" />
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.6" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1-5 4-7 8-7s7 2 8 7" />
            </svg>
          )}
        </span>
        <span className="flex-1">
          <span className="block text-[22px] leading-tight text-[var(--t-text)] font-[family-name:var(--font-anton)]">{name}</span>
          <span className="block text-[15px] text-[var(--t-muted)]">{c.role}</span>
        </span>
        <span className={`font-mono-t text-xl text-[var(--t-neon)] transition-transform ${open ? 'rotate-45' : ''}`} aria-hidden="true">
          +
        </span>
      </button>
      <div id={`profile-${c.id}`} hidden={!open} className="px-5 pb-5">
        <p className="text-[15px] leading-relaxed text-[var(--t-muted)] mb-4">{c.bio}</p>
        {c.name ? (
          <ul className="flex flex-wrap gap-2">
            {c.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={btnSmall}>
                  {l.label}
                  <span className="sr-only"> for {name} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <button type="button" onClick={() => openSignup('help', `Contributor: ${c.role}`)} className={btnSmall}>
            Take this spot<span className="sr-only">: {c.role}</span>
          </button>
        )}
      </div>
    </li>
  )
}

export default function Contributors() {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Card
      num="07"
      label="Contributors"
      title={
        <>
          Made by <span className="neon-text">real people.</span>
        </>
      }
      intro="Open a profile to see who they are and what they have made."
    >
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
        {CONTRIBUTORS.map((c) => (
          <Profile key={c.id} c={c} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} />
        ))}
      </ul>
    </Card>
  )
}
