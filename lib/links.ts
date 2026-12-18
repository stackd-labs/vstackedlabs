import { mainSiteUrl, resourcesUrl } from './site'

/**
 * The ONE place every outside URL lives. Emails never link anywhere directly: each link goes
 * through the click tracker (/resources/r?l=<link_key>), which only redirects to keys listed here.
 * Anything not in this list goes to the homepage, so the tracker can't be used as an open redirect.
 *
 * `pdf` is special: it resolves to the gated download for the subscriber's own lead magnet.
 * `sample` likewise resolves to the subscriber's private sample page (What a Free Look Finds).
 */

/** The permanent Discord invite. Use only this one. */
export const DISCORD_URL = 'https://discord.gg/3CYtcjavfd'

export const RESCUE_FORM_URL = 'https://dash.stackdstudiosai.com/forms/rescue'

/**
 * The 8-Check Self-Audit at /resources/check (lead-magnets/self-audit/). `ready` decides which
 * version of Before You Launch step 3 goes out: true = the Self-Audit version, false = the
 * fallback (the AI review prompt). It is picked at send time, so it applies to every step 3 sent
 * from the deploy onwards. Set back to false if /check ever has to come down.
 */
export const SELF_AUDIT = {
  url: resourcesUrl('/check'),
  ready: true,
} as const

/** The Before You Launch landing page (the Self-Audit report links here for the full checklist). */
export const LAUNCH_GUIDE_URL = resourcesUrl('/launch-guide')

/**
 * What a Free Look Finds at /resources/founding (lead-magnets/free-look/). While `ready` is true,
 * Before You Launch email 4, Self-Audit email 4 (red version) and the Self-Audit results screen
 * (red results) link here for the founding-member free look. Picked at send time / render time.
 * Set to false to put back the old wording ("To claim yours, ask in #stackd-rescue.").
 */
export const FREE_LOOK = {
  url: resourcesUrl('/founding'),
  ready: true,
} as const

/** How the free look paragraph in Before You Launch email 4 and Self-Audit email 4 ends. */
export const FREE_LOOK_CLAIM = FREE_LOOK.ready ? '[See what a free look finds](free_look)' : 'To claim yours, ask in #stackd-rescue.'

/**
 * The Stackd Excel waitlist. Not confirmed yet: while it is null, `excel_waitlist` goes to the
 * Discord invite and no "Join the Excel waitlist" button is shown anywhere. Fill in the URL once
 * Chanel confirms it and the buttons appear.
 */
export const EXCEL_WAITLIST_URL: string | null = null

export const LINK_KEYS = ['pdf', 'sample', 'discord', 'self_audit', 'rescue_form', 'launch_guide', 'free_look', 'excel_waitlist', 'home'] as const
export type LinkKey = (typeof LINK_KEYS)[number]

/** Where each key goes. `pdf` and `sample` are filled in per subscriber by the tracker. */
export function linkTarget(key: LinkKey): string {
  switch (key) {
    case 'discord':
      return DISCORD_URL
    case 'self_audit':
      return SELF_AUDIT.url
    case 'rescue_form':
      return RESCUE_FORM_URL
    case 'launch_guide':
      return LAUNCH_GUIDE_URL
    case 'free_look':
      return FREE_LOOK.url
    case 'excel_waitlist':
      return EXCEL_WAITLIST_URL ?? DISCORD_URL
    case 'sample':
      return FREE_LOOK.url
    case 'home':
    case 'pdf':
      return mainSiteUrl('/')
  }
}

export function isLinkKey(value: unknown): value is LinkKey {
  return typeof value === 'string' && (LINK_KEYS as readonly string[]).includes(value)
}
