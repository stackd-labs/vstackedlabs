import type { LeadMagnetConfig } from '@/lib/lead-magnets/types'
import { STEPS } from './emails'

export const selfAudit: LeadMagnetConfig = {
  slug: 'self-audit',
  path: '/check',
  title: '8-Check Self-Audit',
  oneLine: 'See where your app stands in the 8 areas Stackd Rescue checks. Results on screen, no sign-up needed.',
  cta: 'Take the self-audit',
  consentText: 'Send me my report and a few short emails about fixing my app. I can unsubscribe anytime.',
  footerReason: "You're getting this because you asked for your Self-Audit report at stackdstudiosai.com.",
  links: ['discord', 'self_audit', 'rescue_form', 'launch_guide', 'free_look', 'home'],
  usesResult: true,
  // Its emails cover the same ground, so someone who opts in here stops getting Before You Launch.
  // The Unstuck Kit is the Discord funnel: this one is closer to a paid next step, so it wins.
  replaces: ['before-you-launch', 'unstuck'],
  steps: STEPS,
}
