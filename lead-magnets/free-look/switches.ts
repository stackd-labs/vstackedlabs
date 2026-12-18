/**
 * The founding-member free look switches. Their values live in config.ts (FOUNDING): the one place
 * to change them. Pages read them at build/request time, emails at send time.
 */
export interface FoundingSwitches {
  /** How many founding free looks there are. null = not confirmed: no number is shown anywhere. */
  spots: number | null
  /** How long a summary usually takes, e.g. '3 business days'. null = the turnaround line is hidden. */
  turnaround: string | null
  /** false = the page and emails say "We'll email you as soon as founding spots open". */
  claimsOpen: boolean
  /** true = the "Founding spots are full" version: no form, sample ungated, email 2 version C. */
  spotsFull: boolean
}

/** Copy that depends on the switches. Never returns "null", "TBC" or a made-up value. */
export function underButton(sw: FoundingSwitches): string {
  return sw.spots ? `The sample is free to see. Free looks are for the first ${sw.spots} founding members.` : 'The sample is free to see. Free looks are for founding members.'
}

export function spotsLine(sw: FoundingSwitches): string | null {
  return sw.spots ? `Free looks are for the first ${sw.spots} founding members.` : null
}

export function turnaroundLine(sw: FoundingSwitches): string | null {
  const t = sw.turnaround?.trim()
  return t ? `Summaries usually come back within ${t}.` : null
}

/** Which version of the claim copy shows: open, not open yet, or full. Full wins. */
export function claimState(sw: FoundingSwitches): 'open' | 'closed' | 'full' {
  return sw.spotsFull ? 'full' : sw.claimsOpen ? 'open' : 'closed'
}
