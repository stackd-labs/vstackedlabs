// Every form on /interactive. Shared by the browser form (InteractiveForm.tsx) and the server
// action (app/actions/interactive.ts) so the fields and the length caps never drift.

export type Topic = 'unfinished' | 'pitch' | 'help' | 'wishlist' | 'event' | 'sponsor' | 'updates'

export interface Field {
  key: string
  label: string
  type: 'text' | 'email' | 'url' | 'long'
  max: number
  optional?: boolean
  placeholder?: string
}

export interface FormDef {
  title: string
  intro: string
  submit: string
  done: string
  fields: Field[]
  /** Ask permission to send updates. Required before sending when present. */
  consent?: boolean
}

export const INTERACTIVE_CONSENT_TEXT =
  'I agree that Stackd Studios AI may email me about Stackd Interactive. I can unsubscribe any time.'

const NAME: Field = { key: 'name', label: 'Name', type: 'text', max: 100, placeholder: 'Your name' }
const EMAIL: Field = { key: 'email', label: 'Email', type: 'email', max: 254, placeholder: 'you@example.com' }

export const FORMS: Record<Topic, FormDef> = {
  unfinished: {
    title: 'Send us your game',
    intro: 'Rough is fine. Your game stays yours, and sending it does not commit you to anything. You need to be 18 or older.',
    submit: 'Send my game',
    done: 'Your game is in. We will take a look and reply by email.',
    fields: [
      NAME,
      EMAIL,
      { key: 'gameTitle', label: 'Game title', type: 'text', max: 120, placeholder: 'A working title is fine' },
      { key: 'platform', label: 'What is it made in?', type: 'text', max: 120, optional: true, placeholder: 'Unity, Godot, Roblox, browser...' },
      { key: 'link', label: 'Link to a build or a video', type: 'url', max: 500, optional: true, placeholder: 'https://' },
      { key: 'works', label: 'What works today, and what is left?', type: 'long', max: 2000, placeholder: 'What can someone play right now? What would make it feel finished?' },
      { key: 'stuck', label: 'Where did you get stuck?', type: 'long', max: 1500, optional: true, placeholder: 'Art, a bug, time, motivation, not sure what to cut...' },
      { key: 'others', label: 'Did anyone else work on it?', type: 'text', max: 300, optional: true, placeholder: 'Just me, or me and two friends' },
    ],
  },
  pitch: {
    title: 'Send your idea',
    intro: 'Short is good, and you do not need to know how to make it. You need to be 18 or older.',
    submit: 'Send my idea',
    done: 'Your idea is in. Thank you. We read every one and will reply by email.',
    fields: [
      NAME,
      EMAIL,
      { key: 'gameTitle', label: 'What would you call it?', type: 'text', max: 120, placeholder: 'A working title is fine' },
      { key: 'platform', label: 'Where would people play it?', type: 'text', max: 120, optional: true, placeholder: 'Roblox, browser, PC, not sure...' },
      { key: 'pitch', label: 'The idea', type: 'long', max: 2000, placeholder: 'Who is the player, what do they do, and why is it fun?' },
      { key: 'roles', label: 'Would you want to help make it?', type: 'text', max: 300, optional: true, placeholder: 'Yes, I can draw. Or no, I just want to play it.' },
      { key: 'link', label: 'Link to art, a doc or a prototype', type: 'url', max: 500, optional: true, placeholder: 'https://' },
    ],
  },
  help: {
    title: 'I can help',
    intro: 'Tell us a little about yourself and we will find a good place for you. You need to be 18 or older to join.',
    submit: 'Raise my hand',
    done: 'Thank you for raising your hand. We will email you about where you could fit.',
    fields: [
      NAME,
      EMAIL,
      { key: 'portfolio', label: 'Link to your work', type: 'url', max: 500, optional: true, placeholder: 'https://' },
      { key: 'about', label: 'What would you like to work on?', type: 'long', max: 1500, optional: true, placeholder: 'Skills, interests, what you want to learn...' },
    ],
  },
  wishlist: {
    title: 'Add to my wishlist',
    intro: 'We will email you when there is news about this game.',
    submit: 'Wishlist it',
    done: 'It is on your wishlist. We will email you when there is news.',
    fields: [EMAIL],
    consent: true,
  },
  event: {
    title: 'Save me a spot',
    intro: 'Leave your details and we will send the date and how to join.',
    submit: 'Sign me up',
    done: 'You are on the list. We will email you the details.',
    fields: [NAME, EMAIL],
    consent: true,
  },
  sponsor: {
    title: 'Sponsor or partner with us',
    intro: 'Tell us who you are and what you have in mind.',
    submit: 'Start the conversation',
    done: 'Thank you. A real person will reply by email.',
    fields: [
      NAME,
      EMAIL,
      { key: 'company', label: 'Organization', type: 'text', max: 200 },
      { key: 'message', label: 'What would you like to support?', type: 'long', max: 2000, placeholder: 'A gameathon, an event, tools for the pods...' },
    ],
  },
  updates: {
    title: 'Get updates by email',
    intro: 'New games and event dates. No spam.',
    submit: 'Keep me posted',
    done: 'You are on the list. Welcome.',
    fields: [EMAIL],
    consent: true,
  },
}

export const isTopic = (v: unknown): v is Topic => typeof v === 'string' && Object.hasOwn(FORMS, v)
