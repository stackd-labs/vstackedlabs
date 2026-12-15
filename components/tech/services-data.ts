// The offers from lib/divisions.ts, split across three pages by who they are for (2026-12-15):
//   /services   people building their own thing: rescue, quick help, websites and MVPs
//   /learn      programs, plus Talent (Learn and Talent work as a pair)
//   /companies  business systems, teams, enterprise and hiring
//
// NO PRICES on these pages (Chanel, 2026-10-07). Prices are dropped here, and so is any
// bullet that quotes a dollar figure. NO TIMINGS either (Chanel, 2026-10-08: "not realistic"):
// the timing field is not exposed, and copy that promises a delivery speed is rewritten below. Offer copy still comes from lib/divisions.ts so it
// has one source; this file only decides grouping, order and which form path each opens.

import { DIVISIONS, type DivisionOffer } from '@/lib/divisions'
import type { IntakeKind } from './intake-steps'

export interface ServiceOffer {
  slug: string
  name: string
  pitch: string
  bullets: string[]
  /** Delivered by people from the Talent network, not an in-house bench. */
  viaTalent?: boolean
}

export interface ServiceGroup {
  label: string
  offers: ServiceOffer[]
}

export interface ServiceDivision {
  id: 'build' | 'rescue' | 'learn'
  name: string
  verb: string
  intro: string
  intake: IntakeKind
  cta: string
  groups: ServiceGroup[]
}

const ALL: Record<string, DivisionOffer> = Object.fromEntries(
  DIVISIONS.flatMap((d) => d.offers.map((o) => [o.slug, o])),
)

const VIA_TALENT = new Set(['fractional-team', 'embedded-engineering', 'engineering-augmentation'])

/** Pitches rewritten without a delivery-speed promise. */
const PITCH_OVERRIDES: Record<string, string> = {
  'build-sprint': 'One workflow, scoped tight, built and handed off with a training call.',
  'fix-sprint': 'A focused fix sprint. We fix the ranked list of what is actually breaking and hand it back working.',
  'first-app': 'One real application, deployed to a live URL you own.',
}

/** Bullets that promised a delivery speed: rewritten, or dropped when mapped to null. */
const BULLET_OVERRIDES: Record<string, string | null> = {
  'Written roadmap delivered within 48 hours': 'Written roadmap you can act on',
  'Answered within one business day': null,
  'Full review across all nine areas above': 'Full review of security, data, payments, deploys and more',
  'Handoff with documentation, or roll into Teams for ongoing work': 'Handoff with documentation, or keep us on for ongoing work',
  'Unlimited async questions, answered same or next day': 'Unlimited async questions',
  'Deployed on your own domain by the final week': 'Deployed on your own domain',
}

function pick(...slugs: string[]): ServiceOffer[] {
  return slugs.map((slug) => {
    const o = ALL[slug]
    if (!o) throw new Error(`services-data: no offer "${slug}" in lib/divisions.ts`)
    return {
      slug,
      name: o.name,
      pitch: PITCH_OVERRIDES[slug] ?? o.pitch,
      bullets: o.bullets
        .filter((b) => !/\$\d/.test(b))
        .map((b) => (b in BULLET_OVERRIDES ? BULLET_OVERRIDES[b] : b))
        .filter((b): b is string => Boolean(b)),
      viaTalent: VIA_TALENT.has(slug),
    }
  })
}

const BUILD: Omit<ServiceDivision, 'intro' | 'groups'> = {
  id: 'build',
  name: 'Stackd Build',
  verb: 'Build it.',
  intake: 'build',
  cta: 'Start a build',
}

/** A neighbouring page or division: a short how-it-works and one or two actions. */
export interface RelatedCard {
  id: string
  name: string
  verb: string
  line: string
  steps: string[]
  links: { label: string; href?: string; intake?: IntakeKind }[]
}

const INTERACTIVE_CARD: RelatedCard = {
  id: 'interactive',
  name: 'Stackd Interactive',
  verb: 'Ship it.',
  line: 'Making a game? Join a community where small teams build games together and publish them as one release.',
  steps: ['Pitch a game or raise your hand', 'Build it with a pod', 'Publish it together'],
  links: [{ label: 'Visit Interactive', href: '/interactive' }],
}
const LEARN_CARD: RelatedCard = {
  id: 'learn-card',
  name: 'Stackd Learn',
  verb: 'Build it.',
  line: 'Want to build it yourself? Programs for beginners, vibe coders, developers, teens and seniors.',
  steps: ['Pick a program', 'Build something real as you go', 'Finish with verified skills'],
  links: [{ label: 'See programs', href: '/learn' }],
}
const COMPANIES_CARD: RelatedCard = {
  id: 'companies-card',
  name: 'For companies',
  verb: 'Build it.',
  line: 'Business systems, technical teams, enterprise work and hiring.',
  steps: ['Tell us the problem or the role', 'We scope it with you on a 15-minute call', 'You get a clear written quote'],
  links: [{ label: 'Company services', href: '/companies' }],
}
const SERVICES_CARD: RelatedCard = {
  id: 'services-card',
  name: 'Apps, sites and rescue',
  verb: 'Fix it.',
  line: 'Need a website, a new product, or an existing app repaired? Those live on our Services page.',
  steps: ['Tell us what you need, or what broke', 'We check it and scope it', 'We build it or fix it, then hand it over'],
  links: [{ label: 'See services', href: '/services' }],
}

export interface ServicePage {
  path: '/services' | '/learn' | '/companies'
  /** Shown in search results and above the headline. */
  label: string
  title: [string, string]
  intro: string
  command: string
  offerCta: string
  showPricing: boolean
  divisions: ServiceDivision[]
  related: { eyebrow: string; title: string; intro: string; cards: RelatedCard[] }
  /** Contact section at the bottom: the button label that leads there, and which request types come first. */
  form: { cta: string; first: IntakeKind[] }
}

export const SERVICE_PAGES: Record<'services' | 'learn' | 'companies', ServicePage> = {
  services: {
    path: '/services',
    label: 'Services',
    title: ['Get it', 'shipped.'],
    intro: 'You started something. We help you finish it: quick help when you are stuck, a full rescue when it is broken, or a site or product built with you from the start.',
    command: 'stackd services --list',
    offerCta: 'Get a quote',
    showPricing: true,
    divisions: [
      {
        id: 'rescue',
        name: 'Stackd Rescue',
        verb: 'Fix it.',
        intro: 'Broken, stuck or AI-generated apps, sites and games made stable, secure and ready to ship. No judgment about how it was built.',
        intake: 'rescue',
        cta: 'Request a rescue',
        groups: [
          { label: 'Quick help for builders', offers: pick('unblock', 'review', 'session', 'builder-support') },
          { label: 'Full rescue', offers: pick('diagnostic', 'security-data', 'fix-sprint', 'mvp-rescue') },
        ],
      },
      {
        ...BUILD,
        intro: 'When you want it built for you: a website, or a first version real people can use.',
        groups: [{ label: 'Products', offers: pick('website-build', 'mvp-build') }],
      },
    ],
    related: {
      eyebrow: 'More ways in',
      title: 'Not quite what you need?',
      intro: 'Learn to build it yourself, make a game with a team, or bring us a company project.',
      cards: [LEARN_CARD, INTERACTIVE_CARD, COMPANIES_CARD],
    },
    form: { cta: 'Get a quote', first: ['rescue', 'build', 'learn'] },
  },
  learn: {
    path: '/learn',
    label: 'Learn',
    title: ['Learn it by', 'building it.'],
    intro: 'For people building with AI, from a first idea to a working product. You build something real, understand how it works, and finish it.',
    command: 'stackd learn --list',
    offerCta: 'Ask about it',
    showPricing: false,
    divisions: [
      {
        id: 'learn',
        name: 'Stackd Learn',
        verb: 'Build it.',
        intro: 'Training for beginners, vibe coders, AI builders, developers, career changers, teens and seniors. Finishing a program adds verified skills to your talent profile.',
        intake: 'learn',
        cta: 'Join a cohort',
        groups: [
          { label: 'Programs', offers: pick('first-app', 'vibe-to-real', 'ai-assisted-dev', 'career-transition') },
          { label: 'For every age', offers: pick('kids-teens', 'fifty-five-plus', 'self-paced') },
        ],
      },
    ],
    related: {
      eyebrow: 'Where it leads',
      title: 'Learn it. Then get work doing it.',
      intro: 'Learn and Talent are two halves of one path. What you build here becomes proof of what you can do.',
      cards: [
        {
          id: 'talent',
          name: 'Stackd Talent',
          verb: 'Ship it.',
          line: 'Verified skills matched to real work: full-time, part-time, contract, freelance and micro-gigs from clients, Stackd and partners.',
          steps: ['Apply to the network', 'We verify what you can do', 'A person approves every match'],
          links: [{ label: 'Find work', href: '/careers' }],
        },
        {
          id: 'community-card',
          name: 'The community',
          verb: 'Build it.',
          line: 'A free Discord where people building with AI help each other get unstuck.',
          steps: ['Join for free', 'Ask in the help desk', 'Show what you are making'],
          links: [{ label: 'See the community', href: '#community' }],
        },
        {
          id: 'rescue-card',
          name: 'Stackd Rescue',
          verb: 'Fix it.',
          line: 'Already have a project that is stuck? Get quick help from an engineer, or a full rescue.',
          steps: ['Show us what you have', 'We rank what is wrong', 'You get a plan and a quote'],
          links: [{ label: 'Get unstuck', href: '/services' }],
        },
      ],
    },
    form: { cta: 'Get started', first: ['learn', 'talent'] },
  },
  companies: {
    path: '/companies',
    label: 'For companies',
    title: ['Built for your', 'business.'],
    intro: 'Custom software, AI tools and automations for your company, and technical people to keep them running.',
    command: 'stackd companies --list',
    offerCta: 'Get a quote',
    showPricing: true,
    divisions: [
      {
        ...BUILD,
        intro: 'From one workflow to a full technical team. Start with an audit if you are not sure what you need.',
        groups: [
          { label: 'Business systems', offers: pick('audit', 'build-sprint', 'business-brain') },
          { label: 'Teams', offers: pick('fractional-engineering', 'fractional-team', 'embedded-engineering', 'team-enablement', 'operating-partner') },
          { label: 'Enterprise', offers: pick('capacity-assessment', 'engineering-augmentation', 'modernization', 'enterprise-enablement') },
        ],
      },
    ],
    related: {
      eyebrow: 'People and products',
      title: 'Hire someone, or have it made.',
      intro: 'Add verified people to your own team, or hand us the whole project.',
      cards: [
        {
          id: 'hire',
          name: 'Hire through Talent',
          verb: 'Ship it.',
          line: 'Verified builders for a project, a sprint or an ongoing seat on your team.',
          steps: ['Tell us the role and the skills', 'We shortlist people with verified skills', 'You approve every match'],
          links: [{ label: 'Find talent', intake: 'hire' }],
        },
        SERVICES_CARD,
        {
          id: 'sponsor',
          name: 'Sponsor game events',
          verb: 'Ship it.',
          line: 'Support gameathons and events where new creators make and publish games.',
          steps: ['Tell us what you care about', 'We find the right event', 'You help people finish their games'],
          links: [{ label: 'See events', href: '/interactive#events' }],
        },
      ],
    },
    form: { cta: 'Get a quote', first: ['build', 'hire', 'rescue'] },
  },
}

export const offerCount = (d: ServiceDivision) => d.groups.reduce((n, g) => n + g.offers.length, 0)
