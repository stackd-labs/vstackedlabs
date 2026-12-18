import { FREE_LOOK } from '@/lib/links'
import type { EmailContent, EmailStep } from '@/lib/lead-magnets/types'
import { claimState, type FoundingSwitches } from '../free-look/switches'
import { liveLine, type WeeklyLive } from './kit'

/**
 * The Unstuck Kit: 5 emails over 9 days. Copy as approved. Email 4 picks its version from
 * WEEKLY_LIVE and email 5 from the free look switches, both at send time.
 */

// ─── Email 1 (day 0): the kit ─────────────────────────────────────────────────────────────────

export const email1: EmailContent = {
  subject: 'Your Unstuck Kit (and the Discord invite)',
  preview: '12 prompts, a 5-step routine and where to ask for help.',
  blocks: [
    { p: "Here's your Unstuck Kit. Save this email so it's there the next time your AI breaks something." },
    { button: { label: 'Open the Unstuck Kit', link: 'kit' } },
    {
      p: 'If you only try one thing this week, try the 5-step routine before your next "fix it" prompt. Stop, read the error, find what changed, make a save point, then change one thing at a time.',
    },
    {
      p: "When the prompts aren't enough, the kit has a template for asking in #help-desk, our Discord channel for questions. Other builders and the Stackd team answer there, and no question is too basic.",
    },
    { button: { label: 'Join the Stackd Discord', link: 'discord' } },
  ],
}

// ─── Email 2 (day 2): read the error ──────────────────────────────────────────────────────────

export const email2: EmailContent = {
  subject: 'Read the error before you prompt again',
  preview: "Most errors tell you where the problem is. Here's how to find it.",
  blocks: [
    { p: 'Most error messages look like noise, but they usually say three useful things:' },
    {
      ol: [
        '**What went wrong:** the first line, often after the word "Error".',
        '**Where:** a file name and a line number, like `app/bookings/page.tsx:42`.',
        "**What led there:** the lines underneath. The top one in your own code is usually the one that matters.",
      ],
    },
    {
      p: 'Next time you see one, copy the whole thing and use prompt 01 from your kit: "Explain this error in plain words... Don\'t change any code yet." Understanding the error first stops your AI from guessing.',
    },
    { button: { label: 'Open the Unstuck Kit', link: 'kit' } },
  ],
}

// ─── Email 3 (day 4): how to ask ──────────────────────────────────────────────────────────────

export const email3: EmailContent = {
  subject: 'How to ask so you get an answer',
  preview: 'Four lines that turn "it\'s broken" into a question people can answer.',
  blocks: [
    { p: '"My app is broken" is hard to help with. These four lines are easy to help with:' },
    {
      ul: [
        "**What I'm building:** one line",
        '**Tool:** Claude Code, Cursor, Lovable, Bolt or other',
        "**What I tried:** the prompts or fixes you've tried",
        '**The exact error:** pasted, or a screenshot with keys blurred',
      ],
    },
    { p: 'Post that in #help-desk and someone can usually see the problem straight away. No question is too basic there.' },
    { button: { label: 'Join the Stackd Discord', link: 'discord' } },
  ],
}

// ─── Email 4 (day 6): the weekly live (A) or share your build (B) ─────────────────────────────

export function email4(live: WeeklyLive | null): EmailContent {
  const line = liveLine(live)
  if (line && live) {
    const day = live.day.trim()
    const time = live.time.trim()
    return {
      variant: 'live',
      subject: 'Watch a broken app get fixed',
      preview: `Every ${day} at ${time}, live in the Discord.`,
      blocks: [
        {
          p: `Every ${day} at ${time}, we fix a broken AI-built app live in the Stackd Discord. You'll see the same routine from your kit in action: read the error, find what changed, fix one thing at a time.`,
        },
        { p: 'Bring your questions.' },
        { button: { label: 'Join the Stackd Discord', link: 'discord' } },
      ],
    }
  }
  return {
    variant: 'show-your-build',
    subject: 'What are you building?',
    preview: 'Share it in #show-your-build and get feedback.',
    blocks: [
      {
        p: "Building alone makes every bug feel bigger. In #show-your-build, builders share what they're working on, even half-finished, and get feedback from people who've hit the same problems.",
      },
      { p: 'A screenshot and one line is enough. (Blur any keys first.)' },
      { button: { label: 'Join the Stackd Discord', link: 'discord' } },
    ],
  }
}

// ─── Email 5 (day 9): bigger than a quick answer ──────────────────────────────────────────────

/** The free look version while claims are open and spots aren't full; the Rescue version otherwise. */
export function email5(sw: FoundingSwitches): EmailContent {
  const freeLook = FREE_LOOK.ready && claimState(sw) === 'open'
  return {
    variant: freeLook ? 'free-look' : 'rescue',
    subject: "When it's bigger than a quick answer",
    preview: "What to do when the prompts and #help-desk aren't enough.",
    blocks: [
      {
        p: "Most problems get solved with the kit and a good #help-desk question. Some don't: the app keeps breaking in new places, you're about to launch and aren't sure it's safe, or the code has grown past what you can follow.",
      },
      ...(freeLook
        ? [
            {
              p: 'If that sounds like your app, founding members of the Discord can get a free look at one app: a short written summary of the biggest security issues and obvious problems. No fixes, no pressure.',
            },
            { button: { label: 'See what a free look finds', link: 'free_look' as const } },
          ]
        : [
            {
              p: "If that sounds like your app, that's what Stackd Rescue is for. We audit what you have, rate every finding by severity, and give you a plan and a quote before we touch any code.",
            },
            { button: { label: 'Request a Rescue review', link: 'rescue_form' as const } },
          ]),
      { p: 'Not there yet? Keep the kit handy and keep asking in #help-desk.' },
    ],
  }
}

/** WEEKLY_LIVE and the free look switches are read through these getters at send time. */
export function unstuckSteps(live: () => WeeklyLive | null, sw: () => FoundingSwitches): EmailStep[] {
  return [
    { step: 1, dayOffset: 0, email: () => email1 },
    { step: 2, dayOffset: 2, email: () => email2 },
    { step: 3, dayOffset: 4, email: () => email3 },
    { step: 4, dayOffset: 6, email: () => email4(live()) },
    { step: 5, dayOffset: 9, email: () => email5(sw()) },
  ]
}
