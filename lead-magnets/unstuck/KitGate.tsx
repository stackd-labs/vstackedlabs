'use client'

import { useCallback, useEffect, useState } from 'react'
import SignupForm, { type SignupChoice, type SignupCopy } from '@/components/lead-magnets/SignupForm'
import { BUILT_WITH_OPTIONS, unstuck, WEEKLY_LIVE } from './config'
import KitDoc from './KitDoc'
import { h2, pageHref } from './ui'

// Section 5: the form, then the full kit once the form succeeds. The kit is in the page's code
// either way (it's the same text that's pinned in the Discord); the form is what opens it on screen.

const FORM_COPY: SignupCopy = {
  button: 'Get the Unstuck Kit',
  underButton: '',
  consentText: unstuck.consentText,
  successHeadline: "Here's your kit.",
  successBody: 'A copy is on its way to your inbox too.',
  successLink: '',
}

const CHOICE: SignupChoice = {
  name: 'builtWith',
  label: 'What do you build with?',
  options: BUILT_WITH_OPTIONS,
  placeholder: 'Choose one',
  missing: '',
  optional: true,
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
          <p className="text-[var(--t-muted)] text-lg leading-relaxed max-w-xl">
            The kit opens on this page right away, and we&apos;ll email you a copy so it&apos;s there next time you&apos;re stuck.
          </p>
        </div>
        <SignupForm leadMagnet={unstuck.slug} idPrefix="unstuck" copy={FORM_COPY} choice={CHOICE} onDone={reveal} cardClass="rounded-2xl" />
      </div>
      {open && (
        <div id="kit" className="scroll-mt-20 mt-16 pt-16 border-t border-[var(--t-line)] max-w-3xl">
          <KitDoc live={WEEKLY_LIVE} discordHref={pageHref('discord')} level={3} />
        </div>
      )}
    </>
  )
}
