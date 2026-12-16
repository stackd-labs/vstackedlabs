'use client'

import { DISCORD_URL } from '@/components/tech/data'
import InteractiveForm from './InteractiveForm'
import { FORMS } from './forms'
import { btnPrimary, Card } from './ui'

export default function JoinCommunity() {
  return (
    <Card
      num="07"
      label="Community"
      title={
        <>
          Pull up <span className="neon-text">a chair.</span>
        </>
      }
      intro="Meet the people making the games, or just come to play them."
    >
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--t-neon)] bg-[var(--t-surface)] p-7 sm:p-9 flex flex-col items-start">
          <h3 className="text-[34px] leading-none text-[var(--t-text)] mb-4">Join the Discord</h3>
          <p className="text-[17px] leading-relaxed text-[var(--t-muted)] mb-8">
            It is where ideas get feedback, playtests happen and pods will form. Say hello, ask a question, or look around first.
          </p>
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-auto`}>
            Open the invite<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="mt-3 text-[14px] text-[var(--t-dim)]">Free to join.</p>
        </div>
        <div className="rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-7 sm:p-9">
          <h3 className="text-[34px] leading-none text-[var(--t-text)] mb-4">{FORMS.updates.title}</h3>
          <p className="text-[17px] leading-relaxed text-[var(--t-muted)] mb-6">{FORMS.updates.intro}</p>
          <InteractiveForm topic="updates" context="Community section" />
        </div>
      </div>
    </Card>
  )
}
