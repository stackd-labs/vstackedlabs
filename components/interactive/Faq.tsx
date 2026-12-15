import { FAQ } from './data'
import { Card, Expander } from './ui'

const COLUMNS = [0, 1].map((side) => FAQ.filter((_, i) => i % 2 === side))

export default function Faq() {
  return (
    <Card num="07" label="FAQ" title="Good questions.">
      <div className="grid lg:grid-cols-2 lg:gap-x-14 items-start border-t border-[var(--t-line-hi)]">
        {COLUMNS.map((col, i) => (
          <div key={i}>
            {col.map((f) => (
              <Expander key={f.q} summary={f.q}>
                {f.a}
              </Expander>
            ))}
          </div>
        ))}
      </div>
    </Card>
  )
}
