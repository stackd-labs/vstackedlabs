'use client'

import { useCallback, useEffect, useState } from 'react'
import SignupForm, { type SignupCopy } from '@/components/lead-magnets/SignupForm'
import { BUILT_WITH_OPTIONS, freeLook } from './config'
import SampleDoc from './SampleDoc'
import { EXAMPLE_LABEL } from './sample'
import { pageHref, WantFixed } from './ui'

// Sections 4 and 5: the preview and the form, then the full sample once the form succeeds. The
// full sample is in the page's code either way (it's fictional); the form is what opens it on screen.

const FORM_COPY: SignupCopy = {
  button: 'Show me the sample',
  underButton: '',
  consentText: freeLook.consentText,
  successHeadline: "Here's the full sample.",
  successBody: 'A copy is on its way to your inbox too.',
  successLink: '',
}

const CHOICE = {
  name: 'builtWith',
  label: 'What did you build it with?',
  options: BUILT_WITH_OPTIONS,
  placeholder: 'Choose one',
  missing: 'Please choose what you built it with.',
}

export default function SampleGate() {
  const [open, setOpen] = useState(false)

  const reveal = useCallback(() => setOpen(true), [])

  // Runs once the full sample is on the page, so there is something to scroll to.
  useEffect(() => {
    if (!open) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('full-sample')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [open])

  return (
    <>
      <div className="mt-10 grid lg:grid-cols-[1.15fr_1fr] gap-8 items-start">
        <SampleDoc mode="preview" />
        <div className="lg:sticky lg:top-24">
          <h3 className="text-[clamp(26px,3vw,36px)] leading-tight text-[var(--t-text)] mb-3">See the full sample.</h3>
          <p className="text-[var(--t-muted)] text-[17px] leading-relaxed mb-6">
            Get the whole summary on screen right now, plus a copy by email and the steps to claim your own free look.
          </p>
          <SignupForm leadMagnet={freeLook.slug} idPrefix="sample" copy={FORM_COPY} choice={CHOICE} onDone={reveal} cardClass="rounded-2xl" />
        </div>
      </div>
      {open && (
        <div id="full-sample" className="scroll-mt-20 mt-16 pt-16 border-t border-[var(--t-line)]">
          <h3 className="sr-only">The full sample. {EXAMPLE_LABEL}</h3>
          <div className="max-w-3xl">
            <SampleDoc mode="full" />
          </div>
          <WantFixed href={pageHref('rescue_form')} />
        </div>
      )}
    </>
  )
}
