import { mainSiteUrl } from '@/lib/site'
import type { EmailContent, EmailStep } from '@/lib/lead-magnets/types'
import { FLAGS_INTRO, LEVEL_NAMES, PROMISE, RED_FLAGS } from './kit'

/**
 * The First Paid Task Starter Kit: 5 emails over 9 days. Copy as approved (with the Excel code
 * rewrites in email 3, see docs/lead-magnets.md). Email 4 picks its version at send time from
 * whether the Excel waitlist link is set (lib/links.ts EXCEL_WAITLIST_URL).
 * No earnings examples, income claims or job counts in any email.
 */

// ─── Email 1 (day 0): the kit ─────────────────────────────────────────────────────────────────

export const email1: EmailContent = {
  subject: 'Your starter kit is here',
  preview: 'Spot fake offers, and do your first project right.',
  blocks: [
    { p: "Here's your First Paid Task Starter Kit." },
    { button: { label: 'Open the starter kit', link: 'kit' } },
    { p: "Start with the 12 red flags. They take five minutes to read, and they'll help on every job site, not just ours." },
    { p: `One thing to remember: ${PROMISE.charAt(0).toLowerCase()}${PROMISE.slice(1)} If anyone claiming to be from Stackd asks you for money, it isn't us.` },
  ],
}

// ─── Email 2 (day 2): the red flags ───────────────────────────────────────────────────────────

/** Forwarded copies: a plain public link (not tracked as the subscriber's click), tagged src=forward. */
export const FORWARD_NOTE = {
  text: 'Got this from a friend? Get your own kit:',
  linkText: 'stackdstudiosai.com/work',
  href: mainSiteUrl('/work?src=forward'),
}

export const email2: EmailContent = {
  subject: "12 signs a job offer isn't real",
  preview: "Easy to forward to a friend who's job hunting.",
  topNote: FORWARD_NOTE,
  blocks: [
    { p: 'Here are the 12 red flags from your kit, in one quick list. If someone you know is looking for remote work, forward this to them.' },
    { ol: RED_FLAGS.map((f) => `**${f.title}**`) },
    { p: FLAGS_INTRO },
    { button: { label: 'See the full list with explanations', link: 'kit' } },
  ],
}

// ─── Email 3 (day 4): how levels work ─────────────────────────────────────────────────────────

export const email3: EmailContent = {
  subject: 'How levels work (and how to move up)',
  preview: 'Earned, never bought.',
  blocks: [
    { p: "On Stackd Excel, your level shows what you can do, and it's earned, never bought." },
    { p: `There are six levels, from ${LEVEL_NAMES[0]} to ${LEVEL_NAMES.at(-1)}. You move up through:` },
    {
      ul: [
        '**Verified skills:** short skill checks based on the real work. Pass one and its skills are marked Verified.',
        '**Finished work:** tasks and projects delivered on time and to the brief.',
        '**Client ratings and on-time delivery:** what clients say, and whether you deliver when you said you would.',
      ],
    },
    { p: 'Lead, the top level, also needs a review by the Stackd team. Higher levels can hold more work at once and open listings that need that level.' },
    { p: "Nobody can pay to skip a level. That's what makes a level mean something to a client." },
  ],
}

// ─── Email 4 (day 6): save your spot ──────────────────────────────────────────────────────────

/** Version A while the Excel waitlist link is set, version B (the Discord) while it isn't. */
export function email4(waitlistSet: boolean): EmailContent {
  const shared = {
    subject: 'Save your spot on Stackd Excel',
    preview: 'Waitlist members hear first when new work opens.',
  }
  const first = { p: 'Stackd Excel is opening in stages, and the people on the waitlist hear first when new work opens.' }
  if (waitlistSet) {
    return {
      ...shared,
      variant: 'waitlist',
      blocks: [
        first,
        { p: "Saving your spot takes about a minute. You'll tell us what you can do, so we can match you to the right work." },
        { button: { label: 'Save my spot', link: 'excel_waitlist' } },
        { p: 'Joining is free for workers, always.' },
      ],
    }
  }
  return {
    ...shared,
    variant: 'discord',
    blocks: [
      first,
      { p: "The waitlist link is on its way. In the meantime, join the Stackd Discord, where we'll announce it first." },
      { button: { label: 'Join the Stackd Discord', link: 'discord' } },
      { p: 'Joining is free for workers, always.' },
    ],
  }
}

// ─── Email 5 (day 9): you're not doing this alone ─────────────────────────────────────────────

export const email5: EmailContent = {
  subject: "You're not doing this alone",
  preview: "Where to ask questions, and what's coming next.",
  blocks: [
    { p: 'Finding remote work on your own can feel lonely, especially at the start. Two places that help:' },
    {
      p: '**The Stackd Discord.** Ask questions, meet other people working remotely, and hear first about new work on Stackd Excel. No question is too basic.',
    },
    { button: { label: 'Join the Stackd Discord', link: 'discord' } },
    {
      p: "**Stackd Learn.** Free lessons that help you build skills clients look for are coming to Stackd Excel. We'll let you know when they open.",
    },
    { p: 'Keep the kit handy, especially the red flags.' },
  ],
}

/** Whether the waitlist link is set is read through the getter at send time. */
export function starterKitSteps(waitlistSet: () => boolean): EmailStep[] {
  return [
    { step: 1, dayOffset: 0, email: () => email1 },
    { step: 2, dayOffset: 2, email: () => email2 },
    { step: 3, dayOffset: 4, email: () => email3 },
    { step: 4, dayOffset: 6, email: () => email4(waitlistSet()) },
    { step: 5, dayOffset: 9, email: () => email5 },
  ]
}
