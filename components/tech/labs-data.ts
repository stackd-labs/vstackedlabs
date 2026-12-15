// Stackd Labs content, shared by the /labs page and the site assistant's knowledge base.
// Plain module (no 'use client') so server code can import it.
// Featured products: Business Brain and Stackd Interactive. In-development projects are listed by
// NAME ONLY (Chanel, 2026-10-07). Never list client work or internal tools (Stackd Dash, Command
// Center, team-tracker, the outreach system).

export interface LabsProduct {
  id: string
  name: string
  kind: string
  status: string
  pitch: string
  body: string
  stepsLabel: string
  steps: { label: string; body: string }[]
  tagsLabel: string
  tags: string[]
  cta: string
  interest: string
  /** The product's own page, when it has one. */
  href?: string
}

export const PRODUCTS: LabsProduct[] = [
  {
    id: 'business-brain',
    name: 'Business Brain',
    kind: 'AI knowledge system',
    status: 'Live',
    pitch: 'Your staff. Smarter. Around the clock.',
    body: 'We collect your operational docs and build a private knowledge system your team can ask anything, any time. No installs, no logins, no training.',
    stepsLabel: 'How it works',
    steps: [
      { label: 'Collect', body: 'Handbooks, SOPs, menus, forms, vendor contacts and training guides.' },
      { label: 'Build', body: 'A private knowledge system trained only on your business.' },
      { label: 'Deploy', body: 'Your team gets one simple chat link.' },
      { label: 'Maintain', body: 'We review and update it monthly as your business changes.' },
    ],
    tagsLabel: 'Built for',
    tags: ['Restaurants', 'Gyms', 'Salons and spas', 'Retail', 'Hotels', 'Medical and dental offices'],
    cta: 'Ask about Business Brain',
    interest: 'Business Brain',
  },
  {
    id: 'stackd-interactive',
    name: 'Stackd Interactive',
    kind: 'Game publishing collective',
    status: 'Open for pitches',
    pitch: 'Make games together. Publish them together.',
    body: 'Our games side, with its own name and its own community. Small teams called pods each make a game over about 12 weeks, and every game in the season is released together as one issue.',
    stepsLabel: 'How it works',
    steps: [
      { label: 'Pitch', body: 'Anyone can bring an idea. Every pitch gets written feedback.' },
      { label: 'Team up', body: 'Chosen games get a pod of 4 to 6 people, with guilds to help.' },
      { label: 'Build', body: 'Prototype, playtest and polish, with two checkpoints on the way.' },
      { label: 'Publish', body: 'All the games go out together on release day.' },
    ],
    tagsLabel: 'Who it is for',
    tags: ['Developers', 'Artists', 'Designers', 'Audio', 'QA', 'Players', 'Event sponsors'],
    cta: 'Ask about Interactive',
    interest: 'Stackd Interactive',
    href: '/interactive',
  },
]

export const IN_DEV: { group: string; items: { name: string; kind: string }[] }[] = [
  {
    group: 'Games',
    items: [
      { name: 'Paws & Care', kind: 'Vet clinic management sim' },
      { name: 'Cruise Ship Manager', kind: 'Cruise line management sim' },
      { name: 'Apartment Idle', kind: 'Cozy property management game' },
      { name: 'Train Run!', kind: 'Roblox endless runner' },
      { name: 'Table Ready', kind: 'Roblox restaurant host game' },
      { name: 'Speed Escape', kind: 'Roblox speed escape game' },
    ],
  },
  {
    group: 'Apps and SaaS',
    items: [
      { name: 'RinkSync', kind: 'Studio software for skating coaches' },
      { name: 'TeamChat', kind: 'Team messaging app' },
      { name: 'Memo', kind: 'Conversational money tracker' },
      { name: 'FlowCore', kind: 'Client operations for small businesses' },
      { name: 'Socio', kind: 'Creator and brand collaboration platform' },
      { name: 'ViceGrid', kind: 'Gaming companion platform' },
    ],
  },
  {
    group: 'Ecosystem and AI',
    items: [
      { name: 'Build Hub', kind: 'Builder reputation platform' },
      { name: 'Stackd Marketplace', kind: 'Work marketplace for gigs, projects and jobs' },
      { name: 'Stackd Content Engine', kind: 'AI video and content pipeline' },
    ],
  },
]

export const STAGES = ['Idea', 'Research', 'Validating', 'Prototype', 'MVP', 'Beta', 'Live']
