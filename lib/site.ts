/** The free resources live under this path (app/resources). */
export const BASE_PATH = '/resources'

/** The public site, e.g. https://www.stackdstudiosai.com. Email links and canonical URLs use it. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.stackdstudiosai.com').replace(/\/$/, '')
}

/** Absolute URL of a page or route in this app, e.g. resourcesUrl('/launch-guide'). */
export function resourcesUrl(path = ''): string {
  return `${siteUrl()}${BASE_PATH}${path}`
}

/** Absolute URL of a page elsewhere on the site, e.g. mainSiteUrl('/privacy'). Emails need absolute links. */
export function mainSiteUrl(path = '/'): string {
  return `${siteUrl()}${path}`
}

export const TAGLINE_TEXT = 'Build it. Fix it. Scale it.'
