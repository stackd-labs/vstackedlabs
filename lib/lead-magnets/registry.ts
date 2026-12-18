import { beforeYouLaunch } from '@/lead-magnets/before-you-launch/config'
import { freeLook } from '@/lead-magnets/free-look/config'
import { selfAudit } from '@/lead-magnets/self-audit/config'
import { starterKit } from '@/lead-magnets/starter-kit/config'
import { unstuck } from '@/lead-magnets/unstuck/config'
import type { LeadMagnetConfig } from './types'

/**
 * Every lead magnet, in the order the /resources index lists them. Adding one = a new folder in
 * lead-magnets/ with its config, emails and page, plus one line here. See docs/lead-magnets.md.
 */
export const LEAD_MAGNETS: readonly LeadMagnetConfig[] = [beforeYouLaunch, selfAudit, freeLook, unstuck, starterKit]

export function getLeadMagnet(slug: unknown): LeadMagnetConfig | null {
  return LEAD_MAGNETS.find((m) => m.slug === slug) ?? null
}
