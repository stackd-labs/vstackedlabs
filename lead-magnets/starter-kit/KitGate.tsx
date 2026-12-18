'use client'

import { useCallback, useEffect, useState } from 'react'
import SignupForm, { type SignupChoice, type SignupCopy } from '@/components/lead-magnets/SignupForm'
import { starterKit, WORK_INTEREST_OPTIONS } from './config'
import KitDoc from './KitDoc'
import { h2, pageHref } from './ui'

// Section 5: the form, then the full kit once the form succeeds.

const FORM_COPY: SignupCopy = {
  button: 'Get the starter kit',
  underButton: '',
  consentText: starterKit.consentText,
  successHeadline: "Here's your kit.",
  successBody: 'A copy is on its way to your inbox too.',
  successLink: '',
}

// Required; saved in site_intake answers.work_interest (no "What do you build with?" here).
const CHOICE: SignupChoice = {
  name: 'workInterest',
  label: 'What kind of work are you looking for?',
  options: WORK_INTEREST_OPTIONS,
  placeholder: 'Choose one',
  missing: "Please choose what kind of work you're looking for.",
}

export default function KitGate() {
  const [open, setOpen] = useState(false)

  const reveal = useCallback(() => setOpen(true), [])

  // Runs once the full kit is on the page, so there is something to scroll to.
  useEffect(() => {
    if (!open) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('kit')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [open])

  return (
    <>
      <div className="grid lg:grid-cols-[1fr_1fr] gap-10 items-start">
        <div>
          <h2 className={h2}>Get the full kit.</h2>
          <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">The kit opens on this page right away, and we&apos;ll email you a copy.</p>
        </div>
        <SignupForm leadMagnet={starterKit.slug} idPrefix="starter" copy={FORM_COPY} choice={CHOICE} onDone={reveal} cardClass="rounded-2xl" />
      </div>
      {open && (
        <div id="kit" className="scroll-mt-20 mt-16 pt-16 border-t border-[var(--t-line)] max-w-3xl">
          <KitDoc hrefFor={pageHref} level={3} />
        </div>
      )}
    </>
  )
}
