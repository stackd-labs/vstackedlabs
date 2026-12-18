import type { Metadata } from 'next'
import { getDeps } from '@/lib/lead-magnets/deps'
import { kitAccess } from '@/lib/lead-magnets/service'
import { STARTER_KIT, type LinkKey } from '@/lib/links'
import { starterKit } from '@/lead-magnets/starter-kit/config'
import KitDoc from '@/lead-magnets/starter-kit/KitDoc'
import { Eyebrow, solid, subscriberHref } from '@/lead-magnets/starter-kit/ui'

// /resources/work/kit?t=<token>: the private kit page email 1 links to. The token is the subscriber's
// own random token (never guessable), and only a Starter Kit subscriber's token opens it. The kit is
// the same for everyone, so even a valid token shows nobody's data; a wrong one gets a friendly
// message and a way back.

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: 'Your starter kit | Stackd Studios AI' },
  robots: { index: false, follow: false },
}

export default async function StarterKitPrivatePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).t
  const token = typeof raw === 'string' ? raw.trim() : null
  const deps = getDeps()
  const ok = deps ? await kitAccess(deps, token, starterKit.slug) : false

  if (!ok || !token) {
    return (
      <section className="relative min-h-[70vh] flex items-center tech-noise">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <Eyebrow>• First Paid Task Starter Kit</Eyebrow>
          <h1 className="text-[clamp(40px,6vw,72px)] leading-[0.95] uppercase text-[var(--t-text)] mb-6">This link has expired or isn&apos;t valid.</h1>
          <p className="text-[var(--t-muted)] text-lg leading-relaxed mb-10 max-w-xl">
            You can still get the full kit on the starter kit page. It only takes your email.
          </p>
          <a href={STARTER_KIT.url} className={solid}>
            Go to the starter kit page
          </a>
        </div>
      </section>
    )
  }

  const hrefFor = (key: LinkKey) => subscriberHref(key, token)
  return (
    <section className="relative tech-noise">
      <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 md:pt-32">
        <KitDoc
          hrefFor={hrefFor}
          level={2}
          title={
            <>
              <Eyebrow>• Your kit</Eyebrow>
              <h1 className="text-[clamp(40px,6vw,72px)] leading-[0.95] uppercase text-[var(--t-text)] mb-4">First Paid Task Starter Kit.</h1>
              <p className="kit-noprint text-[var(--t-muted)] text-lg leading-relaxed mb-12">
                Bookmark this page, or use your browser&apos;s Print and &ldquo;Save as PDF&rdquo; for a copy you can keep.
              </p>
            </>
          }
        />
      </div>
    </section>
  )
}
