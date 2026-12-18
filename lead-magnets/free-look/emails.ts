import { EXCEL_WAITLIST_URL } from '@/lib/links'
import type { Block, EmailContent, EmailStep } from '@/lib/lead-magnets/types'
import { claimState, spotsLine, turnaroundLine, type FoundingSwitches } from './switches'

/**
 * What a Free Look Finds: 4 emails over 8 days, plus the one-off "spots are open" email (step 5,
 * on demand). Copy as approved. Every version that depends on the switches (config.ts FOUNDING) is
 * picked at send time.
 */

const optional = (line: string | null): Block[] => (line ? [{ p: line }] : [])

// ─── Email 1 (day 0): the sample ──────────────────────────────────────────────────────────────

export const email1: EmailContent = {
  subject: "Here's what a free look looks like",
  preview: 'The sample, plus what to have ready for yours.',
  blocks: [
    { p: "Here's the full example free look for a sample pet-sitting app. The app is made up, so these aren't a real client's results." },
    { button: { label: 'See the sample', link: 'sample' } },
    {
      p: "It's short on purpose: the biggest problems first, a severity on each, and what we'd do first. Your own free look comes back in the same format.",
    },
    { p: 'When you claim yours, have these 3 things ready:' },
    {
      ol: [
        "**Your app's link** (the live site or a preview link)",
        '**What you built it with** (Claude Code, Lovable, Bolt and so on)',
        '**Anything you already know is broken**, even if it seems small',
      ],
    },
    { p: "Never send keys or passwords. We'll never ask for them." },
    { p: "Tomorrow we'll send the steps to claim your spot." },
  ],
}

// ─── Email 2 (day 1): claim your spot ─────────────────────────────────────────────────────────

const CLAIM_STEPS: Block = {
  ol: [
    '**Join the Stackd Discord.** [Join the Stackd Discord](discord)',
    '**Post in #stackd-rescue** with your app link, what you built it with and anything you know is broken.',
    "**We'll reply in your thread** with a short written summary of the biggest issues.",
  ],
}

export function email2(sw: FoundingSwitches): EmailContent {
  const state = claimState(sw)
  if (state === 'full') {
    return {
      variant: 'full',
      subject: 'Founding spots are full',
      preview: 'Two free ways to check your app anyway.',
      blocks: [
        {
          p: 'Every founding-member free look has been claimed. You can still check your app yourself with the free 8-Check Self-Audit, which covers the same 8 areas we look at in every Rescue, or ask questions in #help-desk.',
        },
        { button: { label: 'Take the self-audit', link: 'self_audit' } },
        { button: { label: 'Join the Stackd Discord', link: 'discord' } },
      ],
    }
  }
  if (state === 'closed') {
    return {
      variant: 'closed',
      subject: 'How to be first in line for a free look',
      preview: "Join the Discord now so you're ready when spots open.",
      blocks: [
        {
          p: "Founding-member free looks aren't open just yet. Join the Stackd Discord now so you're already in when they are, and we'll email you the moment spots open.",
        },
        { p: 'While you wait, #help-desk is open for questions. No question is too basic.' },
        { button: { label: 'Join the Stackd Discord', link: 'discord' } },
      ],
    }
  }
  return {
    variant: 'open',
    subject: 'Claim your free look in #stackd-rescue',
    preview: 'Three steps, about five minutes.',
    blocks: [{ p: "Here's how to claim your free look:" }, CLAIM_STEPS, ...optional(spotsLine(sw)), ...optional(turnaroundLine(sw))],
  }
}

// ─── Email 3 (day 4): your other founding perks ───────────────────────────────────────────────

export function email3(sw: FoundingSwitches): EmailContent {
  const full = claimState(sw) === 'full'
  return {
    variant: full ? 'full' : 'perks',
    subject: 'Your other founding perks',
    preview: 'Early Academy access and priority on the Excel waitlist.',
    blocks: [
      {
        p: full
          ? 'Founding members get early Academy access and priority on the Excel waitlist.'
          : 'The free look is one of three founding-member perks. Here are the other two:',
      },
      { p: '**Early access to Academy lessons.** Founding members get into the Academy lessons before they open to everyone.' },
      {
        p: '**Priority on the Stackd Excel waitlist.** Stackd Excel is where people find real paid work, from quick tasks to longer projects. Founding members are first in line as more work opens. Workers never pay to join.',
      },
      // Only once the waitlist link is confirmed (lib/links.ts). Until then the Discord button below covers it.
      ...(EXCEL_WAITLIST_URL ? [{ button: { label: 'Join the Excel waitlist', link: 'excel_waitlist' } } as Block] : []),
      { p: full ? 'Both start in the same place: the Stackd Discord.' : 'All three perks start in the same place: the Stackd Discord.' },
      { button: { label: 'Join the Stackd Discord', link: 'discord' } },
    ],
  }
}

// ─── Email 4 (day 8): after the free look ─────────────────────────────────────────────────────

export function email4(sw: FoundingSwitches): EmailContent {
  const full = claimState(sw) === 'full'
  return {
    variant: full ? 'full' : 'rescue',
    subject: 'After the free look: what happens next',
    preview: "When it's more than a quick fix.",
    blocks: [
      ...(full
        ? []
        : [
            {
              p: "A free look shows you the biggest problems. Sometimes that's enough, and you can fix them yourself, starting with what your summary says to do first.",
            },
          ]),
      {
        p: "Sometimes it's more than a weekend's work: a database that's been open for a while, payments that don't line up, or a list of issues that keeps growing. That's what Stackd Rescue is for:",
      },
      {
        ul: [
          '**01 / Audit:** We go through all 8 areas, not just the biggest problems.',
          '**02 / Rate:** Every finding gets a severity.',
          '**03 / Plan:** You get a plan and a quote before we touch any code.',
        ],
      },
      { p: 'We stabilize what you have, and only rewrite when it truly needs it.' },
      { button: { label: 'Request a Rescue review', link: 'rescue_form' } },
      { p: "Not ready for that? Keep asking in #help-desk. That's what it's there for." },
    ],
  }
}

// ─── Step 5 (on demand): founding free looks are open ─────────────────────────────────────────

/** null (skipped, not sent) unless claims are open and spots aren't full at send time. */
export function spotsOpen(sw: FoundingSwitches): EmailContent | null {
  if (claimState(sw) !== 'open') return null
  return {
    variant: 'spots-open',
    subject: 'Founding free looks are open',
    preview: "Here's how to claim yours.",
    blocks: [
      { p: "You asked us to tell you when founding-member free looks opened. They're open now." },
      {
        ol: [
          'Join the Stackd Discord.',
          'Post in #stackd-rescue with your app link, what you built it with and anything you know is broken.',
          "We'll reply in your thread with a short written summary of the biggest issues.",
        ],
      },
      ...optional(spotsLine(sw)),
      ...optional(turnaroundLine(sw)),
      { p: "Never send keys or passwords. We'll never ask for them." },
      { button: { label: 'Join the Stackd Discord', link: 'discord' } },
    ],
  }
}

export const SPOTS_OPEN_STEP = 5

/** The switches are read through `sw()` at send time, so flipping them affects every later send. */
export function freeLookSteps(sw: () => FoundingSwitches): EmailStep[] {
  return [
    { step: 1, dayOffset: 0, email: () => email1 },
    { step: 2, dayOffset: 1, email: () => email2(sw()) },
    { step: 3, dayOffset: 4, email: () => email3(sw()) },
    { step: 4, dayOffset: 8, email: () => email4(sw()) },
    { step: SPOTS_OPEN_STEP, dayOffset: 0, onDemand: true, email: () => spotsOpen(sw()) },
  ]
}
