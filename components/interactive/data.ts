// All the words, lists, dates and links on /interactive. Edit here; no layout lives in this file.
// Plain module (no 'use client') so the page metadata and site search can import it too.
//
// Rules for this page (Chanel, 2026-12-15):
//  - Never invent stats, names, dates or testimonials. Unknown = null or a clearly open slot.
//  - Never mention payments, payouts or royalty percentages.
//  - Dates are ISO strings with a time zone, e.g. '2027-03-20T18:00:00-04:00'. While a date is
//    null the page says it has not been announced yet.

export const PROJECT_NAME = 'Stackd Interactive'
export const PITCH_LINE = 'Bring us your unfinished game. We help you get it finished and out into the world.'

export const AI_POLICY =
  'AI may be used as a tool here, always with human creative direction. When a game uses it, we say so.'

/** The page sections, in order. `id` is the #anchor. */
export const SECTIONS = [
  { id: 'top', label: 'Start' },
  { id: 'unfinished', label: 'Your unfinished game' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'ideas', label: 'Ideas' },
  { id: 'current-issue', label: 'Coming first' },
  { id: 'events', label: 'Events' },
  { id: 'pods-and-guilds', label: 'Pods and guilds' },
  { id: 'join', label: 'Community' },
  { id: 'faq', label: 'FAQ' },
] as const

/* ─── Your unfinished game ─────────────────────────────────────────── */

export const GOOD_FIT = [
  { name: 'Someone can play it', body: 'Rough is fine. One level or one working loop is enough.' },
  { name: 'It is yours', body: 'You made it, or everyone who did agrees to send it in.' },
  { name: 'The end is in sight', body: 'You can describe a small version that would feel finished.' },
  { name: 'You want to lead it', body: 'You stay in charge of your game. We help you get it done.' },
]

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
    name: 'Send it in',
    summary: 'Tell us about the game you started. It can be messy, missing art or stuck on one hard problem.',
    happens: ['Share a build or a video, if you have one', 'Say what works and what is left', 'Tell us where you got stuck'],
    result: 'Your game is in front of people who want to see it finished',
  },
  {
    name: 'First look',
    gate: 'Gate 1',
    summary: 'We play it, look at what is left and talk with you about what you want it to be.',
    happens: ['Find what is already fun', 'Check that the game and its art are yours to use', 'Reply by email, whatever the answer is'],
    result: 'Gate 1: is it fun, and can we realistically finish it together?',
  },
  {
    name: 'Make a plan',
    summary: 'We agree on the smallest version you would be proud to release, and what can wait.',
    happens: ['Write down what version one will not have', 'List the help you need', 'Put the agreement in writing before anyone starts'],
    result: 'A short list between you and the finish line',
  },
  {
    name: 'Build your pod',
    summary: 'You lead. A small team joins to fill the gaps, such as art, sound, code or design.',
    happens: ['Find people for the roles you are missing', 'Open a private Discord channel', 'Agree on who is doing what'],
    result: 'A team that wants your game to exist',
  },
  {
    name: 'Finish it',
    gate: 'Gate 2',
    summary: 'The pod works through the list. New ideas go on the next list, not this one.',
    happens: ['Finish the parts that matter most', 'Post a short weekly check-in: done, next, blocked', 'Call on guilds for QA, audio and more'],
    result: 'Gate 2: is it complete enough to test, polish and release?',
  },
  {
    name: 'Polish and playtest',
    gate: 'Release check',
    summary: 'No new features. Players try it, the pod fixes what they find, and the rough edges come off.',
    happens: ['Run community playtests', 'Fix bugs and confusing moments', 'Get the store page and trailer ready'],
    result: 'Release check: is it stable and ready for players? If not, it gets more time.',
  },
  {
    name: 'Release',
    summary: 'Your game goes out with the community behind it, so you do not launch alone.',
    happens: ['Publish the game', 'Celebrate with everyone who helped', 'Share what you learned with the next person'],
    result: 'A finished game with your name on it',
  },
]

/* ─── Current issue ────────────────────────────────────────────────── */

export const ISSUE: { name: string; releaseAt: string | null } = {
  name: 'Issue Zero',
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
  /** An open spot: the button signs people up for the gameathon instead of wishlisting. */
  join?: boolean
  /** Path under /public, e.g. '/interactive/my-game.jpg'. Null shows the drawn placeholder. */
  art: string | null
  artAlt?: string
}

export const GAMES: IssueGame[] = [
  { id: 'our-first', title: 'Our first game', description: 'Before we ask you to finish yours, we are finishing one of ours. We will share the process, including the parts that go wrong.', status: 'Made by our team', art: null },
  { id: 'slot-1', title: 'Your tiny game', description: 'Make something small at a gameathon. With your permission, it could be part of Issue Zero, and it stays yours.', status: 'Open spot', art: null, join: true },
  { id: 'slot-2', title: 'Your friend’s tiny game', description: 'Bring someone. Teams are welcome, and first games are too.', status: 'Open spot', art: null, join: true },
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
    intro: 'A pod is a small team that gets one game finished. The person who brought the game usually leads it.',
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

/* ─── Ideas and pitch night ──────────────────────────────────────────────────── */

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
  { id: 'gameathon', name: 'Community gameathon', type: 'Gameathon', at: null, where: 'Online', body: 'Our version of a game jam. Get a theme, make something tiny and share it. Beginners are welcome.' },
  { id: 'playtest', name: 'Open playtest', type: 'Playtest', at: null, where: 'Online', body: 'Play early builds and tell the people making them what you think.' },
  { id: 'demo-night', name: 'Demo night', type: 'Community', at: null, where: 'Online, in the Discord', body: 'Show what you have so far, finished or not, and get reactions from players.' },
  { id: 'pitch-night', name: 'Pitch night', type: 'Community', at: PITCH_NIGHT.at, where: PITCH_NIGHT.where, body: 'Hear new game ideas, ask questions and cheer people on.' },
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
  { q: 'How unfinished is too unfinished?', a: 'If someone can play part of it, send it in. It can be ugly, buggy or one level long. If it is still an idea, use the ideas form instead.' },
  { q: 'Do I keep my game?', a: 'Yes. Sending it to us does not give us any ownership of it. If we work on it together, everything is agreed in writing first.' },
  { q: 'Will you take every game?', a: 'No. We are starting small, with one game at a time, so each one gets real attention. We read everything and reply by email.' },
  { q: 'What happens to my idea if I send one?', a: 'It might become a gameathon theme or a quick prototype, or you could bring it to a pitch night. We cannot promise to build it, so please do not send anything you need to keep secret. Other people may have similar ideas.' },
  { q: 'Do I need experience?', a: 'No. You need curiosity, a bit of steady time, and the willingness to finish something with other people.' },
  { q: 'How old do I need to be?', a: 'You need to be 18 or older to send in a game or idea, join a gameathon, or join a pod or guild.' },
  { q: 'I am not a programmer. Is there a place for me?', a: 'Yes. Pods need artists, designers and leads, and guilds need people for QA, audio, marketing, funding and ops.' },
  { q: 'What is a gameathon?', a: 'It is our version of a game jam. You get a theme and make something playable in a short time, alone or with a team. Dates will be posted in the events section.' },
  { q: 'What is Issue Zero?', a: 'A free collection of small games made by the community at our gameathons. Everyone keeps their own game, and nothing is included without permission.' },
  { q: 'What happens at a gate?', a: 'A gate is an honest checkpoint. The game passes, gets a smaller scope, pauses or stops. Stopping early is not failing: it frees people to join something that is working.' },
  { q: 'How long does it take to finish a game?', a: 'It depends on what is left. We look for games that could be finished in about three months.' },
  { q: 'Can I join without bringing a game?', a: 'Yes. Use any "I can help" button to tell us what you like to make, or come to a gameathon.' },
  { q: 'Do you use AI?', a: AI_POLICY },
  { q: 'I just want to play. What should I do?', a: 'Suggest an idea, come to a playtest, or join the email list. We will tell you when there is something to play.' },
]
