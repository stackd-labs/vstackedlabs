'use client'

import { useState } from 'react'
import { CLIPS, EPISODES, YOUTUBE_CHANNEL_URL } from './data'
import { btnPrimary, Card, openSignup } from './ui'

/**
 * A video that only loads the YouTube player after someone presses play, so the page stays light.
 * With no youtubeId it shows a "not out yet" frame.
 */
function Video({ title, youtubeId, tall = false }: { title: string; youtubeId: string | null; tall?: boolean }) {
  const [playing, setPlaying] = useState(false)
  const frame = `relative w-full overflow-hidden rounded-xl border border-[var(--t-line-hi)] bg-[#0A0C10] ${
    tall ? 'aspect-[9/14]' : 'aspect-video'
  }`
  if (!youtubeId) {
    return (
      <div className={`${frame} tech-grid-fine flex flex-col items-center justify-center gap-3 text-center px-2`}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.6" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="3" />
          <path d="m10 9 5 3-5 3z" />
        </svg>
        <span className="font-mono-t text-[12px] text-[var(--t-muted)]">Not out yet</span>
      </div>
    )
  }
  if (playing) {
    return (
      <div className={frame}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    )
  }
  return (
    <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${title}`} className={`${frame} group block`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- YouTube already serves this at the right size */}
      <img
        src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <span
        className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[var(--t-neon)] text-[#07080A] flex items-center justify-center group-hover:scale-110 transition-transform"
        aria-hidden="true"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </button>
  )
}

export default function Devlog() {
  return (
    <Card
      num="06"
      label="Devlog"
      title={
        <>
          Watch the games <span className="neon-text">get made.</span>
        </>
      }
      intro="The good days, the bugs and everything in between."
      aside={
        YOUTUBE_CHANNEL_URL ? (
          <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
            Subscribe on YouTube<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <button type="button" onClick={() => openSignup('updates', 'Devlog')} className={btnPrimary}>
            Tell me when it starts
          </button>
        )
      }
    >
      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-8 items-start">
        <ul className="grid sm:grid-cols-2 gap-5">
          {EPISODES.map((e) => (
            <li key={e.id}>
              <Video title={e.title} youtubeId={e.youtubeId} />
              <h3 className="mt-4 text-[24px] leading-none text-[var(--t-text)]">{e.title}</h3>
              <p className="mt-2 text-[15px] text-[var(--t-muted)]">{e.body}</p>
            </li>
          ))}
        </ul>
        <div>
          <h3 className="sr-only">Short clips</h3>
          <ul className="grid grid-cols-3 gap-3">
            {CLIPS.map((c) => (
              <li key={c.id}>
                <Video title={c.title} youtubeId={c.youtubeId} tall />
                <p className="mt-2 text-[14px] text-[var(--t-muted)]">{c.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  )
}
