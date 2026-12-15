import type { IntakeKind } from './intake-steps'

// Homepage copy for the dark-tech rebuild. Mockup stage: once the direction is approved,
// the division entries move into lib/divisions.ts (the site's single source of truth).

/** The three-part tagline. Change the third verb here and every page, tile and title follows. */
export const TAGLINE = ['Build it.', 'Fix it.', 'Ship it.'] as const
export const TAGLINE_TEXT = TAGLINE.join(' ')

/** Who we are in one sentence (Chanel, 2026-12-15). Metadata, footer, About and search read this. */
export const MISSION = 'We help people building with AI build, rescue and ship their apps, sites and games.'
/** How we use AI. Shown under the opening line on the homepage and About. */
export const DEVELOPERS_FIRST = 'We are developers first. AI assists the work, and people make the decisions.'

/** The ONE Discord invite. Footer, Community section, search and JSON-LD all read this. */
export const DISCORD_URL = 'https://discord.gg/3CYtcjavfd'

/**
 * Free "Before You Launch" checklist. The PDF lives in private/ and is only served by
 * /api/launch-guide after the signup form (cookie) or from the thank-you email link.
 */
export const LAUNCH_GUIDE_DOWNLOAD = '/api/launch-guide'
export const LAUNCH_GUIDE_ANCHOR = 'launch-guide'

/** Shown next to the signup checkbox and stored with each signup, so we know what they agreed to. */
export const GUIDE_CONSENT_TEXT =
  'I agree to share my name and email with Stackd Studios AI. Stackd may send me occasional updates and offers. No spam, and I can unsubscribe any time.'

export const COMMUNITY_ROWS = [
  { name: 'Help desk', note: 'Post a question, get answers from people who’ve hit the same wall.' },
  { name: 'Live sessions', note: 'Weekly build sessions where you can ask questions live.' },
  { name: 'Show your work', note: 'Share what you’re building and get real feedback.' },
  { name: 'Resources', note: 'Prompts, templates, and tutorials the community actually uses.' },
] as const

export type Verb = 'BUILD' | 'FIX' | 'SHIP'

export interface TechDivision {
  id: string
  name: string
  verb: Verb
  tagline: string
  covers: string[]
  status: string
  live: boolean
}

export const TECH_DIVISIONS: TechDivision[] = [
  {
    id: 'build',
    name: 'Stackd Build',
    verb: 'BUILD',
    tagline: 'Apps, sites, AI tools and automations, for builders and for companies.',
    covers: ['Websites', 'MVPs', 'Web and mobile apps', 'AI tools and agents', 'Automations', 'Company teams'],
    status: 'Accepting projects',
    live: true,
  },
  {
    id: 'rescue',
    name: 'Stackd Rescue',
    verb: 'FIX',
    tagline: 'Broken, stuck or AI-generated projects made ready to ship.',
    covers: ['Vibe-coded apps', 'Sites', 'Games', 'Security', 'Auth and payments', 'Deploys'],
    status: 'Intake open',
    live: true,
  },
  {
    id: 'learn',
    name: 'Stackd Learn',
    verb: 'BUILD',
    tagline: 'Training where you build something real and finish it.',
    covers: ['Beginners', 'Vibe coders', 'AI builders', 'Developers', 'Career changers', 'Teens to seniors'],
    status: 'Cohorts forming',
    live: true,
  },
  {
    id: 'talent',
    name: 'Stackd Talent',
    verb: 'SHIP',
    tagline: 'Where Learn leads: verified skills, matched to real work from clients, Stackd and our partners.',
    covers: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Micro-gigs', 'Apprenticeships', 'Internships'],
    status: 'Applications open',
    live: true,
  },
  {
    id: 'labs',
    name: 'Stackd Labs',
    verb: 'BUILD',
    tagline: 'Products we own and incubate, kept apart from client work.',
    covers: ['SaaS', 'AI tools', 'Experiments'],
    status: 'Shipping',
    live: true,
  },
  {
    id: 'interactive',
    name: 'Stackd Interactive',
    verb: 'SHIP',
    tagline: 'The games side of Labs. Small teams make games together and publish them as one release.',
    covers: ['Game publishing', 'Pods', 'Guilds', 'Pitch nights', 'Playtests', 'Gameathons'],
    status: 'Open for pitches',
    live: true,
  },
]

export interface Door {
  id: string
  command: string
  label: string
  routesTo: string
  summary: string
  steps: string[]
  cta: string
  /** Where the button goes: a page or section, or a path of the contact form. */
  href?: string
  intake?: IntakeKind
}

export const DOORS: Door[] = [
  {
    id: 'learn',
    command: 'stackd learn --start',
    label: 'I am learning to build with AI',
    routesTo: 'Stackd Learn',
    summary: 'You have an idea and an AI tool. We help you turn it into something real that you understand.',
    steps: ['Pick a program or bring your own project', 'Build it with support along the way', 'Finish with something live and skills we have verified'],
    cta: 'See how to learn',
    href: '/learn',
  },
  {
    id: 'rescue',
    command: 'stackd rescue --project mine',
    label: 'My project is broken or stuck',
    routesTo: 'Stackd Rescue',
    summary: 'An app, site or game that throws errors, will not deploy, has security holes, or stalled before the finish line.',
    steps: ['Show us what you have, live or not', 'We check it and rank what is wrong', 'You get a rescue plan and a quote'],
    cta: 'Request a rescue',
    intake: 'rescue',
  },
  {
    id: 'ship',
    command: 'stackd ship --check',
    label: 'I am almost ready to launch',
    routesTo: 'Free launch guide',
    summary: 'It works on your machine. Make sure it is safe and ready before real people use it.',
    steps: ['Get the free launch checklist', 'Fix what it finds, or send it to us', 'Put it out into the world'],
    cta: 'Get the launch guide',
    href: '/#launch-guide',
  },
  {
    id: 'interactive',
    command: 'stackd interactive --pitch',
    label: 'I want to make games with people',
    routesTo: 'Stackd Interactive',
    summary: 'Join a small team, make a game together and publish it alongside everyone else in the season.',
    steps: ['Pitch a game or raise your hand for a role', 'Build it with a pod', 'Publish it together on release day'],
    cta: 'Visit Interactive',
    href: '/interactive',
  },
  {
    id: 'talent',
    command: 'stackd talent --apply',
    label: 'I want to work with Stackd',
    routesTo: 'Stackd Talent',
    summary: 'Full-time, part-time, contract, freelance and micro-gig work for builders, designers and specialists.',
    steps: ['Apply with your skills and your work', 'We verify what you can actually do', 'We match you to real work'],
    cta: 'Apply to the network',
    intake: 'talent',
  },
  {
    id: 'companies',
    command: 'stackd companies --list',
    label: 'I need this for my company',
    routesTo: 'For companies',
    summary: 'Software built for your business, AI tools for your team, or technical people to join it.',
    steps: ['Tell us the problem or the role', 'We scope it with you on a 15-minute call', 'You get a clear written quote'],
    cta: 'See company services',
    href: '/companies',
  },
]

export const STACK = [
  'Next.js', 'React', 'TypeScript', 'Supabase', 'Postgres', 'Stripe', 'Vercel', 'Tailwind',
  'Claude', 'OpenAI', 'Node', 'Unity', 'Roblox', 'Phaser', 'Resend', 'GitHub',
]

/** What a Stackd Rescue audit checks. Shown as the diagnostics panel. */
export const RESCUE_CHECKS = [
  { area: 'Security', detail: 'Exposed keys, open tables, missing row-level security' },
  { area: 'Database', detail: 'Schema, indexes, migrations, data integrity' },
  { area: 'Auth', detail: 'Sign-in flows, sessions, roles and permissions' },
  { area: 'Payments', detail: 'Checkout, webhooks, refunds, failed charges' },
  { area: 'APIs', detail: 'Error handling, rate limits, retries, timeouts' },
  { area: 'Deploys', detail: 'Builds, environments, secrets, rollbacks' },
  { area: 'Performance', detail: 'Page speed, slow queries, bundle size' },
  { area: 'Cost', detail: 'Hosting, API and model spend that grew quietly' },
]

/** The ecosystem loop, in order. */
export const PIPELINE = [
  { id: 'learn', name: 'Learn', note: 'People train on real projects' },
  { id: 'talent', name: 'Talent', note: 'Skills get verified, then matched to real work' },
  { id: 'work', name: 'Build + Rescue', note: 'Real projects get built, fixed and shipped' },
  { id: 'labs', name: 'Labs', note: 'What we learn becomes our own products and games' },
]
