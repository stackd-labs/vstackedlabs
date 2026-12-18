'use client'

import { useEffect, useRef, useState } from 'react'

// Copies `text` exactly as written in kit.ts (never read back from the page, so no line numbers or
// extra spaces), shows "Copied" for a moment and tells screen readers. A real <button>, so Enter and
// Space work. Falls back to a hidden textarea where the clipboard API isn't allowed.

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    area.remove()
    return ok
  }
}

export default function CopyButton({ text, what, className = '' }: { text: string; what: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    const ok = await writeClipboard(text)
    setState(ok ? 'copied' : 'failed')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2000)
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-copy-button
        className={`kit-noprint shrink-0 font-mono-t text-[12px] font-bold uppercase tracking-[0.12em] rounded-md border px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-neon)] ${
          state === 'copied'
            ? 'border-[var(--t-cyan)] text-[var(--t-cyan)]'
            : 'border-[var(--t-neon)] text-[var(--t-neon)] hover:bg-[var(--t-neon)] hover:text-[#07080A]'
        } ${className}`}
      >
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select and copy' : 'Copy'}
        <span className="sr-only"> {what}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'copied' ? `${what} copied` : state === 'failed' ? `Couldn't copy ${what}. Select the text and copy it instead.` : ''}
      </span>
    </>
  )
}
