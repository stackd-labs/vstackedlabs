import type { LeadMagnetConfig } from '@/lib/lead-magnets/types'
import { STEPS } from './emails'

export const beforeYouLaunch: LeadMagnetConfig = {
  slug: 'before-you-launch',
  path: '/launch-guide',
  title: 'Before You Launch checklist',
  oneLine: 'A free security and readiness checklist for apps built with AI tools. Start with the five checks that matter most.',
  cta: 'Get the checklist',
  file: {
    name: 'before-you-launch.pdf',
    downloadName: 'Stackd-Before-You-Launch-Checklist.pdf',
    contentType: 'application/pdf',
  },
  consentText:
    'Send me the checklist and a few short emails about launching safely. I can unsubscribe anytime.',
  footerReason: "You're getting this because you asked for the Before You Launch checklist at stackdstudiosai.com.",
  links: ['pdf', 'discord', 'self_audit', 'rescue_form', 'free_look', 'home'],
  // The Unstuck Kit is the Discord funnel: this one is closer to a paid next step, so it wins.
  replaces: ['unstuck'],
  steps: STEPS,
}
