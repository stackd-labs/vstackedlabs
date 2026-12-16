'use client'

import InteractiveForm from './InteractiveForm'
import { PITCH_NIGHT, SCORECARD } from './data'
import { FORMS } from './forms'
import { Card, Expander, formatDate } from './ui'

export default function PitchNight() {
  return (
    <Card
      num="03"
      label="Ideas"
      title={
        <>
          Got a game <span className="neon-text">in your head?</span>
        </>
      }
      intro="No code needed. A good idea can become a gameathon theme or a quick prototype, or you can bring it to a pitch night."
    >
      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-start">
        <div>
          <dl className="rounded-xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-5 mb-7">
            <dt className="font-mono-t text-[12px] text-[var(--t-dim)] mb-1">Next pitch night</dt>
            <dd className="text-[24px] leading-tight text-[var(--t-text)] font-[family-name:var(--font-anton)]">
              {PITCH_NIGHT.at ? formatDate(PITCH_NIGHT.at) : 'Date to be announced'}
            </dd>
            <dd className="mt-1 text-[15px] text-[var(--t-muted)]">{PITCH_NIGHT.where}</dd>
          </dl>
          <h3 className="text-[26px] leading-none text-[var(--t-text)] mb-2">The scorecard</h3>
          <p className="text-[16px] text-[var(--t-muted)] mb-3">At pitch night, every idea is read against the same questions. Open one for a tip.</p>
          {SCORECARD.map((c) => (
            <Expander key={c.name} name="scorecard" summary={c.name}>
              <p className="text-[var(--t-text)] mb-2">{c.question}</p>
              <p>{c.tip}</p>
            </Expander>
          ))}
        </div>
        <div className="rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-6 sm:p-8">
          <h3 className="text-[30px] leading-none text-[var(--t-text)] mb-2">{FORMS.pitch.title}</h3>
          <p className="text-[16px] text-[var(--t-muted)] mb-6">{FORMS.pitch.intro}</p>
          <InteractiveForm topic="pitch" />
        </div>
      </div>
    </Card>
  )
}
