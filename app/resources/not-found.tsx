import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-28">
      <p className="font-mono-t text-[12px] tracking-[0.08em] text-[var(--t-neon)] mb-6">$ 404 --not-found</p>
      <h1 className="text-[clamp(44px,7vw,84px)] leading-[0.95] uppercase text-[var(--t-text)] mb-6">Nothing here.</h1>
      <p className="text-[var(--t-muted)] text-lg mb-10">That page isn&apos;t one of our resources.</p>
      <Link href="/resources" className="font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md">
        See all free resources
      </Link>
    </section>
  )
}
