import { AREA_NAMES, AREAS, PAYMENTS_GATE, QUESTIONS, type AreaId, type Question } from '../../lead-magnets/self-audit/questions'

/**
 * Scoring for the 8-Check Self-Audit. One pure function, used by the quiz page (to show the result
 * right away) and by the server (which recalculates from the raw answers and never trusts statuses
 * sent from the browser). Tests: test/self-audit-score.test.ts.
 *
 * No percentages or made-up scores, just statuses:
 *   red    FIX BEFORE LAUNCH  any critical question answered No or Not sure
 *   yellow FIX SOON           no red, but a soon question answered No or Not sure
 *   green  LOOKS GOOD         everything Yes
 *   na     NOT APPLICABLE     Payments only, when the app takes no payments
 *
 * "Not sure" counts as a gap on purpose: if you can't confirm it, it isn't checked yet.
 */

export type Answer = 'yes' | 'no' | 'not_sure'
export type AreaStatus = 'red' | 'yellow' | 'green' | 'na'

/** What the page sends and the database stores: { takes_payments: 'yes'|'no', q01: 'yes'|'no'|'not_sure', ... } */
export type AuditAnswers = Record<string, string>

export interface Gap {
  question: Question
  answer: 'no' | 'not_sure'
}

export interface AreaResult {
  area: AreaId
  name: string
  status: AreaStatus
  /** Questions answered Yes, out of `total` (0 of 0 when not applicable). */
  checked: number
  total: number
  gaps: Gap[]
}

export interface AuditResult {
  /** In the fixed order: Security, Database, Auth, Payments, APIs, Deploys, Performance, Cost. */
  areas: AreaResult[]
  /** null when every applicable area looks good. */
  weakest: AreaId | null
  redCount: number
  yellowCount: number
  /** 8, or 7 when Payments is not applicable. */
  applicableCount: number
}

export const STATUS_LABELS: Record<AreaStatus, string> = {
  red: 'FIX BEFORE LAUNCH',
  yellow: 'FIX SOON',
  green: 'LOOKS GOOD',
  na: 'NOT APPLICABLE',
}

const ANSWERS: readonly string[] = ['yes', 'no', 'not_sure']
const RANK: Record<AreaStatus, number> = { red: 0, yellow: 1, green: 2, na: 3 }

export function takesPayments(answers: AuditAnswers): boolean {
  return answers[PAYMENTS_GATE.id] !== 'no'
}

/** The questions this person has to answer (Payments' three drop out when they take no payments). */
export function requiredQuestions(answers: AuditAnswers): readonly Question[] {
  return takesPayments(answers) ? QUESTIONS : QUESTIONS.filter((q) => q.area !== 'payments')
}

/**
 * Keeps only known keys with allowed values, so whatever the browser sent, what gets stored is the
 * 25 known answers and nothing else. Returns null when anything required is missing or invalid.
 */
export function cleanAnswers(raw: unknown): AuditAnswers | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const src = raw as Record<string, unknown>
  const gate = src[PAYMENTS_GATE.id]
  if (gate !== 'yes' && gate !== 'no') return null
  const out: AuditAnswers = { [PAYMENTS_GATE.id]: gate }
  for (const q of requiredQuestions(out)) {
    const a = src[q.id]
    if (typeof a !== 'string' || !ANSWERS.includes(a)) return null
    out[q.id] = a
  }
  return out
}

/** Scores answers that passed cleanAnswers(). Pure: same answers in, same result out. */
export function scoreAudit(answers: AuditAnswers): AuditResult {
  const payments = takesPayments(answers)
  const areas: AreaResult[] = AREAS.map((area) => {
    const qs = QUESTIONS.filter((q) => q.area === area)
    if (area === 'payments' && !payments) return { area, name: AREA_NAMES[area], status: 'na', checked: 0, total: 0, gaps: [] }
    const gaps: Gap[] = []
    for (const q of qs) {
      const a = answers[q.id]
      if (a !== 'yes') gaps.push({ question: q, answer: a === 'no' ? 'no' : 'not_sure' })
    }
    const status: AreaStatus = gaps.some((g) => g.question.severity === 'critical') ? 'red' : gaps.length ? 'yellow' : 'green'
    return { area, name: AREA_NAMES[area], status, checked: qs.length - gaps.length, total: qs.length, gaps }
  })

  // Weakest: worst status first, then the most No / Not sure answers, then the fixed area order
  // (sort is stable and `areas` is already in that order).
  const candidates = areas.filter((a) => a.status === 'red' || a.status === 'yellow')
  const weakest = [...candidates].sort((a, b) => RANK[a.status] - RANK[b.status] || b.gaps.length - a.gaps.length)[0]

  return {
    areas,
    weakest: weakest ? weakest.area : null,
    redCount: areas.filter((a) => a.status === 'red').length,
    yellowCount: areas.filter((a) => a.status === 'yellow').length,
    applicableCount: areas.filter((a) => a.status !== 'na').length,
  }
}

/** { security: 'red', database: 'green', ... } as stored in area_statuses and site_intake answers. */
export function statusMap(result: AuditResult): Record<AreaId, AreaStatus> {
  return Object.fromEntries(result.areas.map((a) => [a.area, a.status])) as Record<AreaId, AreaStatus>
}

/** "1 area" / "3 areas". */
export function areaCount(n: number): string {
  return `${n} ${n === 1 ? 'area' : 'areas'}`
}
