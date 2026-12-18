/**
 * The First Paid Task Starter Kit, written once. The landing page preview (red flags 01 to 03), the
 * full kit after the form, the private kit page (/resources/work/kit) and email 2's list all read
 * from here, so they never drift apart. Edit this file to change the kit: there's no PDF to rebuild.
 *
 * Inline markup in any string: **bold**.
 *
 * Sections 2 and 3 describe Stackd Excel as its code works on master (stackd-labs/stackd-marketplace,
 * checked 2026-12-19): fixed-price tasks and projects only, claim or apply, Stackd review, client
 * approval, balance and cash-out, six levels, three kinds of skill check. If Excel changes, check
 * these lines again. Never add pay amounts, fee percentages, job counts or income claims.
 */

export interface RedFlag {
  n: number
  title: string
  why: string
}

export interface KitPoint {
  title: string
  body: string
}

export const KIT_TITLE = 'First Paid Task Starter Kit'

// ─── 1. Red flags ────────────────────────────────────────────────────────────────────────────

export const FLAGS_HEADING = '12 red flags of a fake job offer'

export const FLAGS_INTRO = 'Any one of these is a reason to stop and check. Some of them, like 01, 02 and 11, are a scam on their own.'

export const RED_FLAGS: readonly RedFlag[] = [
  { n: 1, title: 'They ask you to pay to start.', why: 'Training fees, starter kits, equipment or "registration". Real employers pay you, not the other way round.' },
  { n: 2, title: 'They send you a check and ask for some of it back.', why: 'The check bounces days later, and the money you sent is gone.' },
  { n: 3, title: 'They move you to WhatsApp or Telegram straight away.', why: 'Scammers leave job sites fast, before the site can spot and block them.' },
  {
    n: 4,
    title: 'They ask for ID or bank details before a written offer.',
    why: "Real employers ask for these only after you've accepted an offer, through a proper onboarding process.",
  },
  { n: 5, title: "The pay doesn't match the work.", why: 'Very high pay for very simple work is how scams get your attention.' },
  {
    n: 6,
    title: "There's no clear task or company.",
    why: "No website, no company name you can look up, or a job description that never says what you'd actually do.",
  },
  { n: 7, title: 'The interview is text only.', why: 'No call, no video, just chat messages, often with copy-pasted answers.' },
  { n: 8, title: 'They pressure you to decide today.', why: 'Real opportunities give you time to think and ask questions.' },
  { n: 9, title: 'The offer arrives before you applied.', why: 'You never applied, but you\'re "hired".' },
  { n: 10, title: 'A big company name, but a free email address.', why: 'A recruiter "from" a well-known company writing from a free Gmail or Yahoo address.' },
  { n: 11, title: 'They ask you to buy gift cards or move money.', why: '"Processing payments" or buying gift cards for the company is a scam, every time.' },
  { n: 12, title: 'They ask you to receive and reship packages.', why: 'This is often a way to move stolen goods, and it can get you into legal trouble.' },
]

export const FLAGS_OUTRO = "If an offer shows any of these, don't send money or personal details. Stop replying, and report it to the site where you found it."

export const flagNo = (n: number) => String(n).padStart(2, '0')

// ─── 2. How Stackd Excel works ───────────────────────────────────────────────────────────────

export const EXCEL_HEADING = 'How Stackd Excel works'

export const EXCEL_POINTS: readonly KitPoint[] = [
  {
    title: 'Clients post fixed-price work.',
    body: 'There are two kinds: tasks, small pieces of work with a set pay per spot, and projects, with one total price. Every listing has a deadline, instructions, what to deliver and acceptance criteria, so you know exactly what "done" means before you start. Stackd reviews each listing, and the client pays for it before it opens to workers.',
  },
  {
    title: 'You get the work.',
    body: 'Tasks you claim: the first qualified person to claim a spot gets it. A project works one of two ways, depending on what the client chose: you claim it, or you apply with a short note and the client chooses. A client can also invite you. Some listings need a skill check or a level first, and the listing tells you which. New workers hold one piece of work at a time, and higher levels can hold more.',
  },
  {
    title: 'You deliver, and get paid.',
    body: "Submit your work for review. Stackd may check it first, then the client approves it or asks for changes, up to the number of revisions the listing includes. Once it's approved, the pay goes into your Stackd balance, and you cash out to your bank account. The client's service fee is never taken out of your pay. Cashing out is free once your balance reaches a set amount, and the cash-out screen shows any fee before you confirm.",
  },
]

export const EXCEL_PAID_LINE =
  "On Stackd Excel, you claim or apply for work inside your Stackd account, and you're paid through your Stackd balance, never by check, gift card or money transfer from a stranger."

export const PROMISE = 'Workers never pay to join, browse, apply or qualify on Stackd.'

// ─── 3. Levels and skill checks ──────────────────────────────────────────────────────────────

export const LEVELS_HEADING = 'Levels and skill checks'

/** Stackd Excel's six levels, in order (lib/format.ts LEVELS in the Excel repo). */
export const LEVEL_NAMES = ['Starter', 'Support', 'Skilled', 'Builder', 'Specialist', 'Lead'] as const

export const LEVEL_POINTS: readonly KitPoint[] = [
  {
    title: 'Levels are earned, never bought.',
    body: `There are six: ${LEVEL_NAMES.slice(0, -1).join(', ')} and ${LEVEL_NAMES.at(-1)}. You move up through verified skills, finished work, client ratings and on-time delivery. Lead, the top level, also needs a review by the Stackd team. Higher levels can hold more active work at once and open listings that need that level.`,
  },
  {
    title: 'Skill checks',
    body: "are short checks based on the real work: a small sample batch, scenario questions or a practical task. Most are graded the moment you submit. Some answers go to a person at Stackd, who leaves a note if you don't pass. When you pass, the skills it covers are marked Verified on your profile. If you don't pass, you can try again after a wait.",
  },
  {
    title: 'How to prepare:',
    body: 'read the instructions twice, do the check somewhere quiet, and deliver exactly what it asks for. A skill check is graded on what you hand in, not on how long you spent.',
  },
]

// ─── 4. First project checklist ──────────────────────────────────────────────────────────────

export const CHECKLIST_HEADING = 'Your first project checklist'

export const CHECKLIST: readonly KitPoint[] = [
  { title: 'Read the scope and acceptance criteria twice.', body: 'They tell you exactly what "done" looks like.' },
  { title: 'Ask questions before you start,', body: 'not halfway through. Clear questions early make you look careful, not lost.' },
  { title: 'Check the due date', body: 'and plan backwards from it. Leave time to review your own work.' },
  { title: "Deliver exactly what's asked.", body: "Extra work the client didn't ask for doesn't make up for a missing piece." },
  { title: "If you're going to be late, say so early,", body: 'with a new date, before the deadline, not after.' },
  {
    title: 'Keep a short note of what you did,',
    body: "how long it took and anything you'd do differently. It helps with your next project and your profile.",
  },
]

// ─── 5. Next steps ───────────────────────────────────────────────────────────────────────────

export const NEXT_HEADING = 'Next steps'

export interface NextStep {
  title: string
  body: string
  button: { label: string; link: 'excel_waitlist' | 'discord' }
}

const WAITLIST_STEP: NextStep = {
  title: 'Save your spot on the Stackd Excel waitlist.',
  body: 'Waitlist members hear first when new work opens.',
  button: { label: 'Join the waitlist', link: 'excel_waitlist' },
}

const DISCORD_STEP: NextStep = {
  title: 'Join the Stackd Discord',
  body: 'for questions and to meet other people working remotely.',
  button: { label: 'Join the Stackd Discord', link: 'discord' },
}

/** The waitlist step only shows while the Excel waitlist URL is set (lib/links.ts EXCEL_WAITLIST_URL). */
export function nextSteps(waitlistSet: boolean): NextStep[] {
  return waitlistSet ? [WAITLIST_STEP, DISCORD_STEP] : [DISCORD_STEP]
}
