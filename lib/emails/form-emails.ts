import { Resend } from 'resend'
import type { SupabaseClient } from '@supabase/supabase-js'
import { DISCORD_URL } from '@/components/tech/data'
import { STEPS, type IntakeKind } from '@/components/tech/intake-steps'
import { FORMS, type Topic } from '@/components/interactive/forms'

// Emails for the site's forms: a receipt to the person and an alert to Chanel. Call only AFTER spam
// screening and a successful save. The launch guide and toolkit send their own email to the person,
// so they use sendOwnerAlert alone.

const FROM = 'Stackd Studios AI <chanel@stackdstudiosai.com>'
const OWNER = 'chanel@stackdstudiosai.com'
const SITE = 'https://www.stackdstudiosai.com'
const YOUTUBE = 'https://www.youtube.com/@StackdInteractive'
/** More saved forms than this in an hour looks like an attack: stop emailing, keep saving. */
const HOURLY_CAP = 40
/** One plain address only, so nothing typed in the form can add or disguise a recipient. */
const PLAIN_EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/
/** Letters, apostrophes and hyphens: a web address cannot pass as a name in an email we send. */
const PLAIN_NAME = /^[\p{L}\p{M}'’-]{1,40}$/u

export interface Receipt {
  subject: string
  heading: string
  body: string[]
  /** They signed up for ongoing emails, so the footer says how to stop them. */
  list?: boolean
  link?: { label: string; href: string }
}
type Row = [label: string, value: string]
interface Message { subject: string; html: string; text: string }

const WATCH = { label: 'Watch us on YouTube', href: YOUTUBE }
const DISCORD = { label: 'Join our Discord', href: DISCORD_URL }
const SOON = 'A real person reads every one of these, and we reply within one business day.'

export const INTAKE_EMAILS: Record<IntakeKind, { label: string; receipt: Receipt }> = {
  learn: { label: 'Learn', receipt: { subject: 'We got your message about learning with Stackd', heading: 'We got your message.', body: ['Thanks for telling us what you want to learn to build.', SOON], link: DISCORD } },
  rescue: { label: 'Rescue', receipt: { subject: 'We got your rescue request', heading: 'We got your rescue request.', body: ['Thanks for telling us what is going wrong with your project.', SOON, 'Please do not email us any passwords or keys. If we need access, we will set up a safe way to share it.'] } },
  build: { label: 'Build', receipt: { subject: 'We got your project request', heading: 'We got your project request.', body: ['Thanks for telling us what you want built.', SOON] } },
  talent: { label: 'Talent application', receipt: { subject: 'We got your application', heading: 'We got your application.', body: ['Thanks for your interest in working with Stackd.', SOON] } },
  hire: { label: 'Hire', receipt: { subject: 'We got your hiring request', heading: 'We got your hiring request.', body: ['Thanks for telling us who you are looking for.', SOON] } },
  affiliate: { label: 'Affiliate application', receipt: { subject: 'We got your affiliate application', heading: 'We got your application.', body: ['Thanks for your interest in the Stackd affiliate program.', SOON] } },
  other: { label: 'Contact', receipt: { subject: 'We got your message', heading: 'We got your message.', body: ['Thanks for reaching out to Stackd.', SOON] } },
}

export const INTERACTIVE_EMAILS: Record<Topic, { label: string; receipt: Receipt }> = {
  unfinished: { label: 'Unfinished game', receipt: { subject: 'We got your game', heading: 'We got your game.', body: ['Thank you for trusting us with it. Finishing a game is hard, and sending it in is a real step.', 'We will take a look and reply by email. We are starting small, with one game at a time, so each one gets real attention.', 'Your game stays yours, and sending it does not commit you to anything.'], link: DISCORD } },
  pitch: { label: 'Game idea', receipt: { subject: 'We got your game idea', heading: 'We got your idea.', body: ['Thank you for sending it. We read every one and will reply by email.'], link: DISCORD } },
  help: { label: 'Wants to help', receipt: { subject: 'Thank you for raising your hand', heading: 'Thank you for raising your hand.', body: ['We will email you about where you could fit in Stackd Interactive. Until then, come say hello in our Discord.'], link: DISCORD } },
  wishlist: { label: 'Game wishlist', receipt: { subject: 'It is on your wishlist', heading: 'It is on your wishlist.', body: ['We will email you when there is news about this game.'], list: true, link: WATCH } },
  event: { label: 'Event sign-up', receipt: { subject: 'You are on the list', heading: 'You are on the list.', body: ['We will email you the date and how to join.'], list: true, link: DISCORD } },
  sponsor: { label: 'Sponsor or partner', receipt: { subject: 'Thank you for reaching out to Stackd Interactive', heading: 'Thank you for reaching out.', body: ['We got your note about supporting Stackd Interactive. A real person will reply by email.'] } },
  updates: { label: 'Updates sign-up', receipt: { subject: 'Welcome to Stackd Interactive', heading: 'You are on the list. Welcome.', body: ['We will email you about new games and event dates. No spam.'], list: true, link: WATCH } },
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const oneLine = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max)

function shell(title: string, eyebrow: string, inner: string, footer: string) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#FFD84D;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#ECEAE4;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFD84D;padding:40px 16px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
<tr><td style="padding:0 0 22px;font-family:'Courier New',monospace;font-size:15px;font-weight:700;letter-spacing:0.2em;color:#07080A;">STACK<span style="color:#07080A;">D</span> <span style="color:#3D340F;">STUDIOS</span> <span style="color:#07080A;">AI</span></td></tr>
<tr><td style="background:#0E1014;border:1px solid #23262D;border-radius:12px;padding:32px;">
<p style="margin:0 0 10px;font-family:'Courier New',monospace;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#FFD84D;">${esc(eyebrow)}</p>
<h1 style="margin:0 0 18px;font-size:28px;line-height:1.15;font-weight:800;color:#ECEAE4;">${esc(title)}</h1>
${inner}
</td></tr>
${footer}
</table></td></tr></table></body></html>`
}

const button = (label: string, href: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;"><tr><td style="background:#FFD84D;border-radius:6px;"><a href="${esc(href)}" style="display:inline-block;padding:14px 24px;font-size:15px;font-weight:700;color:#07080A;text-decoration:none;">${esc(label)}</a></td></tr></table>`

/** The only thing they typed that comes back in this email is their first name. */
export function buildReceipt(r: Receipt, eyebrow: string, name?: string, ref?: string): Message {
  const first = oneLine(name ?? '', 200).split(' ')[0]
  const hi = PLAIN_NAME.test(first) ? `Hi ${first},` : 'Hi there,'
  const why = r.list
    ? 'You are getting this because you signed up at stackdstudiosai.com. Reply "unsubscribe" any time and we will take you off the list.'
    : 'You are getting this because this address was used on a form at stackdstudiosai.com. If that was not you, you can ignore this email.'
  const p = (s: string) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#C9C7BF;">${esc(s)}</p>`
  const html = shell(
    r.heading,
    eyebrow,
    [hi, ...r.body, 'Need to add something? Just reply to this email.'].map(p).join('\n') +
      (ref ? `<p style="margin:0;font-size:13px;color:#9A988F;">Your reference: ${esc(ref)}</p>` : '') +
      (r.link ? button(r.link.label, r.link.href) : ''),
    `<tr><td style="padding:26px 4px 0;font-size:14px;line-height:1.5;color:#3D340F;"><strong style="color:#07080A;">Chanel Hicks-Gray</strong><br />Developer | Founder, Stackd Studios AI<br />Build it. Fix it. Ship it.<br />STACKD STUDIOS AI<br /><img src="${SITE}/logo.png" width="96" height="96" alt="Stackd Studios AI" style="margin-top:12px;display:block;border:0;border-radius:12px;" /></td></tr>
<tr><td style="padding:24px 4px 0;font-size:12px;line-height:1.6;color:#3D340F;">${esc(why)}</td></tr>`,
  )
  const text = [
    hi, '', ...r.body.flatMap((b) => [b, '']), 'Need to add something? Just reply to this email.', '',
    ...(ref ? [`Your reference: ${ref}`, ''] : []),
    ...(r.link ? [`${r.link.label}: ${r.link.href}`, ''] : []),
    'Chanel Hicks-Gray', 'Developer | Founder, Stackd Studios AI', 'Build it. Fix it. Ship it.', 'STACKD STUDIOS AI', '', why,
  ].join('\n')
  return { subject: r.subject, html, text }
}

export function buildOwnerAlert(label: string, rows: Row[], who: string): Message {
  const shown = rows.filter(([, v]) => v)
  const html = shell(
    `New: ${label}`,
    'Website form',
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${shown
      .map(([k, v]) => `<tr><td style="padding:10px 0;border-top:1px solid #23262D;"><div style="font-size:13px;color:#9A988F;margin-bottom:3px;">${esc(k)}</div><div style="font-size:16px;line-height:1.55;color:#ECEAE4;white-space:pre-wrap;word-break:break-word;">${esc(v)}</div></td></tr>`)
      .join('')}</table>`,
    '<tr><td style="padding:20px 4px 0;font-size:13px;line-height:1.6;color:#3D340F;">Reply to this email to answer them directly.</td></tr>',
  )
  const text = [`New: ${label}`, '', ...shown.flatMap(([k, v]) => [`${k}:`, v, '']), 'Reply to this email to answer them directly.'].join('\n')
  return { subject: oneLine(`New ${label}: ${who}`, 150), html, text }
}

async function send(to: string, m: Message, replyTo: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY is not set')
  const { error } = await new Resend(key).emails.send({ from: FROM, to, replyTo, ...m })
  if (error) throw new Error(`Resend: ${error.message}`)
}

// Backstop for every form, including the guide and toolkit. Counted per server instance.
let alertTimes: number[] = []
function alertAllowed() {
  const now = Date.now()
  alertTimes = alertTimes.filter((t) => now - t < 60 * 60_000)
  if (alertTimes.length >= HOURLY_CAP) return false
  alertTimes.push(now)
  return true
}

/** Never throws: the form is already saved, so a failed email must not look like a failed form. */
export async function sendOwnerAlert(label: string, rows: Row[], replyTo: string, who: string) {
  if (!alertAllowed()) {
    console.error(`[form-emails] over ${HOURLY_CAP} alerts in an hour; skipped one (${label})`)
    return
  }
  try {
    await send(OWNER, buildOwnerAlert(label, rows, who), replyTo)
  } catch (e) {
    console.error(`[form-emails] owner alert failed (${label})`, e)
  }
}

interface Saved {
  db: SupabaseClient<any, any, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- schema is set per client
  ref: string
  answers: Record<string, string>
  context?: string
}

async function notify(s: Saved, eyebrow: string, entry: { label: string; receipt: Receipt }, rows: Row[], showRef: boolean) {
  const { name, email } = s.answers
  const since = (min: number) => new Date(Date.now() - min * 60_000).toISOString()
  const count = { count: 'exact', head: true } as const
  // Both counts include the row that was just saved.
  const [hour, recent] = await Promise.all([
    s.db.from('site_intake').select('id', count).gte('created_at', since(60)),
    s.db.from('site_intake').select('id', count).eq('email', email).gte('created_at', since(10)),
  ])
  if (hour.error || recent.error) console.error('[form-emails] limit check failed', hour.error?.message ?? recent.error?.message)
  if ((hour.count ?? 0) > HOURLY_CAP) {
    console.error(`[form-emails] over ${HOURLY_CAP} forms in an hour; ${s.ref} saved, no emails sent`)
    return
  }

  await sendOwnerAlert(entry.label, [...rows, ['Reference', s.ref]], email, name || email)

  // Up to 3 receipts per address in 10 minutes, and none if we could not check.
  if (hour.error || recent.error || hour.count == null || recent.count == null || recent.count > 3) return
  if (!PLAIN_EMAIL.test(email)) return
  try {
    await send(email, buildReceipt(entry.receipt, eyebrow, name, showRef ? s.ref : undefined), OWNER)
  } catch (e) {
    console.error(`[form-emails] receipt failed (${s.ref})`, e)
  }
}

export function intakeRows(kind: IntakeKind, answers: Record<string, string>): Row[] {
  return STEPS[kind].map((f) => [f.prompt, f.choices?.find((c) => c.value === answers[f.key])?.label ?? answers[f.key] ?? ''])
}

export function interactiveRows(topic: Topic, answers: Record<string, string>, context?: string): Row[] {
  return [...FORMS[topic].fields.map((f): Row => [f.label, answers[f.key] ?? '']), ['About', context ?? '']]
}

export const sendIntakeEmails = (kind: IntakeKind, s: Saved) =>
  notify(s, 'Stackd Studios AI', INTAKE_EMAILS[kind], intakeRows(kind, s.answers), true)

export const sendInteractiveEmails = (topic: Topic, s: Saved) => {
  const { label, receipt } = INTERACTIVE_EMAILS[topic]
  return notify(s, 'Stackd Interactive', { label: `Interactive: ${label}`, receipt }, interactiveRows(topic, s.answers, s.context), false)
}
