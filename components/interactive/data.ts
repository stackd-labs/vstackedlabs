// All the words, lists, dates and links on /interactive. Edit here; no layout lives in this file.
// Plain module (no 'use client') so the page metadata and site search can import it too.
//
// Rules for this page (Chanel, 2026-12-15):
//  - Never invent stats, names, dates or testimonials. Unknown = null or a clearly open slot.
//  - Never mention payments, payouts or royalty percentages.
//  - Dates are ISO strings with a time zone, e.g. '2027-03-20T18:00:00-04:00'. While a date is
//    null the page says it has not been announced yet.

export const PROJECT_NAME = 'Stackd Interactive'
export const PITCH_LINE = 'We team up in small pods, make games together, and publish them together.'

export const AI_POLICY =
  'AI may be used as a tool here, always with human creative direction. When a game uses it, we say so.'

/** The page sections, in order. `id` is the #anchor. */
export const SECTIONS = [
  { id: 'top', label: 'Start' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'current-issue', label: 'Current issue' },
  { id: 'pods-and-guilds', label: 'Pods and guilds' },
  { id: 'pitch-night', label: 'Pitch night' },
  { id: 'events', label: 'Events' },
  { id: 'join', label: 'Community' },
  { id: 'faq', label: 'FAQ' },
] as const

/* ─── How it works ─────────────────────────────────────────────────── */

export interface FlowStep {
  name: string
  gate?: string
  summary: string
  happens: string[]
  result: string
}

export const FLOW: FlowStep[] = [
  {
    name: 'Pitch',
    summary: 'Anyone can bring an idea. You do not need a finished design, just a game you can explain clearly.',
    happens: ['Send a one-page pitch and the roles you need', 'Get feedback from the community', 'Present it at pitch night'],
    result: 'A clear pitch people can react to',
  },
  {
    name: 'Greenlight',
    summary: 'Curators score every pitch against the same public scorecard, so everyone knows what is being looked for.',
    happens: ['Pitches are scored on the scorecard', 'The games for the issue are chosen', 'Every pitch gets written feedback and can come back'],
    result: 'The lineup for the next issue',
  },
  {
    name: 'Pod formation',
    summary: 'Each chosen game gets its own pod of 4 to 6 people covering lead, engineering, art and design.',
    happens: ['Contributors raise a hand for a game', 'Pods are matched by role and interest', 'Each pod gets its own private Discord channel'],
    result: 'A team with clear roles',
  },
  {
    name: 'Prototype',
    gate: 'Gate 1',
    summary: 'Build the smallest version that proves the idea is fun. Rough art is fine. Boring is not.',
    happens: ['Build the core loop first', 'Put it in front of other pods', 'Cut what is not working'],
    result: 'Gate 1: is it fun enough to keep building? The game passes, gets a smaller scope, pauses or stops.',
  },
  {
    name: 'Production',
    gate: 'Gate 2',
    summary: 'The pod turns the prototype into a full game, with guilds stepping in where help is needed.',
    happens: ['Build levels, art, sound and systems', 'Post a short weekly check-in: done, next, blocked', 'Call on guilds for QA, audio and more'],
    result: 'Gate 2: is it complete enough to test, polish and release? Same four answers: pass, rescope, pause or stop.',
  },
  {
    name: 'Polish and playtest',
    gate: 'Release check',
    summary: 'No new features. Players try it, the pod fixes what they find, and the rough edges come off.',
    happens: ['Run community playtests', 'Fix bugs and confusing moments', 'Get the store page and trailer ready'],
    result: 'Release check: is it stable and ready for players? If not, it waits for a later issue.',
  },
  {
    name: 'Release',
    summary: 'The games that are ready come out together as one issue, so no pod launches alone. The others wait for a later issue.',
    happens: ['Publish the games that are ready', 'Celebrate with the community', 'Look back, share lessons, pitch again'],
    result: 'A published game with your name on it',
  },
]

/* ─── Current issue ────────────────────────────────────────────────── */

export const ISSUE: { name: string; releaseAt: string | null } = {
  name: 'The first issue',
  releaseAt: null,
}

export interface IssueGame {
  id: string
  /** Null while the slot has no greenlit game. */
  title: string | null
  description: string
  status: string
  /** The game's store page. When set, Wishlist goes there instead of our email list. */
  storeUrl?: string
  /** Path under /public, e.g. '/interactive/my-game.jpg'. Null shows the drawn placeholder. */
  art: string | null
  artAlt?: string
}

export const GAMES: IssueGame[] = [
  { id: 'slot-1', title: null, description: 'This spot is waiting for a greenlit pitch. Its title, art and story will appear here.', status: 'Open for pitches', art: null },
  { id: 'slot-2', title: null, description: 'This spot is waiting for a greenlit pitch. Its title, art and story will appear here.', status: 'Open for pitches', art: null },
  { id: 'slot-3', title: null, description: 'This spot is waiting for a greenlit pitch. Its title, art and story will appear here.', status: 'Open for pitches', art: null },
]

/* ─── Pods and guilds ──────────────────────────────────────────────── */

export interface Role {
  name: string
  body: string
  goodFit: string
}

export const ROLE_TABS: { id: string; label: string; intro: string; roles: Role[] }[] = [
  {
    id: 'pods',
    label: 'Pod roles',
    intro: 'A pod is 4 to 6 people building one game together, from prototype to release.',
    roles: [
      { name: 'Lead', body: 'Keeps the game pointed in one direction and the pod moving.', goodFit: 'You like planning, deciding and unblocking people.' },
      { name: 'Engineer', body: 'Builds the systems, controls and tools that make it playable.', goodFit: 'You write code, or you are learning to.' },
      { name: 'Artist', body: 'Creates the characters, worlds, interface and overall look.', goodFit: 'You draw, model, animate or design screens.' },
      { name: 'Designer', body: 'Shapes the rules, levels and pacing so it stays fun.', goodFit: 'You think about why games feel good.' },
    ],
  },
  {
    id: 'guilds',
    label: 'Guilds',
    intro: 'Guilds are specialists who help every pod, so no team has to do everything alone.',
    roles: [
      { name: 'QA', body: 'Plays early builds, finds what breaks, and writes it up clearly.', goodFit: 'You notice the things others miss.' },
      { name: 'Audio', body: 'Makes the music, sound effects and voice that bring a game to life.', goodFit: 'You compose, record or mix.' },
      { name: 'Marketing', body: 'Helps players find each game with trailers, posts and store pages.', goodFit: 'You write, edit video or run social accounts.' },
      { name: 'Funding', body: 'Finds sponsors, grants and partners for the community.', goodFit: 'You like relationships and proposals.' },
      { name: 'Ops', body: 'Runs schedules, events and the tools everyone depends on.', goodFit: 'You keep things organized.' },
    ],
  },
]

/* ─── Pitch night ──────────────────────────────────────────────────── */

export const PITCH_NIGHT: { at: string | null; where: string } = { at: null, where: 'Online, in the Discord' }

// The same eight criteria curators score in the portal (lib/words.ts there) and the handbook uses. Change all three together.
export const SCORECARD = [
  { name: 'Scope', question: 'Can a pod of 4 to 6 people finish this in about 12 weeks?', tip: 'Name the smallest version you would be proud to release.' },
  { name: 'Core idea', question: 'Is the main thing you do clear and worth doing again?', tip: 'Try one sentence: you are a ___ who must ___ before ___.' },
  { name: 'Prototype potential', question: 'Could a rough version prove it is fun?', tip: 'Say what we could play and test within the first 3 weeks.' },
  { name: 'Team readiness', question: 'Are you ready to lead, and are the roles clear?', tip: 'Say which roles you need, what you bring, and how much time you have each week.' },
  { name: 'Audience clarity', question: 'Do we know who this is for?', tip: 'Name a game they love and say what yours does differently.' },
  { name: 'Fit for the issue', question: 'Does it sit well with the other games in the issue?', tip: 'Variety helps. Point to the one thing that makes yours stand out.' },
  { name: 'IP and asset cleanliness', question: 'Is everything original, licensed or clearly planned?', tip: 'List any art, music, fonts or code you did not make, and its license.' },
  { name: 'Content standards', question: 'Is it something we are happy to publish?', tip: 'Nothing hateful or exploitative. If a theme is sensitive, say how you will handle it.' },
]

/* ─── Events ───────────────────────────────────────────────────────── */

export const EVENTS: { id: string; name: string; type: string; at: string | null; where: string; body: string }[] = [
  { id: 'pitch-night', name: 'Pitch night', type: 'Community', at: PITCH_NIGHT.at, where: PITCH_NIGHT.where, body: 'Hear new game ideas, ask questions and cheer people on.' },
  { id: 'demo-night', name: 'Demo night', type: 'Community', at: null, where: 'Online, in the Discord', body: 'Pods show what they have so far and get reactions from players.' },
  { id: 'gameathon', name: 'Community gameathon', type: 'Gameathon', at: null, where: 'Location to be announced', body: 'Much like a hackathon, but for games. Form a team, get a theme and make something playable.' },
  { id: 'playtest', name: 'Open playtest', type: 'Playtest', at: null, where: 'Online', body: 'Play early builds from the pods and tell them what you think.' },
]

/* Devlog and Contributors are OFF the page (Chanel, 2026-12-15). Components and data kept for later. */

/* ─── Devlog ───────────────────────────────────────────────────────── */

/** The YouTube channel link. Null hides the subscribe link and offers email instead. */
export const YOUTUBE_CHANNEL_URL: string | null = null

/** youtubeId is the part after watch?v= (or /shorts/). Null shows a "not out yet" frame. */
export const EPISODES: { id: string; title: string; body: string; youtubeId: string | null }[] = [
  { id: 'ep-1', title: 'Episode 1', body: 'Meet the project and how an issue comes together.', youtubeId: null },
  { id: 'ep-2', title: 'Episode 2', body: 'Inside the first pitch night.', youtubeId: null },
]
export const CLIPS: { id: string; title: string; youtubeId: string | null }[] = [
  { id: 'clip-1', title: 'Clip 1', youtubeId: null },
  { id: 'clip-2', title: 'Clip 2', youtubeId: null },
  { id: 'clip-3', title: 'Clip 3', youtubeId: null },
]

/* ─── Contributors ─────────────────────────────────────────────────── */

export interface Contributor {
  id: string
  /** Null while the spot is open. Only add real people who said yes to being listed. */
  name: string | null
  role: string
  bio: string
  photo: string | null
  links: { label: string; href: string }[]
}

const open = (id: string, role: string): Contributor => ({
  id,
  name: null,
  role,
  bio: 'This could be you. Your profile will show a short bio, the games you worked on and links to your portfolio.',
  photo: null,
  links: [],
})

export const CONTRIBUTORS: Contributor[] = [
  open('c-1', 'Lead'),
  open('c-2', 'Engineer'),
  open('c-3', 'Artist'),
  open('c-4', 'Designer'),
  open('c-5', 'Audio'),
  open('c-6', 'QA'),
]

/* ─── FAQ ──────────────────────────────────────────────────────────── */

export const FAQ = [
  { q: 'Do I need experience?', a: 'No. This is built for new developers and creators. You need curiosity, a bit of steady time, and the willingness to finish something with other people.' },
  { q: 'How old do I need to be?', a: 'You need to be 18 or older to pitch a game or join a pod or guild, because contributors sign an agreement before they start.' },
  { q: 'I am not a programmer. Is there a place for me?', a: 'Yes. Pods need artists, designers and leads, and guilds need people for QA, audio, marketing, funding and ops.' },
  { q: 'What is an issue?', a: 'An issue is a season of games released together, like a magazine. Each pod makes its own game. The games that are ready come out side by side, and the others wait for a later issue.' },
  { q: 'What is a gameathon?', a: 'It is much like a hackathon, but for games. You form a team, get a theme and make something playable. Dates will be posted in the events section.' },
  { q: 'What happens at a gate?', a: 'A gate is an honest checkpoint. The game passes, gets a smaller scope, pauses or stops. Stopping early is not failing: it frees people to join something that is working.' },
  { q: 'How do pods work together?', a: 'Online, on your own schedule. Each pod has a private Discord channel and posts a short weekly check-in with what is done, what is next and what is blocked.' },
  { q: 'How long does it take?', a: 'About 12 weeks from pitch to release, with two checkpoints along the way: Gate 1 after the prototype and Gate 2 after production. A final release check comes after testing and polish.' },
  { q: 'Can I join without pitching a game?', a: 'Yes. Most people join a pod or a guild to help build someone else’s idea. Use any "I can help" button to raise your hand.' },
  { q: 'What happens if my pitch is not chosen?', a: 'You get written feedback based on the scorecard, and you can improve it and pitch again. You can also join another pod in the meantime.' },
  { q: 'Do you use AI?', a: AI_POLICY },
  { q: 'I just want to play. What should I do?', a: 'Wishlist a game in the current issue or join the email list. We will tell you when there is something to play.' },
]
