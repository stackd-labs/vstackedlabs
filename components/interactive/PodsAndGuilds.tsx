'use client'

import { useState } from 'react'
import { ROLE_TABS } from './data'
import { btnSmall, Card, openSignup, tabKeys } from './ui'

export default function PodsAndGuilds() {
  const [at, setAt] = useState(0)
  const tab = ROLE_TABS[at]
  return (
    <Card
      num="06"
      label="Pods and guilds"
      title={
        <>
          Find your <span className="neon-text">people.</span>
        </>
      }
      intro="You do not need a game to join. Tell us what you like to make, and we will reach out when a pod needs you."
    >
      <div
        role="tablist"
        aria-label="Pod roles and guilds"
        onKeyDown={(e) => tabKeys(e, ROLE_TABS.length, at, setAt)}
        className="inline-flex gap-1 p-1 mb-6 rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)]"
      >
        {ROLE_TABS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`roles-tab-${t.id}`}
            aria-selected={i === at}
            aria-controls="roles-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
            className={`font-mono-t text-[13px] font-bold px-5 py-2.5 rounded-md transition-colors ${
              i === at ? 'bg-[var(--t-neon)] text-[#07080A]' : 'text-[var(--t-muted)] hover:text-[var(--t-neon)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="roles-panel" role="tabpanel" aria-labelledby={`roles-tab-${tab.id}`} className="lg:min-h-[340px]">
        <p className="text-lg text-[var(--t-text)] mb-6">{tab.intro}</p>
        <ul className={`grid sm:grid-cols-2 gap-4 ${tab.roles.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
          {tab.roles.map((r) => (
            <li key={r.name} className="flex flex-col items-start rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-5">
              <h3 className="text-[26px] leading-none text-[var(--t-text)] mb-3">{r.name}</h3>
              <p className="text-[15px] leading-relaxed text-[var(--t-muted)] mb-3">{r.body}</p>
              <p className="text-[14px] leading-relaxed text-[var(--t-dim)] mb-5">{r.goodFit}</p>
              <button type="button" onClick={() => openSignup('help', `${tab.label}: ${r.name}`)} className={`${btnSmall} mt-auto`}>
                I can help<span className="sr-only"> with {r.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
