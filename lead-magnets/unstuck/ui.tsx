import { Fragment, type ReactNode } from 'react'
import type { LinkKey } from '@/lib/links'
import { BASE_PATH } from '@/lib/site'
import CopyButton from './CopyButton'
import { promptNo, type KitPrompt } from './kit'

// Shared bits of the Unstuck Kit pages. The section, eyebrow and button styles are the free look's,
// so the two pages match.
export { card, Eyebrow, h2, NewTab, outline, Section, solid, subscriberHref } from '../free-look/ui'

/** A button on the public page: through the click tracker as a page click (?p=unstuck). */
export function pageHref(key: LinkKey): string {
  return `${BASE_PATH}/r?l=${key}&p=unstuck`
}

// Inline markup used in kit.ts: **bold** and `code`.
const INLINE = /\*\*(.+?)\*\*|`(.+?)`/g

export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(last, m.index))
    if (m[1] !== undefined) out.push(<strong key={m.index} className="text-[var(--t-text)]">{m[1]}</strong>)
    else
      out.push(
        <code key={m.index} className="font-mono-t text-[0.9em] text-[var(--t-text)] bg-[var(--t-raised)] border border-[var(--t-line-hi)] rounded px-1.5 py-0.5 break-words">
          {m[2]}
        </code>,
      )
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return (
    <>
      {out.map((n, i) => (
        <Fragment key={i}>{n}</Fragment>
      ))}
    </>
  )
}

/** Copy-ready text in a box with its copy button. The text is shown exactly as it is copied. */
export function CopyBox({ text, what, label }: { text: string; what: string; label?: string }) {
  return (
    <div className="kit-copybox rounded-xl border border-[var(--t-line-hi)] bg-[#0A0C10] overflow-hidden">
      <div className="kit-noprint flex items-center justify-between gap-3 border-b border-[var(--t-line)] px-4 py-2">
        <p className="font-mono-t text-[11px] uppercase tracking-[0.16em] text-[var(--t-muted)]">{label ?? 'Copy and paste'}</p>
        <CopyButton text={text} what={what} />
      </div>
      <pre className="px-4 py-4 font-mono-t text-[14px] leading-relaxed text-[var(--t-text)] whitespace-pre-wrap break-words">{text}</pre>
    </div>
  )
}

/** One prompt: number and name, when to use it, and the prompt in a copy box. */
export function PromptCard({ p, Heading = 'h3' }: { p: KitPrompt; Heading?: 'h3' | 'h4' }) {
  const no = promptNo(p.n)
  return (
    <div className="kit-prompt">
      <Heading className="text-[24px] leading-tight text-[var(--t-text)] mb-2">
        <span className="font-mono-t text-[15px] text-[var(--t-neon)] mr-2">{no} /</span>
        {p.name}
      </Heading>
      <p className="text-[15px] leading-relaxed text-[var(--t-muted)] mb-3">
        <strong className="text-[var(--t-text)]">When to use it:</strong> {p.when}
      </p>
      <CopyBox text={p.text} what={`prompt ${no}`} />
    </div>
  )
}
