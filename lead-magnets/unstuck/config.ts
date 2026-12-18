import type { LeadMagnetConfig } from '@/lib/lead-magnets/types'
import { BUILT_WITH_OPTIONS, FOUNDING } from '../free-look/config'
import { unstuckSteps } from './emails'
import type { WeeklyLive } from './kit'

/**
 * THE ONE PLACE to set the weekly live session. Waiting on Chanel for the day and time.
 *   null                                  = no live mentioned anywhere (email 4 version B, no kit line)
 *   { day: 'Thursday', time: '7pm ET' }   = email 4 version A and the "weekly live" line in the kit
 * Read at send time and render time, so it applies from the next deploy onwards. After changing it,
 * run `npm run discord:unstuck` and repost the last Discord message (docs/unstuck-discord-post.md).
 */
export const WEEKLY_LIVE: WeeklyLive | null = null

/** Same 6 options as the free look's dropdown. Optional here. */
export { BUILT_WITH_OPTIONS }

export const unstuck: LeadMagnetConfig = {
  slug: 'unstuck',
  path: '/unstuck',
  title: 'The Unstuck Kit',
  oneLine: '12 copy-paste prompts and a 5-step routine for when your AI keeps breaking things.',
  cta: 'Get the kit',
  consentText: 'Send me the kit and a few short emails about getting unstuck. I can unsubscribe anytime.',
  footerReason: "You're getting this because you asked for the Unstuck Kit at stackdstudiosai.com.",
  links: ['kit', 'discord', 'free_look', 'rescue_form', 'home'],
  // The kit's "Join the Stackd Discord" button on the public page.
  pageLinks: ['discord'],
  builtWithOptions: BUILT_WITH_OPTIONS,
  builtWithOptional: true,
  // Where the `kit` link sends a subscriber, with their own token.
  kitPath: '/unstuck/kit',
  // No `replaces`: Before You Launch, the Self-Audit and the free look each list 'unstuck' in theirs,
  // so their (Rescue-side) sequence always wins over this one, in both directions.
  steps: unstuckSteps(
    () => WEEKLY_LIVE,
    () => FOUNDING,
  ),
}
