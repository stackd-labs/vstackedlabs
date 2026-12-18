import { EXAMPLE_LABEL, EXAMPLE_TAG, SAMPLE, type Finding } from './sample'

// The made-up sample app's free look, drawn as a document. Every view carries the example label bar,
// so it can never pass for a real report about a real business.
//   card:    the hero visual (title block + finding 1)
//   preview: before the form (title block + finding 1, then findings 2 and 3 as faded headings)
//   full:    the whole summary

type Mode = 'card' | 'preview' | 'full'

const GROUP_STYLE = {
  red: 'text-[#B42318] bg-[#FDECEA] border-[#F5C2BC]',
  yellow: 'text-[#7A4F00] bg-[#FFF1CC] border-[#F2D58A]',
  green: 'text-[#1E6B40] bg-[#E3F4EA] border-[#B7E0C6]',
} as const

function GroupLabel({ status, children }: { status: keyof typeof GROUP_STYLE; children: string }) {
  return (
    <p className={`inline-block font-mono-t text-[11px] font-bold tracking-[0.14em] border rounded px-2 py-0.5 ${GROUP_STYLE[status]}`}>{children}</p>
  )
}

function FindingBlock({ f, headingOnly = false }: { f: Finding; headingOnly?: boolean }) {
  return (
    <div className="mt-4">
      <p className="font-semibold text-[16px] leading-snug text-[#17181C]">
        <span className="font-mono-t text-[13px] text-[#5B5F69] mr-2">{f.n}.</span>
        {f.title}
      </p>
      {!headingOnly && (
        <>
          <p className="mt-2 text-[15px] leading-relaxed text-[#33363D]">{f.body}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#33363D]">
            <strong className="text-[#17181C]">Why it matters:</strong> {f.why}
          </p>
        </>
      )}
    </div>
  )
}

export function ExampleBar() {
  return (
    <p className="bg-[var(--t-neon)] text-[#07080A] px-4 sm:px-6 py-2.5 text-[13px] leading-snug font-semibold">
      <span className="font-mono-t font-bold tracking-[0.12em] uppercase">{EXAMPLE_TAG}</span>
      {EXAMPLE_LABEL.slice(EXAMPLE_TAG.length)}
    </p>
  )
}

export default function SampleDoc({ mode, id }: { mode: Mode; id?: string }) {
  const [fixNow, fixSoon] = SAMPLE.groups
  const first = fixNow.findings[0]
  return (
    <article
      id={id}
      aria-label={EXAMPLE_LABEL}
      className="rounded-2xl overflow-hidden border border-[#D9D4C7] bg-[#F7F4EC] shadow-[0_0_60px_rgba(255,216,77,0.08)]"
    >
      <ExampleBar />
      <div className={mode === 'card' ? 'px-5 sm:px-6 py-5' : 'px-5 sm:px-8 py-6 sm:py-8'}>
        <p className="font-mono-t text-[12px] font-bold tracking-[0.2em] text-[#5B5F69]">{SAMPLE.heading}</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[14px] leading-relaxed text-[#33363D]">
          <dt className="font-mono-t text-[12px] text-[#5B5F69] pt-0.5">App</dt>
          <dd>
            <strong className="text-[#17181C]">{SAMPLE.app}</strong>
          </dd>
          <dt className="font-mono-t text-[12px] text-[#5B5F69] pt-0.5">What it does</dt>
          <dd>{SAMPLE.does}</dd>
          <dt className="font-mono-t text-[12px] text-[#5B5F69] pt-0.5">Built with</dt>
          <dd>{SAMPLE.builtWith}</dd>
        </dl>

        <div className="mt-5 pt-5 border-t border-[#E2DDD0]">
          <GroupLabel status={fixNow.status}>{fixNow.label}</GroupLabel>
          <FindingBlock f={first} />
          {mode === 'full' && fixNow.findings.slice(1).map((f) => <FindingBlock key={f.n} f={f} />)}
        </div>

        {mode === 'preview' && (
          <div className="relative mt-2" aria-label="Findings 2 and 3, shown in full after you sign up">
            <div className="opacity-60">
              <FindingBlock f={fixNow.findings[1]} headingOnly />
              <div className="mt-5 pt-5 border-t border-[#E2DDD0]">
                <GroupLabel status={fixSoon.status}>{fixSoon.label}</GroupLabel>
                <FindingBlock f={fixSoon.findings[0]} headingOnly />
              </div>
            </div>
            <div className="mt-4 h-16 -mb-2 bg-gradient-to-b from-transparent to-[#F7F4EC]" aria-hidden="true" />
            <div className="space-y-2" aria-hidden="true">
              <div className="h-2.5 rounded bg-[#E6E1D4] w-11/12" />
              <div className="h-2.5 rounded bg-[#ECE8DC] w-4/5" />
              <div className="h-2.5 rounded bg-[#F0ECE2] w-2/3" />
            </div>
          </div>
        )}

        {mode === 'full' && (
          <>
            <div className="mt-6 pt-5 border-t border-[#E2DDD0]">
              <GroupLabel status={fixSoon.status}>{fixSoon.label}</GroupLabel>
              {fixSoon.findings.map((f) => (
                <FindingBlock key={f.n} f={f} />
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-[#E2DDD0]">
              <GroupLabel status="green">LOOKS FINE</GroupLabel>
              <ul className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-[#33363D]">
                {SAMPLE.looksFine.map((l) => (
                  <li key={l} className="flex gap-2">
                    <span aria-hidden="true" className="text-[#1E6B40]">
                      &#10003;
                    </span>
                    {l}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 rounded-xl border border-[#E2DDD0] bg-white/60 px-4 py-4">
              <p className="font-mono-t text-[12px] font-bold tracking-[0.14em] text-[#5B5F69]">WHAT WE&apos;D DO FIRST</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#17181C]">{SAMPLE.first}</p>
            </div>
            <p className="mt-6 font-mono-t text-[12px] text-[#5B5F69]">{EXAMPLE_LABEL}</p>
          </>
        )}
      </div>
    </article>
  )
}
