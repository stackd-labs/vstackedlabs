/**
 * The Unstuck Kit, written once. The landing page preview, the full kit after the form, the private
 * kit page (/resources/unstuck/kit), the emails that quote it and the Discord post
 * (docs/unstuck-discord-post.md, rebuilt with `npm run discord:unstuck`) all read from here, so they
 * never drift apart. Edit this file to change the kit: there's no PDF to rebuild.
 *
 * Inline markup in any string: **bold** and `code`. Prompt and template text is copied exactly as
 * written here, so keep it plain (no markup, no leading spaces).
 */

export interface WeeklyLive {
  day: string
  time: string
}

export interface RoutineStep {
  n: number
  title: string
  body: string
}

export interface KitPrompt {
  n: number
  name: string
  when: string
  text: string
}

export const KIT_TITLE = 'The Unstuck Kit'

export const ROUTINE_HEADING = 'Before you prompt again: the 5-step routine'

export const ROUTINE: readonly RoutineStep[] = [
  { n: 1, title: 'Stop.', body: 'Don\'t send another "fix it" prompt yet. Each one changes more code.' },
  { n: 2, title: 'Read the error.', body: 'The whole message, especially the first line and the file name. It usually says where the problem is.' },
  { n: 3, title: 'Find what changed.', body: "What did you or your AI change since it last worked? That's usually where the bug is." },
  { n: 4, title: 'Make a save point.', body: 'Commit your code in Git (or duplicate the project) so you can always get back to this moment.' },
  { n: 5, title: 'Change one thing at a time.', body: 'One fix, then test. If it breaks, undo and try the next idea.' },
]

export const PROMPTS_HEADING = 'The 12 prompts'

export const PROMPTS: readonly KitPrompt[] = [
  {
    n: 1,
    name: 'Explain the error',
    when: "any time you see an error you don't understand.",
    text: "Explain this error in plain words: what it means, which file and line it comes from, and the most likely cause. Don't change any code yet.\n\n[paste the full error here]",
  },
  {
    n: 2,
    name: 'What changed?',
    when: "something worked before and doesn't now.",
    text: "This feature was working before and now it isn't. List every change made since it last worked, file by file, and tell me which change most likely broke it. Don't change any code yet.",
  },
  {
    n: 3,
    name: 'Plan before editing',
    when: 'before any fix bigger than one line.',
    text: "Before you edit anything, show me your plan: which files you'll change, what you'll change in each, and why. Wait for my OK before making changes.",
  },
  {
    n: 4,
    name: 'The smallest fix',
    when: 'your AI keeps rewriting more than it should.',
    text: "Make the smallest change that fixes only this problem. Don't refactor, rename or reformat anything else. When you're done, list exactly what you changed.",
  },
  {
    n: 5,
    name: 'What could this break?',
    when: 'before you accept a fix.',
    text: 'Before we keep this fix, list everything else in the app that uses the code you changed, and what could break because of it.',
  },
  {
    n: 6,
    name: 'Find every place',
    when: "you fixed something, but it's still broken somewhere else.",
    text: "Find every place in the project where [feature or function name] is defined, called or changed. List the files and lines. Don't change any code yet.",
  },
  {
    n: 7,
    name: 'Explain this file',
    when: "you need to understand code you didn't write yourself.",
    text: "Explain this file like I'm new to it: what it does, how it connects to the rest of the app, and anything in it that looks risky or unfinished. Don't change any code yet.",
  },
  {
    n: 8,
    name: 'Undo and try again',
    when: 'the last fix made things worse.',
    text: 'Undo your last change so the code is back to how it was before it. Then suggest a different approach to the original problem, and explain it before making any changes.',
  },
  {
    n: 9,
    name: 'Prove the bug first',
    when: 'a bug keeps coming back.',
    text: 'Write a small test that shows this bug happening. Run it and confirm it fails. Then fix the bug and run the test again to show it passes.',
  },
  {
    n: 10,
    name: 'Make a save point',
    when: 'before any big change, and any time things are working.',
    text: "Help me make a save point in Git before we start: check what's changed, commit it with a clear message, and tell me the command to get back to this point if something goes wrong. If my tool has its own version history, show me how to use that instead.",
  },
  {
    n: 11,
    name: 'Check the logs',
    when: 'something fails with no clear error on screen.',
    text: "Help me find the logs for this problem (browser console, server logs or my host's logs). Tell me where to look, what to copy, then explain what the logs say. Don't change any code yet.",
  },
  {
    n: 12,
    name: 'Security second look',
    when: 'before you launch, and after any big change. (From the Before You Launch checklist.)',
    text: "Review this project for security problems: secret keys in frontend code or Git history, database tables anyone can read or change, API routes that don't check who's logged in, and payment webhooks that don't verify the signature. List what you find with file names. Don't change any code yet.",
  },
]

/** "01", "02" ... as shown on every prompt. */
export const promptNo = (n: number) => String(n).padStart(2, '0')

export const HELP_HEADING = 'How to ask for help (so you get an answer)'
export const HELP_INTRO = 'Post in #help-desk with these four things:'

export const HELP_TEMPLATE = `What I'm building: [one line]
Tool: [Claude Code / Cursor / Lovable / Bolt / other]
What I tried: [the prompts or fixes you tried]
The exact error: [paste it, or a screenshot with keys blurred]`

export const GOOD_EXAMPLE = {
  label: 'A question that gets an answer:',
  text: 'Building a booking app in Lovable with Supabase. After I added login, saving a new booking fails for every user. I tried prompts 01 and 02, and the AI says a row-level security policy is blocking the insert. Error: `new row violates row-level security policy for table "bookings"`. How should the policy look?',
} as const

export const BAD_EXAMPLE = {
  label: "A question that's hard to answer:",
  text: 'my app is broken help',
} as const

export const NEVER_HEADING = 'Never paste these anywhere'
export const NEVER_INTRO = 'Not in Discord, not in a public chat, not in a screenshot:'
export const NEVER_PASTE: readonly string[] = ['API keys and secret keys', 'Passwords', 'Your `.env` file', 'Customer data (names, emails, addresses, payments)']
export const NEVER_OUTRO = 'Blur them in screenshots before you post.'

export const NEXT_HEADING = 'Where to go next'

export interface NextItem {
  label: string
  body: string
}

/**
 * The weekly live line, or null while the day and time aren't set. Never returns "null", "TBC" or
 * a made-up time: an empty day or time counts as not set.
 */
export function liveLine(live: WeeklyLive | null): string | null {
  const day = live?.day?.trim()
  const time = live?.time?.trim()
  return day && time ? `Every ${day} at ${time}, we fix a broken AI-built app live.` : null
}

export function nextItems(live: WeeklyLive | null): NextItem[] {
  const line = liveLine(live)
  return [
    { label: '#help-desk', body: 'Ask your question with the template above. No question is too basic.' },
    { label: '#show-your-build', body: "Share what you're making and get feedback." },
    ...(line ? [{ label: 'The weekly live', body: line }] : []),
  ]
}
