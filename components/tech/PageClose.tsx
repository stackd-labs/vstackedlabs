import Community from './Community'
import { TechCTA } from './TechCTA'
import { CONTACT_KINDS, type IntakeKind } from './intake-steps'

/**
 * How every page ends (Chanel, 2026-12-15): Community, then Contact us, then the footer.
 * `first` puts the request types that fit the page at the top of the contact form.
 * `from` is the section number to count on from; leave it out on pages that do not number sections.
 */
export default function PageClose({ first = [], from }: { first?: IntakeKind[]; from?: number }) {
  const kinds = [...first, ...CONTACT_KINDS.filter((k) => !first.includes(k))]
  return (
    <>
      <Community num={from} />
      <TechCTA num={from && from + 1} kinds={kinds} />
    </>
  )
}
