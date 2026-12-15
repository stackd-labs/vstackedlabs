'use client'

import { useEffect, useRef, useState } from 'react'
import InteractiveForm from './InteractiveForm'
import { FORMS, isTopic, type Topic } from './forms'

/** The one pop-up window behind every wishlist, "I can help", event and sponsor button. */
export default function SignupDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<{ topic: Topic; context: string } | null>(null)

  useEffect(() => {
    const onOpen = (e: Event) => {
      const { topic, context } = (e as CustomEvent).detail ?? {}
      if (isTopic(topic)) setOpen({ topic, context: String(context ?? '') })
    }
    window.addEventListener('interactive:signup', onOpen)
    return () => window.removeEventListener('interactive:signup', onOpen)
  }, [])

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="signup-title"
      onClose={() => setOpen(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close()
      }}
      className="t-dark m-auto w-[min(560px,calc(100vw-24px))] max-h-[calc(100svh-24px)] overflow-y-auto rounded-2xl border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-0 backdrop:bg-black/75"
    >
      {open && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              {open.context && (
                <p className="font-mono-t text-[11px] uppercase tracking-[0.16em] text-[var(--t-neon)] mb-2">{open.context}</p>
              )}
              <h2 id="signup-title" className="text-[30px] leading-none text-[var(--t-text)]">
                {FORMS[open.topic].title}
              </h2>
              <p className="mt-3 text-[15px] text-[var(--t-muted)]">{FORMS[open.topic].intro}</p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="shrink-0 font-mono-t text-xs uppercase tracking-[0.12em] text-[var(--t-text)] border border-[var(--t-line-hi)] hover:border-[var(--t-neon)] rounded-md px-3 py-2"
            >
              Close
            </button>
          </div>
          <InteractiveForm topic={open.topic} context={open.context} />
        </div>
      )}
    </dialog>
  )
}
