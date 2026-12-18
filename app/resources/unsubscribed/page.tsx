import type { Metadata } from 'next'
import { DISCORD_URL } from '@/lib/links'
import { mainSiteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: "You're unsubscribed",
  robots: { index: false, follow: false },
}

const COPY = {
  done: {
    eyebrow: '$ unsubscribe --done',
    title: "You're unsubscribed.",
    body: "We won't send you any more emails from this series. Your checklist link still works if you need it again.",
  },
  invalid: {
    eyebrow: '$ unsubscribe --error',
    title: "That link didn't work.",
    body: "We couldn't find that unsubscribe link. It may have been copied only in part. Reply to any of our emails with \"unsubscribe\" and we'll take you off the list.",
  },
  error: {
    eyebrow: '$ unsubscribe --retry',
    title: 'Something went wrong.',
    body: "We couldn't unsubscribe you just now. Please try the link again in a few minutes, or reply to any of our emails with \"unsubscribe\".",
  },
} as const

export default async function UnsubscribedPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const c = status === 'invalid' ? COPY.invalid : status === 'error' ? COPY.error : COPY.done
  return (
    <section className="relative overflow-hidden tech-noise">
      <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-28">
        <p className="font-mono-t text-[12px] tracking-[0.08em] text-[var(--t-neon)] mb-6">{c.eyebrow}</p>
        <h1 className="text-[clamp(44px,7vw,84px)] leading-[0.95] uppercase text-[var(--t-text)] mb-6">{c.title}</h1>
        <p className="text-[var(--t-muted)] text-lg leading-relaxed mb-10">{c.body}</p>
        <div className="flex flex-wrap gap-4">
          <a
            href={mainSiteUrl('/')}
            className="font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow"
          >
            Back to Stackd
          </a>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-t text-sm font-bold uppercase tracking-[0.1em] text-[var(--t-neon)] border border-[var(--t-neon)] px-6 py-4 rounded-md hover:shadow-[0_0_24px_rgba(255,216,77,0.35)] transition-shadow"
          >
            Join the Stackd Discord
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  )
}
