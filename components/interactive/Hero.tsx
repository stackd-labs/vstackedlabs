'use client'

import Image from 'next/image'
import { AI_POLICY, FLOW, PITCH_LINE } from './data'
import { btnGhost, btnPrimary, openSignup } from './ui'

export default function Hero() {
  return (
    <section
      aria-labelledby="interactive-title"
      className="relative lg:min-h-[calc(100svh-140px)] flex items-center overflow-hidden tech-noise py-14"
    >
      <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(closest-side, rgba(var(--accent-rgb),0.14), transparent)' }}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
        <div>
          <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-muted)] mb-6 flex items-center gap-3">
            <span className="inline-block w-8 h-px bg-[var(--t-neon)]" aria-hidden="true" />
            A game publishing collective / Stackd Labs
          </p>
          <h1 id="interactive-title" className="text-[clamp(52px,8vw,112px)] leading-[0.92] text-[var(--t-text)] mb-7">
            Stackd <span className="neon-text">Interactive.</span>
          </h1>
          <p className="text-[var(--t-text)] text-xl md:text-2xl leading-snug max-w-xl mb-9">{PITCH_LINE}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#join" className={btnPrimary}>
              Join the community
            </a>
            <a href="#pitch-night" className={btnGhost}>
              Pitch a game
            </a>
            <button type="button" onClick={() => openSignup('updates')} className={btnGhost}>
              Get updates
            </button>
          </div>
          <p className="mt-8 max-w-xl text-[14px] leading-relaxed text-[var(--t-muted)]">{AI_POLICY}</p>
        </div>

        <div className="flex items-end gap-4 justify-center lg:justify-end">
          <div className="relative w-[110px] sm:w-[170px] shrink-0 t-float">
            <Image
              src="/stacka-peace.png"
              alt="Stacka, the Stackd robot mascot, giving a peace sign"
              width={791}
              height={1200}
              priority
              sizes="170px"
              className="w-full h-auto drop-shadow-[0_20px_40px_rgba(var(--accent-rgb),0.18)]"
            />
          </div>
          <div className="min-w-0 flex-1 max-w-[300px] rounded-xl border border-[var(--t-line-hi)] bg-[#0A0C10] overflow-hidden">
            <p className="font-mono-t text-[11px] tracking-[0.12em] text-[var(--t-dim)] px-4 py-2.5 border-b border-[var(--t-line)] bg-[var(--t-surface)]">
              issue --steps
            </p>
            <ol className="font-mono-t text-[12.5px] leading-[2] px-4 py-3 text-[var(--t-text)]">
              {FLOW.map((s, i) => (
                <li key={s.name}>
                  <span className="text-[var(--t-neon)]">{i + 1}</span> {s.name}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
