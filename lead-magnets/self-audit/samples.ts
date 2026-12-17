import { scoreAudit, type AuditAnswers, type AuditResult } from '@/lib/lead-magnets/self-audit-score'
import type { EmailContent } from '@/lib/lead-magnets/types'
import { AREAS, QUESTIONS } from './questions'
import { email1, email2, email3, email4, email5 } from './emails'

/**
 * Sample answer sets for the local email preview (and the walkthrough): every variant of every step.
 * Not used in production.
 */

const allYes = (): AuditAnswers => Object.fromEntries([['takes_payments', 'yes'], ...QUESTIONS.map((q) => [q.id, 'yes'])])

export const SAMPLE_ANSWERS = {
  /** Red Security and Auth, yellow Cost. Weakest: Security (2 gaps, ahead of Auth's 1). */
  mixed: { ...allYes(), q01: 'no', q02: 'not_sure', q08: 'no', q23: 'not_sure' },
  /** Yellow only (Performance and Cost). Weakest: Performance (2 gaps vs 1). */
  soonOnly: { ...allYes(), q19: 'no', q21: 'not_sure', q22: 'no' },
  /** Every applicable area green; no payments. */
  allGreen: { ...allYes(), takes_payments: 'no' },
} satisfies Record<string, AuditAnswers>

const audit = (a: AuditAnswers): AuditResult => scoreAudit(a)

/** One red area in `area`, everything else green: drives the 8 weakest-area versions of email 2. */
function weakestIn(area: (typeof AREAS)[number]): AuditResult {
  const q = QUESTIONS.find((x) => x.area === area)!
  return audit({ ...allYes(), [q.id]: 'no' })
}

export const PREVIEW_EMAILS: ReadonlyArray<{ label: string; step: number; content: EmailContent }> = [
  { label: 'Email 1, report (red + yellow)', step: 1, content: email1(audit(SAMPLE_ANSWERS.mixed)) },
  { label: 'Email 1, report (fix soon only)', step: 1, content: email1(audit(SAMPLE_ANSWERS.soonOnly)) },
  { label: 'Email 1, all green', step: 1, content: email1(audit(SAMPLE_ANSWERS.allGreen)) },
  ...AREAS.map((a) => ({ label: `Email 2, weakest: ${a}`, step: 2, content: email2(weakestIn(a)) })),
  { label: 'Email 2, all green', step: 2, content: email2(audit(SAMPLE_ANSWERS.allGreen)) },
  { label: 'Email 3', step: 3, content: email3 },
  { label: 'Email 4, red', step: 4, content: email4(audit(SAMPLE_ANSWERS.mixed)) },
  { label: 'Email 4, no red', step: 4, content: email4(audit(SAMPLE_ANSWERS.soonOnly)) },
  { label: 'Email 5, red', step: 5, content: email5(audit(SAMPLE_ANSWERS.mixed)) },
  { label: 'Email 5, no red', step: 5, content: email5(audit(SAMPLE_ANSWERS.soonOnly)) },
]
