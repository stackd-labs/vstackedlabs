import { areaCount, cleanAnswers, scoreAudit, STATUS_LABELS, type AuditResult } from '@/lib/lead-magnets/self-audit-score'
import { FREE_LOOK_CLAIM } from '@/lib/links'
import type { ResultRow } from '@/lib/lead-magnets/store'
import type { Block, EmailContent, EmailContext, EmailStep } from '@/lib/lead-magnets/types'
import { AREA_NAMES, type AreaId } from './questions'

/**
 * The Self-Audit sequence: 5 emails over 10 days, personalised from the subscriber's latest stored
 * result (re-scored from its raw answers, so the emails always match the scoring code). Greeting,
 * Chanel's signature and the footer come from lib/lead-magnets/email.ts.
 *
 * Variants saved on the send row:
 *   1 'report' | 'all-green'   2 'weakest:<area>' | 'all-green'   3 (one version)
 *   4 'red' | 'no-red'         5 'red' | 'no-red'
 */

/** The subscriber's result, scored. service.ts skips the send before this if there's no result. */
export function auditOf(row: ResultRow | null): AuditResult {
  const answers = row && cleanAnswers(row.answers)
  if (!answers) throw new Error('Self-Audit email without a valid stored result')
  return scoreAudit(answers)
}

const ENDING_HELP = "Stuck on any of these? Post in #help-desk with what you're building, the tool you used and what you've tried. [Join the Stackd Discord](discord)"

// ─── Email 1 (day 0): the report ──────────────────────────────────────────────────────────────

export function email1(audit: AuditResult): EmailContent {
  const allGreen = audit.redCount === 0 && audit.yellowCount === 0
  const blocks: Block[] = [
    { p: "Here's your Self-Audit report. It's based on your answers, so it can only see what you could check yourself." },
    { p: '**Your results**' },
    { ul: audit.areas.map((a) => `${a.name}: **${STATUS_LABELS[a.status]}**`) },
  ]
  if (allGreen) {
    blocks.push(
      {
        p: 'You answered Yes to every check, which is a great place to be. Answers can drift as an app grows, so retake the audit after big changes.',
      },
      { button: { label: 'Retake the self-audit', link: 'self_audit' } },
    )
  } else {
    if (audit.weakest) blocks.push({ p: `**Start here: ${AREA_NAMES[audit.weakest]}**` })
    const ordered = [...audit.areas.filter((a) => a.status === 'red'), ...audit.areas.filter((a) => a.status === 'yellow')]
    for (const area of ordered) {
      blocks.push({ h: `${area.name}: ${STATUS_LABELS[area.status]}` })
      for (const g of area.gaps) {
        blocks.push(
          { p: `**${g.question.text}**` },
          { p: `You answered: ${g.answer === 'no' ? 'No' : 'Not sure'}` },
          { p: g.question.fix },
        )
      }
    }
  }
  blocks.push(
    { p: 'Want the full step-by-step version of these checks? The Before You Launch checklist covers them in plain words. [Get the free checklist](launch_guide)' },
    { p: ENDING_HELP },
  )
  return {
    variant: allGreen ? 'all-green' : 'report',
    subject: 'Your 8-check Self-Audit report',
    preview: allGreen
      ? `All ${audit.applicableCount} areas looked good. Here's how to keep it that way.`
      : `${audit.redCount} to fix before launch, ${audit.yellowCount} to fix soon.`,
    blocks,
  }
}

// ─── Email 2 (day 2): your weakest area ───────────────────────────────────────────────────────

export const WEAKEST_BLOCKS: Record<AreaId, string[]> = {
  security: [
    'Leaked keys are one of the most expensive mistakes an AI-built app can make, because a key works for whoever holds it. Someone with your Stripe secret key or your AI provider key can spend your money or read your data, and you might not notice until the bill arrives.',
    '**Do this today:** search your project for `sk_`, `service_role` and `API_KEY`, and check that none of them sit in frontend code or in your GitHub history.',
  ],
  database: [
    "Tools like Supabase and Firebase let the browser talk to your database directly. That's normal, but it means your access rules are the only thing between a stranger and your tables.",
    "**Do this today:** open Supabase's Security Advisor (or your Firebase rules) and fix every table it flags.",
  ],
  auth: [
    "A login screen is only the front door. What matters is whether every page and route behind it checks who you are. When they don't, one user can often see another user's data just by changing a link.",
    '**Do this today:** run the two-account test on the main thing your app stores.',
  ],
  payments: [
    'Payment bugs cost money in both directions: people getting things free, or paying and getting nothing. Most come from trusting the browser instead of the payment provider.',
    '**Do this today:** check where your app marks an order as paid. It should happen in the webhook handler, after a signature check.',
  ],
  apis: [
    'Your API routes are public addresses. Anyone can send requests to them directly, without ever opening your app.',
    '**Do this today:** ask your AI tool to list every API route and whether it checks the logged-in user, then fix any that touch private data without a check.',
  ],
  deploys: [
    'An app can work perfectly on your laptop and still be set up wrong online. Most hosts run several versions at once, and each one needs the right settings.',
    "**Do this today:** open your host's environment variables and confirm production and previews each have their own values.",
  ],
  performance: [
    'Slow apps lose people quietly. They rarely complain, they just leave. The good news is that the biggest wins are usually simple ones.',
    '**Do this today:** use your app on a phone with mobile data and write down the slowest page. Measure that one before changing anything.',
  ],
  cost: [
    "Costs grow quietly: a busy AI feature, a runaway automation, a form bots found. It's one of the most common surprises in AI-built apps.",
    '**Do this today:** turn on spending limits or billing alerts with your AI provider and your host.',
  ],
}

export function email2(audit: AuditResult): EmailContent {
  if (!audit.weakest) {
    return {
      variant: 'all-green',
      subject: 'Keeping your app in good shape',
      preview: 'Three habits that stop problems coming back.',
      blocks: [
        {
          p: 'Your Self-Audit came back green across the board. Apps change fast, though, especially when an AI tool is writing the code, so here are three habits that keep it that way: retake the audit after any big feature, read what your AI tool changes before you ship it, and turn on billing alerts so a surprise shows up in your inbox before it shows up on your card.',
        },
        { button: { label: 'Retake the self-audit', link: 'self_audit' } },
      ],
    }
  }
  const name = AREA_NAMES[audit.weakest]
  return {
    variant: `weakest:${audit.weakest}`,
    subject: `Your weakest area: ${name}`,
    preview: 'Why it matters, and one thing to do today.',
    blocks: [
      { p: `Your Self-Audit put **${name}** at the top of the list. Here's why that one matters, and one thing you can do today.` },
      ...WEAKEST_BLOCKS[audit.weakest].map((p) => ({ p })),
      { p: `The full steps for ${name} are in your report from day 0. Questions? Ask in #help-desk. [Join the Stackd Discord](discord)` },
    ],
  }
}

// ─── Email 3 (day 5): why we stabilize ────────────────────────────────────────────────────────

export const email3: EmailContent = {
  subject: 'Why we fix before we rebuild',
  preview: 'When an app breaks, starting over feels tempting.',
  blocks: [
    { p: "When an app starts breaking, starting over feels like the clean option. Usually it isn't." },
    {
      p: 'A rewrite throws away the parts that already work, takes much longer than planned, and brings in brand-new bugs. Meanwhile, the app your users depend on keeps breaking.',
    },
    { p: 'So Stackd Rescue stabilizes first:' },
    {
      ul: [
        '**01 / Secure it.** Close the gaps that could leak data or money, like exposed keys and open tables.',
        "**02 / Fix what's broken.** Bugs, failed deploys, payments that don't confirm.",
        '**03 / Finish it.** The last 20% that stands between you and launch.',
      ],
    },
    { p: 'We only recommend a rebuild when an app truly needs one, and we tell you why before anything changes.' },
    { p: 'The same works for you on your own: fix your red areas first, one at a time, and test each fix before you start the next.' },
  ],
}

// ─── Email 4 (day 7): help-desk or the free look ──────────────────────────────────────────────

export function email4(audit: AuditResult): EmailContent {
  if (audit.redCount > 0) {
    return {
      variant: 'red',
      subject: 'Want a second pair of eyes?',
      preview: 'Two free ways to get help with your red areas.',
      blocks: [
        {
          p: `Your Self-Audit flagged ${areaCount(audit.redCount)} to fix before launch. If you're not sure where to start, here are two free options.`,
        },
        {
          p: `**1. Claim a founding-member free look.** The first founding members of our Discord can get a free quick look at one app: a short written summary of the biggest security issues and obvious problems. Fixes aren't included; those go through a Rescue review. ${FREE_LOOK_CLAIM}`,
        },
        {
          p: "**2. Ask in #help-desk.** Post what you're building, the tool you used, what you've tried and the error you're seeing. No question is too basic.",
        },
        { button: { label: 'Join the Stackd Discord', link: 'discord' } },
      ],
    }
  }
  return {
    variant: 'no-red',
    subject: 'Stuck on one of your checks?',
    preview: 'Where to ask when the fix isn\'t obvious.',
    blocks: [
      {
        p: "Checklists are clear right up until your app doesn't look like the example. If one of your Fix soon items has you stuck, ask in #help-desk. Post what you're building, the tool you used, what you've tried and the error you're seeing. Other builders and the Stackd team answer there, and no question is too basic.",
      },
      { button: { label: 'Join the Stackd Discord', link: 'discord' } },
    ],
  }
}

// ─── Email 5 (day 10): Stackd Rescue ──────────────────────────────────────────────────────────

export function email5(audit: AuditResult): EmailContent {
  const red = audit.redCount > 0
  return {
    variant: red ? 'red' : 'no-red',
    subject: 'Built fast. Broke later?',
    preview: "When it's more than a quick fix.",
    blocks: [
      {
        p: "Some apps need more than a self-check. A key that's already leaked, a database that's been open for months, payments that don't line up, or a launch that keeps slipping.",
      },
      ...(red
        ? [
            {
              p: `Your Self-Audit found ${areaCount(audit.redCount)} to fix before launch. If those feel like more than a weekend's work, that's what we're here for.`,
            },
          ]
        : []),
      { p: "That's what Stackd Rescue is for:" },
      {
        ul: [
          '**01 / Audit:** We look at what you have.',
          '**02 / Rate:** Every finding gets a severity.',
          '**03 / Plan:** You get a plan and a quote before we touch any code.',
        ],
      },
      { p: 'We stabilize what you have, and only rewrite when it truly needs it.' },
      { button: { label: 'Request a Rescue review', link: 'rescue_form' } },
      { p: 'Not ready for that yet? The Discord is still the best place for quick questions.' },
    ],
  }
}

const withAudit = (build: (a: AuditResult) => EmailContent) => (ctx: EmailContext) => build(auditOf(ctx.result))

export const STEPS: readonly EmailStep[] = [
  { step: 1, dayOffset: 0, email: withAudit(email1) },
  { step: 2, dayOffset: 2, email: withAudit(email2) },
  { step: 3, dayOffset: 5, email: () => email3 },
  { step: 4, dayOffset: 7, email: withAudit(email4) },
  { step: 5, dayOffset: 10, email: withAudit(email5) },
]
