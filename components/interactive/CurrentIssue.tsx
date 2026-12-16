'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { GAMES, ISSUE, type IssueGame } from './data'
import { btnSmall, Card, formatDate, openSignup } from './ui'

function Countdown() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!ISSUE.releaseAt) return
    const tick = () => setNow(Date.now())
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const left =
    ISSUE.releaseAt && now !== null ? Math.max(0, Math.floor((Date.parse(ISSUE.releaseAt) - now) / 1000)) : null
  const parts: [string, number | null][] = [
    ['days', left === null ? null : Math.floor(left / 86400)],
    ['hours', left === null ? null : Math.floor(left / 3600) % 24],
    ['min', left === null ? null : Math.floor(left / 60) % 60],
    ['sec', left === null ? null : left % 60],
  ]
  let caption = `${ISSUE.name}: date to be announced`
  if (ISSUE.releaseAt) caption = left === 0 ? 'Out now' : `Releases ${formatDate(ISSUE.releaseAt)}`

  return (
    <div>
      <div className="flex gap-2" aria-hidden="true">
        {parts.map(([unit, n]) => (
          <div key={unit} className="w-[68px] rounded-lg border border-[var(--t-line-hi)] bg-[#0A0C10] py-2.5 text-center">
            <div className="text-[28px] leading-none text-[var(--t-neon)] tabular-nums font-[family-name:var(--font-anton)]">
              {n === null ? '--' : String(n).padStart(2, '0')}
            </div>
            <div className="mt-1 font-mono-t text-[10.5px] text-[var(--t-muted)]">{unit}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 font-mono-t text-[12px] text-[var(--t-text)]">{caption}</p>
    </div>
  )
}

const SCENES = [
  // hills and a flag
  'M0 13h4v-2h4v-2h4v2h5v-3h4v-2h3v9H0z M19 2h1v5h-1z M20 2h3v2h-3z',
  // platforms
  'M0 13h6v2H0z M7 10h5v1H7z M13 7h5v1h-5z M19 4h5v1h-5z M8 8h2v2H8z',
  // skyline
  'M0 15V8h4v7z M5 15V5h4v10z M10 15V9h3v6z M14 15V3h4v12z M19 15V7h5v8z',
]

/** Drawn pixel cover for a game with no art yet. */
function CoverArt({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 24 15" className="w-full h-full" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="24" height="15" fill="#12151B" />
      <path d="M3 4h1v1H3z M11 5h1v1h-1z M16 5h1v1h-1z M6 6h1v1H6z" fill="#ECEAE4" opacity="0.5" />
      <path d={SCENES[index % SCENES.length]} fill="var(--accent)" opacity="0.85" />
    </svg>
  )
}

function GameCard({ game, index }: { game: IssueGame; index: number }) {
  const name = game.title ?? `Game ${index + 1}`
  return (
    <li className="flex flex-col rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] overflow-hidden hover:border-[var(--t-neon)] transition-colors">
      <div className="relative aspect-[2/1] overflow-hidden">
        {game.art ? (
          <Image src={game.art} alt={game.artAlt ?? `Art from ${name}`} fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
        ) : (
          <>
            <CoverArt index={index} />
            <span className="absolute top-3 left-3 font-mono-t text-[10.5px] bg-[#07080A] text-[var(--t-muted)] rounded px-2 py-1">
              Art to come
            </span>
          </>
        )}
      </div>
      <div className="p-5 flex flex-col items-start flex-1">
        <p className="font-mono-t text-[11.5px] text-[var(--t-cyan)] mb-2">{game.status}</p>
        <h3 className="text-[26px] leading-none text-[var(--t-text)] mb-3">{name}</h3>
        <p className="text-[15px] leading-relaxed text-[var(--t-muted)] mb-5">{game.description}</p>
        {game.join ? (
          <button type="button" onClick={() => openSignup('event', 'Community gameathon')} className={`${btnSmall} mt-auto`}>
            Join a gameathon
          </button>
        ) : game.storeUrl ? (
          <a href={game.storeUrl} target="_blank" rel="noopener noreferrer" className={`${btnSmall} mt-auto`}>
            Wishlist<span className="sr-only"> {name} (opens in a new tab)</span>
          </a>
        ) : (
          <button type="button" onClick={() => openSignup('wishlist', name)} className={`${btnSmall} mt-auto`}>
            Wishlist<span className="sr-only"> {name}</span>
          </button>
        )}
      </div>
    </li>
  )
}

export default function CurrentIssue() {
  return (
    <Card
      num="04"
      label="Coming first"
      title={`Our first game, then ${ISSUE.name}.`}
      intro="We finish one of our own games in the open. Then the best small games from our gameathons come out together in a free collection."
      aside={<Countdown />}
    >
      <ul className="grid md:grid-cols-3 gap-5">
        {GAMES.map((g, i) => (
          <GameCard key={g.id} game={g} index={i} />
        ))}
      </ul>
    </Card>
  )
}
