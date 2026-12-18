import type { LinkKey } from '../links'
import { resourcesUrl } from '../site'
import type { Block, EmailContent, LeadMagnetConfig } from './types'

/**
 * Chanel's signature, on every lead magnet email. Change it here and every email follows.
 * Same wording as the main site's launch guide email.
 */
export const SIGNATURE = {
  name: 'Chanel Hicks-Gray',
  lines: ['AI Educator | Founder, Stackd Studios AI', 'Training · Consulting · Implementation', 'STACKD STUDIOS AI'],
  // Small copy of the light-background icon (black S, yellow chevrons), served from this app at
  // stackdstudiosai.com/resources/email/... Email clients need a public URL.
  logoPath: '/email/stackd-icon-light-192.png',
} as const

/** Required in marketing email footers (US anti-spam law). The LLC's address. */
export const MAILING_ADDRESS = '1530 Wilson Blvd, Arlington, VA 22209'

export const SENDER_NAME = 'Stackd Studios AI'

export interface RenderContext {
  firstName: string | null
  /** The subscriber's token: tracks clicks, unlocks the PDF and unsubscribes. */
  token: string
  step: number
}

export interface RenderedEmail {
  subject: string
  html: string
  text: string
  unsubscribeUrl: string
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export function trackedUrl(ctx: RenderContext, key: LinkKey): string {
  return resourcesUrl(`/r?t=${encodeURIComponent(ctx.token)}&l=${key}&s=${ctx.step}`)
}

export function unsubscribeUrl(token: string): string {
  return resourcesUrl(`/api/lead-magnets/unsubscribe?token=${encodeURIComponent(token)}`)
}

// Inline markup: **bold**, `code`, [label](link_key).
const INLINE = /\*\*(.+?)\*\*|`(.+?)`|\[(.+?)\]\(([a-z_]+)\)/g

function inlineHtml(src: string, ctx: RenderContext, allowed: readonly LinkKey[]): string {
  let out = ''
  let last = 0
  for (const m of src.matchAll(INLINE)) {
    out += esc(src.slice(last, m.index))
    if (m[1] !== undefined) out += `<strong style="color:#0C0C0C;">${esc(m[1])}</strong>`
    else if (m[2] !== undefined)
      out += `<code style="font-family:'Courier New',monospace;font-size:14px;background:#F1EFE8;border:1px solid #E2DED8;border-radius:4px;padding:1px 5px;color:#0C0C0C;">${esc(m[2])}</code>`
    else out += `<a href="${esc(trackedUrl(ctx, linkKey(m[4], allowed)))}" style="color:#0C0C0C;font-weight:700;text-decoration:underline;">${esc(m[3])}</a>`
    last = m.index + m[0].length
  }
  return out + esc(src.slice(last))
}

function inlineText(src: string, ctx: RenderContext, allowed: readonly LinkKey[]): string {
  return src.replace(INLINE, (_all, bold, code, label, key) => {
    if (bold !== undefined) return bold
    if (code !== undefined) return code
    return `${label}: ${trackedUrl(ctx, linkKey(key, allowed))}`
  })
}

/** Fails loudly at render time (and in the build check) if an email uses a key its config doesn't allow. */
function linkKey(key: string, allowed: readonly LinkKey[]): LinkKey {
  if (!(allowed as readonly string[]).includes(key)) throw new Error(`Email link "${key}" is not in this lead magnet's links`)
  return key as LinkKey
}

const P = 'margin:0 0 16px;font-size:16px;line-height:1.6;color:#1F1F1F;'

function blockHtml(b: Block, ctx: RenderContext, allowed: readonly LinkKey[]): string {
  const il = (s: string) => inlineHtml(s, ctx, allowed)
  if ('p' in b) return `<p style="${P}">${il(b.p)}</p>`
  if ('h' in b)
    return `<p style="margin:28px 0 12px;padding-top:16px;border-top:1px solid #E2DED8;font-family:'Courier New',monospace;font-size:14px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0C0C0C;">${il(b.h)}</p>`
  if ('ul' in b || 'ol' in b) {
    const tag = 'ul' in b ? 'ul' : 'ol'
    const items = 'ul' in b ? b.ul : b.ol
    return `<${tag} style="margin:0 0 16px;padding:0 0 0 22px;font-size:16px;line-height:1.6;color:#1F1F1F;">${items
      .map((i) => `<li style="margin:0 0 8px;">${il(i)}</li>`)
      .join('')}</${tag}>`
  }
  if ('quote' in b)
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;"><tr><td style="background:#F6F4EF;border:1px solid #E2DED8;border-left:4px solid #FFD84D;border-radius:8px;padding:16px 18px;font-family:'Courier New',monospace;font-size:14px;line-height:1.6;color:#0C0C0C;">${il(b.quote)}</td></tr></table>`
  const url = trackedUrl(ctx, linkKey(b.button.link, allowed))
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="background:#FFD84D;border-radius:8px;">
<a href="${esc(url)}" style="display:inline-block;padding:14px 24px;font-family:'Courier New',monospace;font-size:15px;font-weight:700;letter-spacing:0.04em;color:#07080A;text-decoration:none;">${esc(b.button.label)}</a>
</td></tr></table>`
}

function blockText(b: Block, ctx: RenderContext, allowed: readonly LinkKey[]): string {
  const il = (s: string) => inlineText(s, ctx, allowed)
  if ('p' in b) return il(b.p)
  if ('h' in b) return `== ${il(b.h).toUpperCase()} ==`
  if ('ul' in b) return b.ul.map((i) => `- ${il(i)}`).join('\n')
  if ('ol' in b) return b.ol.map((i, n) => `${n + 1}. ${il(i)}`).join('\n')
  if ('quote' in b) return il(b.quote)
  return `${b.button.label}: ${trackedUrl(ctx, linkKey(b.button.link, allowed))}`
}

export function greeting(firstName: string | null): string {
  return firstName ? `Hi ${firstName},` : 'Hi there,'
}

/**
 * Simple table layout for Gmail and Outlook: light background, dark text, a yellow rule on top,
 * then the blocks, Chanel's signature and the unsubscribe footer.
 */
export function renderEmail(magnet: LeadMagnetConfig, content: EmailContent, ctx: RenderContext): RenderedEmail {
  const allowed = magnet.links
  const unsub = unsubscribeUrl(ctx.token)
  const logo = resourcesUrl(SIGNATURE.logoPath)
  const hello = greeting(ctx.firstName)
  const note = content.topNote

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><meta name="color-scheme" content="light only" /><title>${esc(content.subject)}</title></head>
<body style="margin:0;padding:0;background:#F6F4EF;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1F1F1F;">
<span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;max-height:0;max-width:0;overflow:hidden;mso-hide:all;">${esc(content.preview)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F4EF;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
<tr><td style="padding:0 4px 14px;font-family:'Courier New',monospace;font-size:13px;font-weight:700;letter-spacing:0.2em;color:#0C0C0C;">STACKD STUDIOS AI</td></tr>
<tr><td style="background:#FFD84D;height:4px;line-height:4px;font-size:4px;border-radius:8px 8px 0 0;">&nbsp;</td></tr>
<tr><td style="background:#FFFFFF;border:1px solid #E2DED8;border-top:0;border-radius:0 0 8px 8px;padding:32px 28px;">
${note ? `<p style="margin:0 0 20px;font-size:13px;line-height:1.5;color:#5C5A55;">${esc(note.text)} <a href="${esc(note.href)}" style="color:#3D3D3D;text-decoration:underline;">${esc(note.linkText)}</a></p>\n` : ''}<p style="${P}">${esc(hello)}</p>
${content.blocks.map((b) => blockHtml(b, ctx, allowed)).join('\n')}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:12px;"><tr>
<td style="vertical-align:top;padding-right:14px;"><img src="${esc(logo)}" width="56" height="56" alt="Stackd Studios AI" style="display:block;border:0;" /></td>
<td style="vertical-align:top;font-size:14px;line-height:1.5;color:#3D3D3D;"><strong style="color:#0C0C0C;">${esc(SIGNATURE.name)}</strong><br />${SIGNATURE.lines.map(esc).join('<br />')}</td>
</tr></table>
</td></tr>
<tr><td style="padding:20px 4px 0;font-size:12px;line-height:1.6;color:#5C5A55;">
${esc(magnet.footerReason)} <a href="${esc(unsub)}" style="color:#3D3D3D;text-decoration:underline;">Unsubscribe</a><br />
${esc(SENDER_NAME)} · ${esc(MAILING_ADDRESS)}
</td></tr>
</table></td></tr></table></body></html>`

  const text = [
    ...(note ? [`${note.text} ${note.linkText} (${note.href})`, ''] : []),
    hello,
    '',
    ...content.blocks.flatMap((b) => [blockText(b, ctx, allowed), '']),
    SIGNATURE.name,
    ...SIGNATURE.lines,
    '',
    '---',
    magnet.footerReason,
    `Unsubscribe: ${unsub}`,
    `${SENDER_NAME} · ${MAILING_ADDRESS}`,
  ].join('\n')

  return { subject: content.subject, html, text, unsubscribeUrl: unsub }
}
