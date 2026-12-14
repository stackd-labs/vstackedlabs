'use client'

import { useEffect, useRef, useState } from 'react'
import { HoneypotField, useSpamGuard } from '@/components/HoneypotField'
import { HONEYPOT_NAME } from '@/lib/spam-guard'
import { BASE_PATH } from '@/lib/site'
import { cleanAnswers, scoreAudit, takesPayments, type AuditAnswers, type AuditResult } from '@/lib/lead-magnets/self-audit-score'
import { AREA_NAMES, AREAS, PAYMENTS_GATE, QUESTIONS, questionsFor, type Question } from './questions'
import Intro from './Intro'
import ResultsView from './ResultsView'

// /resources/check: intro, 8 steps (one per area), then the result on screen. The browser only
// talks to our own API route (never Supabase); the server re-scores the answers itself.

/** In-progress answers survive a refresh. Cleared once the result shows. */
const STORAGE_KEY = 'stackd-self-audit-v1'

type Phase = 'intro' | 'quiz' | 'result'

interface Saved {
  phase: 'quiz'
  step: number
  answers: AuditAnswers
  startedAt: number
}

function readSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Saved
    if (s?.phase !== 'quiz' || typeof s.step !== 'number' || s.step < 0 || s.step >= AREAS.length || !s.answers) return null
    return s
  } catch {
    return null
  }
}

function writeSaved(s: Saved | null) {
  try {
    if (s) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    else window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode or storage full: the quiz still works, it just won't survive a refresh.
  }
}

/** `code` in hints shows as code. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith('`') && part.endsWith('`') ? (
          <code key={i} className="font-mono-t text-[0.92em] rounded bg-[#161A21] border border-[var(--t-line-hi)] px-1 py-px text-[var(--t-text)]">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

const OPTIONS = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'not_sure', label: 'Not sure' },
] as const

const TRACKING = ['src', 'utm_source', 'utm_medium', 'utm_campaign'] as const

const primary =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] bg-[var(--t-neon)] text-[#07080A] px-6 py-4 rounded-md hover:shadow-[0_0_32px_rgba(255,216,77,0.6)] transition-shadow disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none'
const secondary =
  'inline-block font-mono-t text-sm font-bold uppercase tracking-[0.1em] text-[var(--t-text)] border border-[var(--t-line-hi)] px-6 py-4 rounded-md hover:border-[var(--t-neon)] transition-colors'

function Choice({ name, value, label, checked, onPick }: { name: string; value: string; label: string; checked: boolean; onPick: () => void }) {
  return (
    <label
      className={`relative cursor-pointer select-none rounded-md border px-5 py-3 font-mono-t text-sm font-bold uppercase tracking-[0.08em] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[#276fe0] has-[:focus-visible]:outline-offset-2 ${
        checked
          ? 'border-[var(--t-neon)] bg-[var(--t-neon)] text-[#07080A]'
          : 'border-[var(--t-line-hi)] bg-[#0A0C10] text-[var(--t-text)] hover:border-[var(--t-neon)]'
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onPick} className="sr-only" />
      {label}
    </label>
  )
}

function QuestionBlock({ q, n, value, onPick }: { q: { id: string; text: string; hint?: string }; n?: number; value?: string; onPick: (v: string) => void }) {
  const options = q.id === PAYMENTS_GATE.id ? OPTIONS.filter((o) => o.value !== 'not_sure') : OPTIONS
  return (
    <fieldset aria-describedby={q.hint ? `${q.id}-hint` : undefined} className="rounded-lg border border-[var(--t-line-hi)] bg-[var(--t-surface)] p-5 sm:p-6">
      <legend className="sr-only">{q.text}</legend>
      <p className="text-[19px] leading-snug text-[var(--t-text)] mb-2" aria-hidden="true">
        {n !== undefined && <span className="font-mono-t text-[13px] text-[var(--t-neon)] mr-2">{String(n).padStart(2, '0')}</span>}
        {q.text}
      </p>
      {q.hint && (
        <p id={`${q.id}-hint`} className="text-[14px] leading-relaxed text-[var(--t-muted)] mb-4">
          <Inline text={q.hint} />
        </p>
      )}
      <div className={`flex flex-wrap gap-2 ${q.hint ? '' : 'mt-4'}`}>
        {options.map((o) => (
          <Choice key={o.value} name={q.id} value={o.value} label={o.label} checked={value === o.value} onPick={() => onPick(o.value)} />
        ))}
      </div>
    </fieldset>
  )
}

export default function SelfAudit() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<AuditAnswers>({})
  const [startedAt, setStartedAt] = useState(0)
  const [result, setResult] = useState<AuditResult | null>(null)
  /** From the server once the result is saved; puts this result on the Rescue / Discord clicks. */
  const [clickRef, setClickRef] = useState<string | null>(null)
  const guard = useSpamGuard()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const saving = useRef<Promise<{ resultId: string; resultToken: string; clickRef: string | null } | { error: string } | null> | null>(null)

  // Pick up a quiz left half-way (after a refresh). Runs once, after the first paint, so the
  // server-rendered intro and the browser agree.
  useEffect(() => {
    const s = readSaved()
    if (!s) return
    queueMicrotask(() => {
      setAnswers(s.answers)
      setStep(s.step)
      setStartedAt(s.startedAt)
      setPhase('quiz')
    })
  }, [])

  useEffect(() => {
    if (phase === 'quiz') writeSaved({ phase: 'quiz', step, answers, startedAt })
  }, [phase, step, answers, startedAt])

  // Move focus to the new heading when the step or screen changes (not on first load).
  useEffect(() => {
    if (!moved.current) return
    headingRef.current?.focus()
    window.scrollTo({ top: 0 })
  }, [phase, step])

  const area = AREAS[step]
  const isPayments = area === 'payments'
  const stepQuestions: readonly Question[] = isPayments && !takesPayments(answers) ? [] : questionsFor(area)
  const gateDone = !isPayments || answers[PAYMENTS_GATE.id] === 'yes' || answers[PAYMENTS_GATE.id] === 'no'
  const stepDone = gateDone && stepQuestions.every((q) => answers[q.id])
  const numberOf = (q: Question) => QUESTIONS.indexOf(q) + 1

  function go(p: Phase, s = step) {
    moved.current = true
    setPhase(p)
    setStep(s)
  }

  function start() {
    setAnswers({})
    setStartedAt(Date.now())
    go('quiz', 0)
  }

  function pick(id: string, value: string) {
    setAnswers((a) => ({ ...a, [id]: value }))
  }

  function save(clean: AuditAnswers) {
    const q = new URLSearchParams(window.location.search)
    const tracking = Object.fromEntries(TRACKING.map((k) => [k, q.get(k) ?? undefined]))
    return fetch(`${BASE_PATH}/api/lead-magnets/results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadMagnet: 'self-audit',
        answers: clean,
        referrer: document.referrer || undefined,
        ...tracking,
        [HONEYPOT_NAME]: guard.hp,
        elapsedMs: Date.now() - (startedAt || Date.now()),
      }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean
          resultId?: string | null
          resultToken?: string | null
          clickRef?: string | null
          error?: string
        } | null
        if (data?.ok && data.resultId && data.resultToken) {
          if (data.clickRef) setClickRef(data.clickRef)
          return { resultId: data.resultId, resultToken: data.resultToken, clickRef: data.clickRef ?? null }
        }
        if (data?.error) return { error: data.error }
        return null
      })
      .catch(() => null)
  }

  function next() {
    if (!stepDone) return
    if (step < AREAS.length - 1) return go('quiz', step + 1)
    const clean = cleanAnswers(answers)
    if (!clean) return
    setResult(scoreAudit(clean))
    // Saved for counting even if they never opt in. The result shows whatever happens here.
    saving.current = save(clean)
    writeSaved(null)
    go('result')
  }

  function back() {
    if (step === 0) {
      writeSaved(null)
      return go('intro', 0)
    }
    go('quiz', step - 1)
  }

  function retake() {
    setResult(null)
    setClickRef(null)
    setAnswers({})
    saving.current = null
    writeSaved(null)
    go('intro', 0)
  }

  /** For the report opt-in: the saved result's id and token, retrying the save once if it failed. */
  async function savedResultFields(): Promise<Record<string, unknown>> {
    let got = saving.current ? await saving.current : null
    const clean = cleanAnswers(answers)
    // A network hiccup the first time: try once more. (A refusal like the hourly limit is final.)
    if (!got && clean) {
      saving.current = save(clean)
      got = await saving.current
    }
    if (got && 'resultId' in got) return { resultId: got.resultId, resultToken: got.resultToken }
    throw new Error(got && 'error' in got ? got.error : "We couldn't save your result just now. Please try again in a minute.")
  }

  if (phase === 'result' && result) {
    return <ResultsView result={result} clickRef={clickRef} headingRef={headingRef} onRetake={retake} savedResultFields={savedResultFields} />
  }

  if (phase === 'quiz') {
    const n = String(step + 1).padStart(2, '0')
    return (
      <section className="relative overflow-hidden tech-noise min-h-[80vh]">
        <div className="tech-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 md:pt-32">
          <HoneypotField value={guard.hp} onChange={guard.setHp} />
          <p className="font-mono-t text-[12px] uppercase tracking-[0.2em] text-[var(--t-neon)] mb-3">
            {n} / 08 · {AREA_NAMES[area].toUpperCase()}
          </p>
          <div className="h-1 rounded-full bg-[var(--t-line)] mb-8" aria-hidden="true">
            <div className="h-1 rounded-full bg-[var(--t-neon)] transition-[width]" style={{ width: `${((step + 1) / AREAS.length) * 100}%` }} />
          </div>
          <h1 ref={headingRef} tabIndex={-1} className="text-[clamp(40px,6vw,72px)] leading-[0.95] uppercase text-[var(--t-text)] mb-4 focus:outline-none">
            {AREA_NAMES[area]}
            <span className="sr-only">, step {step + 1} of 8</span>
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--t-muted)] mb-8">
            Not sure is a fine answer. If you can&apos;t confirm it, it isn&apos;t checked yet.
          </p>

          <div className="space-y-4">
            {isPayments && (
              <QuestionBlock q={{ id: PAYMENTS_GATE.id, text: PAYMENTS_GATE.text }} value={answers[PAYMENTS_GATE.id]} onPick={(v) => pick(PAYMENTS_GATE.id, v)} />
            )}
            {isPayments && answers[PAYMENTS_GATE.id] === 'no' && (
              <p className="rounded-lg border border-[var(--t-line-hi)] bg-[#0A0C10] px-5 py-4 text-[15px] text-[var(--t-muted)]" role="status">
                No payments, so Payments is marked <strong className="text-[var(--t-text)]">Not applicable</strong> and its 3 questions are skipped.
              </p>
            )}
            {(!isPayments || answers[PAYMENTS_GATE.id] === 'yes') &&
              stepQuestions.map((q) => <QuestionBlock key={q.id} q={q} n={numberOf(q)} value={answers[q.id]} onPick={(v) => pick(q.id, v)} />)}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button type="button" onClick={back} className={secondary}>
              Back
            </button>
            <button type="button" onClick={next} disabled={!stepDone} aria-describedby={stepDone ? undefined : 'next-hint'} className={primary}>
              {step === AREAS.length - 1 ? 'See my results' : 'Next'}
            </button>
            {!stepDone && (
              <p id="next-hint" className="font-mono-t text-[12px] text-[var(--t-muted)]">
                Answer every question to continue.
              </p>
            )}
          </div>
        </div>
      </section>
    )
  }

  return <Intro onStart={start} headingRef={headingRef} />
}
