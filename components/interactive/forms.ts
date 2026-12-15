// Every form on /interactive. Shared by the browser form (InteractiveForm.tsx) and the server
// action (app/actions/interactive.ts) so the fields and the length caps never drift.

export type Topic = 'pitch' | 'help' | 'wishlist' | 'event' | 'sponsor' | 'updates'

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
  pitch: {
    title: 'Pitch a game',
    intro: 'Short is good. You can explain the rest on pitch night. You need to be 18 or older to pitch.',
    submit: 'Send my pitch',
    done: 'Your pitch is in. We will reply by email with what happens next.',
    fields: [
      NAME,
      EMAIL,
      { key: 'gameTitle', label: 'Game title', type: 'text', max: 120, placeholder: 'A working title is fine' },
      { key: 'platform', label: 'Where would people play it?', type: 'text', max: 120, optional: true, placeholder: 'Roblox, browser, PC, not sure...' },
      { key: 'pitch', label: 'The idea', type: 'long', max: 2000, placeholder: 'Who is the player, what do they do, and why is it fun?' },
      { key: 'roles', label: 'Roles you need', type: 'text', max: 300, optional: true, placeholder: 'Engineer, artist, audio...' },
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
