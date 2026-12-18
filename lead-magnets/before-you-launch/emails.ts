import { FREE_LOOK_CLAIM, SELF_AUDIT } from '@/lib/links'
import type { EmailContent, EmailStep } from '@/lib/lead-magnets/types'

/**
 * The Before You Launch sequence: 5 emails over 10 days. Greeting, Chanel's signature and the
 * unsubscribe footer are added by lib/lead-magnets/email.ts. Links are [label](link_key) and go
 * through the click tracker.
 */

/** Counted from private/before-you-launch.pdf (12 pages, Top 5 on page 2, AI prompt on page 11). */
export const PAGE_COUNT = 12

const email1: EmailContent = {
  subject: 'Your Before You Launch checklist',
  preview: 'Start with the Top 5. It takes about ten minutes.',
  blocks: [
    { p: "Here's your checklist:" },
    { button: { label: 'Download the Before You Launch checklist', link: 'pdf' } },
    {
      p: `It's ${PAGE_COUNT} pages, but you don't need all of it today. Start with the Top 5 on page 2. They cover the problems that tend to cause the most damage in AI-built apps:`,
    },
    {
      ol: [
        'Secret keys are kept out of your frontend and your GitHub repo',
        "Your database is locked so people only see what they're allowed to",
        'Each user can see only their own data',
        'Private and admin pages need a login the server checks',
        'Your live site uses live settings',
      ],
    },
    { p: `One rule: tick a box only when you've checked it yourself. "My AI tool said it's done" doesn't count yet.` },
    {
      p: "If something doesn't make sense, ask in our Discord. Post in #help-desk with what you're building, the tool you used and what you've tried. [Join the Stackd Discord](discord)",
    },
    { p: "Over the next 10 days, we'll send 4 short emails on the checks people miss most." },
  ],
}

const email2: EmailContent = {
  subject: 'The check most AI-built apps miss',
  preview: 'Using Supabase or Firebase? Open this one.',
  blocks: [
    {
      p: "Tools like Supabase and Firebase let the browser talk to your database directly. That's normal. What keeps strangers out is a set of access rules, and AI tools don't always set them up.",
    },
    {
      p: "In Supabase, that's row-level security (RLS). Your public anon key lives in your frontend code, so anyone can copy it. With RLS off, they can read or change that table.",
    },
    { p: '**How to check in a few minutes:**' },
    {
      ul: [
        'In Supabase, open Advisors, then Security Advisor. It flags tables with RLS turned off.',
        'Read your policies. A policy that just says `true` on private data is a red flag. A safer pattern is `auth.uid() = user_id`, which means "only the logged-in owner."',
        'Using Firebase? Check your rules for `allow read, write: if true`.',
      ],
    },
    {
      p: "A heads-up: turning on RLS with no policies blocks everything, so parts of your app may stop working. That's expected. Add the policies next.",
    },
    {
      p: "Then do the two-account test. Make two accounts, create something as Account A, log in as Account B and paste A's link. You should get an error or nothing.",
    },
    { p: 'The full steps are in section 2 of your checklist. [Open the checklist](pdf)' },
  ],
}

const email3SelfAudit: EmailContent = {
  variant: 'self-audit',
  subject: 'How does your app do on 8 checks?',
  preview: 'Security, database, login, payments and four more.',
  blocks: [
    { p: 'The checklist tells you what to check. The Self-Audit shows you where you stand.' },
    { p: 'It covers the same 8 areas Stackd Rescue looks at in every app:' },
    { p: '**Security · Database · Auth · Payments · APIs · Deploys · Performance · Cost**' },
    {
      p: "Answer a few questions about each one and you'll see your result on screen, including your weakest area, so you know where to start.",
    },
    { button: { label: 'Take the Self-Audit', link: 'self_audit' } },
  ],
}

/** Sent as step 3 while the Self-Audit (/check) isn't live. See SELF_AUDIT.ready in lib/links.ts. */
const email3Fallback: EmailContent = {
  variant: 'fallback',
  subject: 'Ask your AI tool to check its own work',
  preview: 'A copy-and-paste prompt from page 11 of your checklist.',
  blocks: [
    { p: 'Your AI coding tool built your app. It can also help you review it, as long as you ask the right way.' },
    { p: 'Paste this into Claude Code, Cursor, Lovable or whatever you built with:' },
    {
      quote:
        "Review this project for security issues before launch. Check for: secret keys in frontend code or committed files, database tables without row-level security or with overly open policies, API routes that don't check the logged-in user, missing server-side input validation, and payment webhooks without signature verification. List each finding with the file, how serious it is, and how to fix it. Don't change any code yet.",
    },
    {
      p: 'Read what it finds, fix one thing at a time, and test each fix yourself. An AI review is a helpful extra pair of eyes, not a guarantee.',
    },
    { p: 'Not sure what a finding means? Paste it into #help-desk in our Discord and ask. [Join the Stackd Discord](discord)' },
  ],
}

const email4: EmailContent = {
  subject: 'Stuck on one of the checks?',
  preview: 'Two free ways to get a second pair of eyes.',
  blocks: [
    {
      p: "Checklists are clear right up until your app doesn't look like the example. If you're stuck, here are two free options.",
    },
    {
      p: "**1. Ask in #help-desk.** Post what you're building, the tool you used, what you've tried and the error you're seeing. Other builders and the Stackd team answer there. No question is too basic.",
    },
    {
      p: `**2. Claim a founding-member free look.** The first founding members of our Discord can get a free quick look at one app: a short written summary of the biggest security issues and obvious problems. Fixes aren't included; those go through a Rescue review. ${FREE_LOOK_CLAIM}`,
    },
    { button: { label: 'Join the Stackd Discord', link: 'discord' } },
  ],
}

const email5: EmailContent = {
  subject: 'Built fast. Broke later?',
  preview: "When it's more than a quick fix.",
  blocks: [
    {
      p: "Some apps need more than a checklist. A key that's already leaked, a database that's been open for months, payments that don't line up, or a launch that keeps slipping.",
    },
    { p: "That's what Stackd Rescue is for. Here's how it works:" },
    {
      ul: [
        '**01 / Audit:** We look at what you have.',
        '**02 / Rate:** Every finding gets a severity.',
        '**03 / Plan:** You get a plan and a quote before we touch any code.',
      ],
    },
    { p: 'We stabilize what you have. We only rewrite when it truly needs it.' },
    { button: { label: 'Request a Rescue review', link: 'rescue_form' } },
    { p: 'Not ready for that yet? The Discord is still the best place for quick questions.' },
  ],
}

export const STEPS: readonly EmailStep[] = [
  { step: 1, dayOffset: 0, email: () => email1 },
  { step: 2, dayOffset: 2, email: () => email2 },
  // Picked at send time: flipping SELF_AUDIT.ready switches every send from then on.
  { step: 3, dayOffset: 5, email: () => (SELF_AUDIT.ready ? email3SelfAudit : email3Fallback) },
  { step: 4, dayOffset: 7, email: () => email4 },
  { step: 5, dayOffset: 10, email: () => email5 },
]

/** Every email including both versions of step 3, for the local preview route. */
export const ALL_EMAILS: readonly EmailContent[] = [email1, email2, email3SelfAudit, email3Fallback, email4, email5]
