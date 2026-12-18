import type { LinkKey } from '@/lib/links'
import { BASE_PATH } from '@/lib/site'

// Shared bits of the Starter Kit pages. Section, eyebrow, card and button styles are the free look's
// (as on the Unstuck Kit), so every lead magnet page matches.
export { card, Eyebrow, h2, NewTab, outline, Section, solid, subscriberHref } from '../free-look/ui'
export { Inline } from '../unstuck/ui'

/** A button on the public page: through the click tracker as a page click (?p=starter-kit). */
export function pageHref(key: LinkKey): string {
  return `${BASE_PATH}/r?l=${key}&p=starter-kit`
}
