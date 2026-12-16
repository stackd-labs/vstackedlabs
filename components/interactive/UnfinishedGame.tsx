'use client'

import InteractiveForm from './InteractiveForm'
import { GOOD_FIT } from './data'
import { FORMS } from './forms'
import { Card } from './ui'

export default function UnfinishedGame() {
  return (
    <Card
      num="01"
      label="Your unfinished game"
      title={
        <>
          That game you stopped working on? <span className="neon-text">Bring it here.</span>
        </>
      }
      intro="Starting is fun. Finishing is hard, especially alone. Show us what you have, and let us see if we can finish it together."
    >
      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-start">
        <div>
          <h3 className="text-[26px] leading-none text-[var(--t-text)] mb-5">A good fit looks like this</h3>
          <ul className="border-t border-[var(--t-line-hi)] mb-7">
            {GOOD_FIT.map((g) => (
              <li key={g.name} className="py-4 border-b border-[var(--t-line-hi)]">
                <p className="text-[18px] text-[var(--t-text)]">{g.name}</p>
                <p className="mt-1 text-[16px] leading-relaxed text-[var(--t-muted)]">{g.body}</p>
              </li>
            ))}
          </ul>
          <p className="text-[16px] leading-relaxed text-[var(--t-muted)]">
            We are starting small, with one game at a time, so each one gets real attention. We read everything and reply by email.
          </p>
          <p className="mt-4 text-[16px] text-[var(--t-muted)]">
            Nothing to play yet?{' '}
            <a href="#ideas" className="text-[var(--t-neon)] underline underline-offset-4">
              Send us your idea instead.
            </a>
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--t-neon)] bg-[var(--t-surface)] p-6 sm:p-8">
          <h3 className="text-[30px] leading-none text-[var(--t-text)] mb-2">{FORMS.unfinished.title}</h3>
          <p className="text-[16px] text-[var(--t-muted)] mb-6">{FORMS.unfinished.intro}</p>
          <InteractiveForm topic="unfinished" />
        </div>
      </div>
    </Card>
  )
}
