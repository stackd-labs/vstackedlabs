'use client'

import { EVENTS } from './data'
import { btnPrimary, btnSmall, Card, formatDate, openSignup } from './ui'

export default function Events() {
  return (
    <Card num="05" label="Events and gameathons" title="Show up and build." band>
      <ul className="border-t border-[var(--t-line-hi)] mb-10">
        {EVENTS.map((e) => (
          <li
            key={e.id}
            className="grid md:grid-cols-[220px_1fr_auto] gap-x-8 gap-y-3 items-center py-5 border-b border-[var(--t-line-hi)]"
          >
            <p className="font-mono-t text-[13px] text-[var(--t-text)]">
              {e.at ? <time dateTime={e.at}>{formatDate(e.at)}</time> : 'Date to be announced'}
              <span className="block mt-1 text-[var(--t-muted)]">{e.where}</span>
            </p>
            <div>
              <h3 className="text-[26px] leading-none text-[var(--t-text)]">{e.name}</h3>
              <p className="mt-2 text-[16px] text-[var(--t-muted)]">{e.body}</p>
            </div>
            <button type="button" onClick={() => openSignup('event', e.name)} className={`${btnSmall} justify-self-start`}>
              Sign up<span className="sr-only">: {e.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="t-dark rounded-2xl bg-[#07080A] p-7 sm:p-9 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-xl">
          <h3 className="text-[32px] leading-none text-[var(--t-text)] mb-3">Sponsor a gameathon or event.</h3>
          <p className="text-[17px] text-[var(--t-muted)]">
            Help new developers finish and release their games. Bring a theme, a venue, tools or mentors.
          </p>
        </div>
        <button type="button" onClick={() => openSignup('sponsor', 'Events and gameathons')} className={btnPrimary}>
          Sponsor us
        </button>
      </div>
    </Card>
  )
}
