import type { LinkKey } from '../links'
import type { ResultRow } from './store'

/**
 * One email, written once as blocks. The renderer turns the same blocks into the HTML version and
 * the plain-text version, so the two never drift apart.
 *
 * Inline markup inside any string: **bold**, `code`, and [label](link_key) for a tracked link.
 */
export type Block =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  /** A big call-to-action button. */
  | { button: { label: string; link: LinkKey } }
  /** A boxed copy-and-paste block (e.g. a prompt). */
  | { quote: string }
  /** A small heading inside the email (e.g. one area of the Self-Audit report). */
  | { h: string }

export interface EmailContent {
  subject: string
  /** The grey line inboxes show next to the subject. */
  preview: string
  blocks: Block[]
  /**
   * A short line in small grey text above the greeting (Starter Kit email 2: "Got this from a
   * friend?"), ending in a plain public link. Not tracked: a forwarded email's clicks aren't the
   * subscriber's own.
   */
  topNote?: { text: string; linkText: string; href: string }
  /** Saved on the send row when a step has more than one version (e.g. 'fallback'). */
  variant?: string
}

/** What a step can use to pick its version at send time. */
export interface EmailContext {
  /**
   * The subscriber's latest stored result, for lead magnets with `usesResult` (the Self-Audit).
   * Always null for the others.
   */
  result: ResultRow | null
}

export interface EmailStep {
  step: number
  /** Days after signup. Step 1 is 0 and goes out from the signup route itself. */
  dayOffset: number
  /**
   * Called at send time, so a step can pick its version then (see step 3 of Before You Launch, and
   * every Self-Audit step, which reads the subscriber's stored result). Return null when the step
   * shouldn't go out right now (e.g. the "spots are open" email after claims closed again): the row
   * is skipped, not retried.
   */
  email: (ctx: EmailContext) => EmailContent | null
  /**
   * Not queued at signup: sent only when something asks for it (the free look's "spots are open"
   * email, queued by its protected route). dayOffset is ignored.
   */
  onDemand?: boolean
}

export interface LeadMagnetConfig {
  /** Stored in the database (lead_magnet, dash.site_intake answers.form). Never change it once live. */
  slug: string
  /** Page path under /resources, e.g. '/launch-guide'. */
  path: string
  /** Shown on the /resources index. */
  title: string
  oneLine: string
  cta: string
  /** The gated file: its name inside private/ (never public/). Leave out when there is no file (the Self-Audit). */
  file?: { name: string; downloadName: string; contentType: string }
  /**
   * The opt-in comes with a saved quiz result (dash.lead_magnet_results), which the emails read.
   * Signup refuses without one.
   */
  usesResult?: boolean
  /**
   * One sequence at a time: lead magnets whose remaining emails this one replaces. Signing up here
   * skips their still-scheduled steps; signing up for one of them while this sequence is running
   * sends only their email 1. Skip reason: 'replaced by <this slug>'.
   */
  replaces?: readonly string[]
  /** Exact wording next to the checkbox. Saved with each signup. */
  consentText: string
  /** Email footer: "You're getting this because ..." */
  footerReason: string
  /** The link keys this lead magnet's emails may use. The click tracker only redirects to these. */
  links: readonly LinkKey[]
  /**
   * Buttons on this lead magnet's own page that go through the tracker with ?p=<slug>. Logged with
   * no subscriber and no step. Anyone can open those links, so page click counts can be inflated.
   */
  pageLinks?: readonly LinkKey[]
  /**
   * A required "What did you build it with?" dropdown on the signup form. The answer is saved in
   * dash.site_intake answers.built_with and on the subscriber row (built_with).
   */
  builtWithOptions?: readonly string[]
  /**
   * The dropdown above is optional (the Unstuck Kit). Nothing picked, or anything not in the list,
   * is saved as null instead of stopping the signup.
   */
  builtWithOptional?: boolean
  /**
   * A required "What kind of work are you looking for?" dropdown (the Starter Kit). The answer is
   * saved in dash.site_intake answers.work_interest only: there is no subscriber column for it.
   */
  workInterestOptions?: readonly string[]
  /**
   * The private kit page under /resources (e.g. '/unstuck/kit'). The `kit` link sends a subscriber of
   * this lead magnet there with their own token, and only they can open it.
   */
  kitPath?: string
  /**
   * This sequence gives way to the others (the Starter Kit): if the same email address was sent
   * another lead magnet's email in the last 20 hours, or has one due in the same cron run, this
   * one's step 2+ moves to the next day. Email 1 still goes out at signup. The others never wait.
   */
  giveWay?: boolean
  steps: readonly EmailStep[]
}
