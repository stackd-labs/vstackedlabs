import type { EmailContent } from '@/lib/lead-magnets/types'
import { email1, email2, email3, email4, email5 } from './emails'

// Every version of every Starter Kit email, for the local preview route (?m=starter-kit&i=0..n) and
// the walkthrough. Email 4's two versions are spelled out so nothing depends on the live link.

export const STARTER_KIT_PREVIEWS: { label: string; step: number; content: EmailContent }[] = [
  { label: 'Email 1: the kit', step: 1, content: email1 },
  { label: "Email 2: 12 signs a job offer isn't real", step: 2, content: email2 },
  { label: 'Email 3: how levels work', step: 3, content: email3 },
  { label: 'Email 4, Excel waitlist link set (version A)', step: 4, content: email4(true) },
  { label: 'Email 4, Excel waitlist link not set (version B)', step: 4, content: email4(false) },
  { label: "Email 5: you're not doing this alone", step: 5, content: email5 },
]
