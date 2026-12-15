'use client'

import { useState } from 'react'
import { FLOW } from './data'
import { btnSmall, Card, tabKeys } from './ui'

function stepStyle(i: number, at: number) {
  if (i === at) return 'neon-border bg-[var(--t-raised)]'
  if (i < at) return 'border-[var(--t-dim)] bg-[var(--t-surface)]'
  return 'border-[var(--t-line-hi)] bg-[var(--t-surface)] hover:border-[var(--t-neon)]'
}

export default function HowItWorks() {
  const [at, setAt] = useState(0)
  const step = FLOW[at]
  return (
    <Card
      num="01"
      label="How it works"
      title={
        <>
          From pitch to release in <span className="neon-text">about 12 weeks.</span>
        </>
      }
      intro="Pick a step to see what happens in it."
    >
      <div
        role="tablist"
        aria-label="The 12-week flow"
        onKeyDown={(e) => tabKeys(e, FLOW.length, at, setAt)}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2 mb-5"
      >
        {FLOW.map((s, i) => (
          <button
            key={s.name}
            type="button"
            role="tab"
            id={`flow-tab-${i}`}
            aria-selected={i === at}
            aria-controls="flow-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
            className={`text-left rounded-xl border p-4 transition-colors flex lg:flex-col gap-3 lg:gap-2 items-center lg:items-start ${stepStyle(i, at)}`}
          >
            <span className="font-mono-t text-[12px] text-[var(--t-neon)]">{i + 1}</span>
            <span className="text-[18px] leading-[1.1] text-[var(--t-text)] font-[family-name:var(--font-anton)]">{s.name}</span>
            {s.gate && (
              <span className="ml-auto lg:ml-0 lg:mt-auto font-mono-t text-[10.5px] uppercase tracking-[0.12em] text-[var(--t-cyan)] border border-[#1E3B38] rounded px-2 py-0.5">
                {s.gate}
              </span>
            )}
          </button>
        ))}
      </div>

      <div
        id="flow-panel"
        role="tabpanel"
        aria-labelledby={`flow-tab-${at}`}
        tabIndex={0}
        className="rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6 sm:p-8 grid lg:grid-cols-2 gap-8 lg:min-h-[280px]"
      >
        <div className="flex flex-col items-start">
          <p className="font-mono-t text-[12px] text-[var(--t-muted)] mb-3">
            Step {at + 1} of {FLOW.length}
          </p>
          <h3 className="text-[34px] leading-none text-[var(--t-text)] mb-4">{step.name}</h3>
          <p className="text-[17px] leading-relaxed text-[var(--t-muted)] mb-6">{step.summary}</p>
          <button type="button" onClick={() => setAt((at + 1) % FLOW.length)} className={`${btnSmall} mt-auto`}>
            {at === FLOW.length - 1 ? 'Start again' : `Next: ${FLOW[at + 1].name}`}
          </button>
        </div>
        <div>
          <p className="font-mono-t text-[11px] uppercase tracking-[0.18em] text-[var(--t-dim)] mb-4">What happens</p>
          <ul className="flex flex-col gap-3 mb-6">
            {step.happens.map((h) => (
              <li key={h} className="flex gap-3 text-[16px] text-[var(--t-text)]">
                <span className="text-[var(--t-neon)] font-mono-t" aria-hidden="true">
                  &gt;
                </span>
                {h}
              </li>
            ))}
          </ul>
          <p className="border-t border-[var(--t-line-hi)] pt-4 text-[16px] text-[var(--t-neon)]">{step.result}</p>
        </div>
      </div>
    </Card>
  )
}
