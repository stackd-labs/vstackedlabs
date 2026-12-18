import { EXCEL_WAITLIST_URL } from '@/lib/links'
import type { LeadMagnetConfig } from '@/lib/lead-magnets/types'
import { starterKitSteps } from './emails'

/** "What kind of work are you looking for?" Saved in dash.site_intake answers.work_interest. */
export const WORK_INTEREST_OPTIONS = [
  'Admin and data entry',
  'Outreach and lead generation',
  'Social media',
  'Writing and content',
  'Design',
  'Development',
  'Not sure yet',
] as const

export const starterKit: LeadMagnetConfig = {
  slug: 'starter-kit',
  path: '/work',
  title: 'First Paid Task Starter Kit',
  oneLine: 'Spot fake job offers, learn how Stackd Excel works, and do your first project right.',
  cta: 'Get the starter kit',
  consentText: 'Send me the starter kit and a few short emails about finding remote work. I can unsubscribe anytime.',
  footerReason: "You're getting this because you asked for the First Paid Task Starter Kit at stackdstudiosai.com.",
  links: ['kit', 'excel_waitlist', 'discord', 'home'],
  // The kit's two buttons on the public page (after the form).
  pageLinks: ['excel_waitlist', 'discord'],
  workInterestOptions: WORK_INTEREST_OPTIONS,
  kitPath: '/work/kit',
  // Workers, not builders: no `replaces` either way, so someone in a builder funnel gets both. This
  // one gives way instead, so the same inbox never gets two of our emails on one day.
  giveWay: true,
  steps: starterKitSteps(() => EXCEL_WAITLIST_URL !== null),
}
