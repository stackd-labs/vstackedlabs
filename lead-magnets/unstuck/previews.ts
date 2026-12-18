import type { EmailContent } from '@/lib/lead-magnets/types'
import type { FoundingSwitches } from '../free-look/switches'
import { email1, email2, email3, email4, email5 } from './emails'
import type { WeeklyLive } from './kit'

// Every version of every Unstuck Kit email, for the local preview route (?m=unstuck&i=0..n) and the
// walkthrough. The switch values are spelled out so nothing depends on the live config.

const LIVE: WeeklyLive = { day: 'Thursday', time: '7pm ET' }
const CLOSED: FoundingSwitches = { spots: null, turnaround: null, claimsOpen: false, spotsFull: false }
const OPEN: FoundingSwitches = { spots: null, turnaround: null, claimsOpen: true, spotsFull: false }
const FULL: FoundingSwitches = { spots: 30, turnaround: null, claimsOpen: true, spotsFull: true }

export const UNSTUCK_PREVIEWS: { label: string; step: number; content: EmailContent }[] = [
  { label: 'Email 1: the kit', step: 1, content: email1 },
  { label: 'Email 2: read the error', step: 2, content: email2 },
  { label: 'Email 3: how to ask', step: 3, content: email3 },
  { label: 'Email 4, weekly live not set (version B)', step: 4, content: email4(null) },
  { label: 'Email 4, weekly live set, e.g. Thursday 7pm ET (version A)', step: 4, content: email4(LIVE) },
  { label: 'Email 5, free look claims open (free look version)', step: 5, content: email5(OPEN) },
  { label: 'Email 5, free look claims not open yet (Rescue version)', step: 5, content: email5(CLOSED) },
  { label: 'Email 5, founding spots full (Rescue version)', step: 5, content: email5(FULL) },
]
