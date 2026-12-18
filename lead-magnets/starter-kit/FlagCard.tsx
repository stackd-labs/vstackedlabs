import type { RedFlag } from './kit'
import { card } from './ui'

// Its own file (no print.css import) so the landing page, a server component, can use it without
// pulling the kit's print stylesheet into the page twice.

/** One red flag: number, title and why. Also used for the landing page preview and hero card. */
export default function FlagCard({ f, Heading = 'h4', compact = false }: { f: RedFlag; Heading?: 'h3' | 'h4' | 'p'; compact?: boolean }) {
  return (
    <div className={`${card} kit-card ${compact ? 'p-4' : 'p-5 sm:p-6'} flex gap-4`}>
      <span className="font-mono-t text-[15px] font-bold text-[var(--t-neon)] shrink-0 w-8" aria-hidden="true">
        {String(f.n).padStart(2, '0')}
      </span>
      <div>
        <Heading className={`${compact ? 'text-[19px]' : 'text-[22px]'} leading-tight text-[var(--t-text)] mb-1.5`}>
          <span className="sr-only">{String(f.n).padStart(2, '0')}. </span>
          {f.title}
        </Heading>
        <p className={`${compact ? 'text-[14px]' : 'text-[15px]'} leading-relaxed text-[var(--t-muted)]`}>{f.why}</p>
      </div>
    </div>
  )
}
