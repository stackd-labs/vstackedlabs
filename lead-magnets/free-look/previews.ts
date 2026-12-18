import type { EmailContent } from '@/lib/lead-magnets/types'
import { email1, email2, email3, email4, spotsOpen } from './emails'
import type { FoundingSwitches } from './switches'

// Every version of every free look email, for the local preview route (?m=free-look&i=0..n) and
// the walkthrough. Switch combinations are spelled out so nothing depends on the live config.

const CLOSED: FoundingSwitches = { spots: null, turnaround: null, claimsOpen: false, spotsFull: false }
const OPEN: FoundingSwitches = { spots: null, turnaround: null, claimsOpen: true, spotsFull: false }
const OPEN_SET: FoundingSwitches = { spots: 30, turnaround: '3 business days', claimsOpen: true, spotsFull: false }
const FULL: FoundingSwitches = { spots: 30, turnaround: '3 business days', claimsOpen: true, spotsFull: true }

export const FREE_LOOK_PREVIEWS: { label: string; step: number; content: EmailContent }[] = [
  { label: 'Email 1: the sample', step: 1, content: email1 },
  { label: 'Email 2, claims not open yet (version B)', step: 2, content: email2(CLOSED) },
  { label: 'Email 2, claims open, no spots or turnaround set (version A)', step: 2, content: email2(OPEN) },
  { label: 'Email 2, claims open, 30 spots and 3 business days (version A)', step: 2, content: email2(OPEN_SET) },
  { label: 'Email 2, spots full (version C)', step: 2, content: email2(FULL) },
  { label: 'Email 3: other founding perks', step: 3, content: email3(CLOSED) },
  { label: 'Email 3, spots full', step: 3, content: email3(FULL) },
  { label: 'Email 4: after the free look', step: 4, content: email4(CLOSED) },
  { label: 'Email 4, spots full', step: 4, content: email4(FULL) },
  { label: 'Spots are open, no spots or turnaround set', step: 5, content: spotsOpen(OPEN)! },
  { label: 'Spots are open, 30 spots and 3 business days', step: 5, content: spotsOpen(OPEN_SET)! },
]
