import type { Metadata } from 'next'
import { getDeps } from '@/lib/lead-magnets/deps'
import { sampleAccess } from '@/lib/lead-magnets/service'
import { FREE_LOOK } from '@/lib/links'
import SampleDoc from '@/lead-magnets/free-look/SampleDoc'
import { EXAMPLE_LABEL } from '@/lead-magnets/free-look/sample'
import { Eyebrow, solid, subscriberHref, WantFixed } from '@/lead-magnets/free-look/ui'

// /resources/founding/sample?t=<token>: the private sample page email 1 links to. The token is
// the subscriber's own random token (never guessable). The sample is fictional, so even a valid
// token shows nobody's data; a wrong one gets a friendly message and a way back.

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: 'Your free look sample | Stackd Studios AI' },
  robots: { index: false, follow: false },
}

export default async function SamplePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).t
  const token = typeof raw === 'string' ? raw.trim() : null
  const deps = getDeps()
  const ok = deps ? await sampleAccess(deps, token) : false

  if (!ok || !token) {
    return (
      <section className="relative min-h-[70vh] flex items-center tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <Eyebrow>• Free look sample</Eyebrow>
          <h1 className="text-[clamp(40px,6vw,72px)] leading-[0.95] uppercase text-[var(--t-text)] mb-6">This link has expired or isn&apos;t valid.</h1>
          <p className="text-[var(--t-muted)] text-lg leading-relaxed mb-10 max-w-xl">
            You can still see the full sample on the free look page. It only takes your email.
          </p>
          <a href={FREE_LOOK.url} className={solid}>
            Go to the free look page
          </a>
        </div>
      </section>
    )
  }

  return (
    <section className="relative tech-noise">
      <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 md:pt-32">
        <Eyebrow>• The sample</Eyebrow>
        <h1 className="text-[clamp(40px,6vw,72px)] leading-[0.95] uppercase text-[var(--t-text)] mb-4">An example free look at a made-up app.</h1>
        <p className="font-mono-t text-[13px] leading-relaxed text-[var(--t-neon)] mb-10">{EXAMPLE_LABEL}</p>
        <SampleDoc mode="full" />
        <WantFixed href={subscriberHref('rescue_form', token)} />
        <p className="mt-10">
          <a href={FREE_LOOK.url} className="font-mono-t text-[13px] text-[var(--t-muted)] underline underline-offset-4 hover:text-[var(--t-neon)]">
            How to claim your own free look
          </a>
        </p>
      </div>
    </section>
  )
}
