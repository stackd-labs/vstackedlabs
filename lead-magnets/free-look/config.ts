import type { LeadMagnetConfig } from '@/lib/lead-magnets/types'
import { freeLookSteps } from './emails'
import type { FoundingSwitches } from './switches'

/**
 * THE ONE PLACE to change the founding-member free look switches. Waiting on Chanel for spots,
 * turnaround and whether claims are open.
 *   spots:      number of founding free looks (e.g. 30), or null to show no number
 *   turnaround: e.g. '3 business days', or null to hide the turnaround line
 *   claimsOpen: true once claims are open. Then send the "spots are open" email once:
 *               POST /resources/api/lead-magnets/free-look/spots-open (docs/lead-magnets.md)
 *   spotsFull:  true when every spot is claimed (no form, sample ungated, email 2 version C)
 * Changes go live with the next deploy.
 */
export const FOUNDING: FoundingSwitches = {
  spots: null,
  turnaround: null,
  claimsOpen: false,
  spotsFull: false,
}

export const BUILT_WITH_OPTIONS = ['Claude Code', 'Cursor', 'Lovable', 'Bolt', 'Replit', 'Something else'] as const

export const freeLook: LeadMagnetConfig = {
  slug: 'free-look',
  path: '/founding',
  title: 'What a Free Look Finds',
  oneLine: 'See a real-format sample of the founding-member free look, then claim your own.',
  cta: 'See the sample',
  consentText: 'Send me the sample and a few short emails about the founding perks. I can unsubscribe anytime.',
  footerReason: "You're getting this because you asked for the free look sample at stackdstudiosai.com.",
  links: ['sample', 'discord', 'rescue_form', 'self_audit', 'excel_waitlist', 'home'],
  pageLinks: ['discord', 'rescue_form', 'self_audit', 'excel_waitlist'],
  builtWithOptions: BUILT_WITH_OPTIONS,
  // Someone who signs up here wants the free look: their Before You Launch, Self-Audit or Unstuck Kit emails stop.
  replaces: ['before-you-launch', 'self-audit', 'unstuck'],
  steps: freeLookSteps(() => FOUNDING),
}
