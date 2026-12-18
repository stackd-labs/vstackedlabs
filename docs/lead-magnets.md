# Lead magnets

Gated free resources (checklists, guides) with an email follow-up sequence. They live inside the
main site (this repo) under `app/resources/`, and deploy with it. They were first built as a separate
app (`stackd-labs/stackd-lead-magnets`) and moved in on 2026-12-14. Pages and routes are in
`app/resources/`, SQL in `sql/lead-magnets/`, tests run with `npm run test:resources`, and the daily
email job is in `vercel.json`.

The first lead magnet is **Before You Launch** at `stackdstudiosai.com/resources/launch-guide`.
The second is the **8-Check Self-Audit** at `stackdstudiosai.com/resources/check` (short link
`/check`), a quiz with its result on screen and an optional emailed report (see
[The Self-Audit](#the-self-audit) below). The third is **What a Free Look Finds** at
`/resources/founding`, and the fourth is **The Unstuck Kit** at `/resources/unstuck` (short link
`/unstuck`), the first one built to bring people into the Discord (see
[The Unstuck Kit](#the-unstuck-kit)). The plumbing (tables, sender, cron, unsubscribe, click
tracking) is shared, so the next ones are a new folder and one registry line each, not new
infrastructure.

## How it works

```
Post / Discord / Reddit / homepage
  -> /resources/launch-guide?src=reddit            (form: first name optional, email, consent box)
  -> POST /resources/api/lead-magnets/subscribe
       - checks: email, consent, honeypot, fill time, 10 signups per IP per hour
       - dash.site_intake row (kind 'guide', answers.form = 'before-you-launch') so staff see it in Stackddash
       - dash.lead_magnet_subscribers row (source, utm_*, referrer, consent text + time, random token)
       - dash.lead_magnet_email_sends: one row per step, scheduled at signup + day offset
       - email 1 sent right away through Resend
  -> daily cron GET /resources/api/cron/lead-magnet-emails sends every due row (days 2, 5, 7, 10)
  -> every email link goes through /resources/r?t=<token>&l=<link_key>&s=<step> (logged, allowlisted)
  -> the PDF link unlocks /resources/api/lead-magnets/download?t=<token> (file lives in private/)
  -> footer + List-Unsubscribe header -> /resources/api/lead-magnets/unsubscribe?token=<token>
```

Rules the code keeps:

- **Same email twice:** email 1 is sent again (at most once every 10 minutes), never a second
  sequence. An unsubscribed address gets nothing more, even if someone signs it up again (the visitor sees the usual success message). A repeat signup resends email 1 at most once every 6 hours (once a minute with a new Self-Audit result).
- **Nothing sends twice:** `unique (subscriber_id, step)` in the database, and the cron *claims* a
  row (`scheduled` -> `sending`, only if nobody changed it since it was read) before sending.
  Two cron runs at once can't both send a row. The send row's id is also passed to Resend as an
  idempotency key, so retrying a failed row within 24 hours can't double-send.
- **Failures:** a failed send keeps its error in `error` and is retried on the next daily run, up to
  3 attempts in total. A row stuck in `sending` for 15+ minutes (a run that crashed) is retried too.
- **The `error` column has two meanings.** With `status = 'failed'` it is what went wrong. With
  `status = 'skipped'` it is the **skip reason**, not a failure: `unsubscribed`,
  `replaced by self-audit`, `no stored result`, and so on. The stats queries label it that way.
- **Unsubscribed:** remaining steps are marked `skipped` straight away, and the cron skips any it finds.
- **One sequence at a time:** the Self-Audit replaces Before You Launch (`replaces` in its config).
  - Someone in the Before You Launch sequence who opts in to the Self-Audit report: their
    still-scheduled Before You Launch steps become `skipped` with reason `replaced by self-audit`,
    and the Self-Audit sequence starts. Its emails cover the same ground.
  - Someone in the Self-Audit sequence who signs up for Before You Launch: they get Before You
    Launch email 1 (with the PDF), and its steps 2 to 5 are `skipped` with reason
    `replaced by self-audit`.
  - "In the sequence" means they still have a step scheduled. Once the Self-Audit sequence is
    over (or they unsubscribed from it), a Before You Launch signup gets the full series.
  - What a Free Look Finds replaces both (`replaces: ['before-you-launch', 'self-audit']`).
    Someone in either sequence who signs up for the free look sample: their still-scheduled steps
    become `skipped` with reason `replaced by free-look`, and the free look sequence starts.
    Someone in the free look sequence who opts in to the Self-Audit report (or signs up for Before
    You Launch) gets that email 1 only (the report, or the PDF); its later steps are `skipped` with
    reason `replaced by free-look`.
  - The Unstuck Kit is replaced by all three (each lists `'unstuck'` in its `replaces`): their
    sequences are closer to a paid next step, so they always win.
    - Someone in Before You Launch, the Self-Audit or the free look who signs up for the Unstuck Kit
      gets Unstuck email 1 (the kit) only; Unstuck steps 2 to 5 are `skipped` with reason
      `replaced by <their slug>`, and their own sequence keeps going.
    - Someone in the Unstuck sequence who signs up for any of the three: their still-scheduled
      Unstuck steps are `skipped` with reason `replaced by <that slug>`, and the new sequence starts.
- **Click tracker:** only redirects to keys in `lib/links.ts`, narrowed to the subscriber's lead
  magnet (or, for the Self-Audit results screen, to `rescue_form`, `discord` and `free_look`; or,
  for a page click `?p=<slug>`, to that lead magnet's `pageLinks`). Unknown keys go to the homepage
  (no open redirect). Email clicks are logged only with a valid subscriber token, results-screen
  clicks only with a valid result reference.
- **Page clicks** (the free look page's buttons, `/resources/r?l=discord&p=free-look`) are logged
  with no subscriber, no step and no result. Nothing checks who clicked, so **anyone can inflate
  page click counts** by opening the link. Read them as a rough guide; email clicks stay
  token-checked.
- **The gated PDF** is in `private/`, never `public/`. It is only served to a valid token.
- **The browser never talks to Supabase.** Only server routes do, with the service role key. The
  three tables have RLS on with no policies.

### Where things live

| What | Where |
| --- | --- |
| Every outside URL (Discord, Rescue form, Self-Audit, launch guide page, free look page, Excel waitlist) | `lib/links.ts` |
| Chanel's signature, mailing address, sender name | `lib/lead-magnets/email.ts` (`SIGNATURE`, `MAILING_ADDRESS`, `SENDER_NAME`) |
| Email layout (light, table-based, yellow rule) | `lib/lead-magnets/email.ts` |
| Signup, cron, unsubscribe, click and download rules | `lib/lead-magnets/service.ts` |
| Database access (server only) | `lib/lead-magnets/store-supabase.ts` |
| One lead magnet: config, emails, landing page | `lead-magnets/<slug>/` |
| Self-Audit questions, hints, fixes, critical/soon | `lead-magnets/self-audit/questions.ts` |
| Self-Audit scoring (page and server share it) | `lib/lead-magnets/self-audit-score.ts` |
| Free look switches (spots, turnaround, claimsOpen, spotsFull) | `lead-magnets/free-look/config.ts` (`FOUNDING`) |
| The example free look for a made-up app (page, private page, email 1) | `lead-magnets/free-look/sample.ts` |
| The Unstuck Kit's text (page, private kit page, Discord post) | `lead-magnets/unstuck/kit.ts` |
| The weekly live switch (Unstuck email 4, kit "Where to go next") | `lead-magnets/unstuck/config.ts` (`WEEKLY_LIVE`) |
| The Unstuck Kit's Discord post (generated, don't edit by hand) | `docs/unstuck-discord-post.md` (`npm run discord:unstuck`) |
| Tests | `test/` (`npm test`) |
| The list of lead magnets (and the /resources index) | `lib/lead-magnets/registry.ts` |
| Gated files | `private/` |
| SQL | `sql/2026-12-12_lead_magnets.sql`, then `sql/2026-12-14_self_audit_results.sql`, then `sql/2026-12-15_free_look.sql` |
| Daily cron | `vercel.json` (15:00 UTC = 10am Eastern) |

### The Self-Audit switch (Before You Launch, step 3)

`SELF_AUDIT.ready` in `lib/links.ts` is `true` since the Self-Audit PR, so day 5 of Before You
Launch sends the Self-Audit version ("How does your app do on 8 checks?"), linking to
`/resources/check`. The version is picked at send time, so this applies to everyone whose day 5
comes after that deploy, including people who signed up before it. Set it back to `false` and
deploy to send the fallback ("Ask your AI tool to check its own work") again, e.g. if `/check` has
to come down. The send row's `variant` column records which one each person got (`fallback` or
`self-audit`).

## The Self-Audit

```
Posts / Discord #resources / Substack / Before You Launch email 3 / site Rescue section
  -> /resources/check (short link /check, redirected by the main site)
       intro, then 8 steps (one per area), 24 Yes / No / Not sure questions
       Payments starts with "Does your app take payments?"; No = Not applicable, its 3 questions skipped
       in-progress answers kept in localStorage (stackd-self-audit-v1) until the result shows
  -> result on screen, no email needed: a status per area + the weakest area
       POST /resources/api/lead-magnets/results saves every completed audit (no personal data):
         - honeypot + at least 8 seconds since Start, 20 results per IP per hour
         - the server re-scores the raw answers; statuses sent by the browser are ignored
         - dash.lead_magnet_results row; returns the row id, a one-time token and a click reference
  -> results screen buttons (Request a Rescue review, Ask in #help-desk / Join the Discord) go
       through the click tracker: /resources/r?l=rescue_form&rr=<click reference>
         - logged in dash.lead_magnet_clicks: lead_magnet 'self-audit', no subscriber, step null,
           result_id = the result, so Rescue clicks split by red vs no-red
         - the reference is "<result id>.<HMAC of the id>": only the server can make one, so nobody
           can log clicks against someone else's result; it is not the claim token
         - only rescue_form and discord redirect from the results screen (no open redirect); a
           missing or forged reference still redirects, it just isn't logged
  -> "Email me my report" (optional): the usual subscribe route, plus the result id and token
       - the token links that result to the subscriber (once; it is stored only as a hash)
       - site_intake answers include area_statuses, weakest_area, red_count, yellow_count
       - email 1 (the report) now, then days 2, 5, 7, 10 from the daily cron
```

**Scoring** (`lib/lead-magnets/self-audit-score.ts`, tests in `test/self-audit-score.test.ts`):

| Status | When |
| --- | --- |
| FIX BEFORE LAUNCH (red) | any `critical` question answered No or Not sure |
| FIX SOON (yellow) | no red, but a `soon` question answered No or Not sure |
| LOOKS GOOD (green) | everything Yes |
| NOT APPLICABLE | Payments only, when the app takes no payments |

Weakest area: worst status first (red, then yellow), then the most No / Not sure answers, then the
fixed order Security, Database, Auth, Payments, APIs, Deploys, Performance, Cost. All green = no
weakest area.

**Emails** are personalised from the subscriber's **latest** linked result, re-scored from its raw
answers at send time. The `variant` column says which version went out:

| Step | Day | Versions |
| --- | --- | --- |
| 1 | 0 | `report` (every No / Not sure with its fix, red areas first) or `all-green` |
| 2 | 2 | `weakest:<area>` (8 versions) or `all-green` |
| 3 | 5 | one version: why we stabilize before we rebuild |
| 4 | 7 | `red` (founding-member free look + #help-desk) or `no-red` (#help-desk) |
| 5 | 10 | `red` (mentions their red count) or `no-red` |

**Retaking:** a repeat opt-in with the same email links the new result (latest wins), sends the
report again straight away (the 10-minute resend cooldown doesn't apply when there's a new
result) and keeps the existing schedule.

## What a Free Look Finds

```
Stories / pinned posts / Discord welcome message / #stackd-rescue /
Before You Launch email 4 / Self-Audit email 4 (red) / Self-Audit results screen (red)
  -> /resources/founding (short link /founding, redirected by the main site)
       what the free look is, a preview of the example free look, the founding perks
       every button goes through the tracker as a page click (?p=free-look, see "Page clicks")
  -> form: first name (optional), email, "What did you build it with?" (required dropdown), consent
       - built_with saved in dash.site_intake answers.built_with and on the subscriber row
  -> the full sample opens on screen (and scrolls into view)
  -> email 1 now: the sample link (/resources/founding/sample?t=<subscriber token>) + 3 things to have ready
     email 2 (day 1): claim your spot   email 3 (day 4): other perks   email 4 (day 8): Rescue
```

**The sample is fictional** ("Sample Pet-Sitting App", a made-up app with a deliberately generic
name, so it can't match a real product) and carries "Example free look for a sample app. The app
is made up, and these are not a real client's results." on every view, plus in email 1. To change it, edit
`lead-magnets/free-look/sample.ts`: the page, the private page and the hero card all read it.

**The private sample page** (`/resources/founding/sample?t=<token>`) uses the subscriber's own
random token, the same one as their unsubscribe link, so it never expires. A wrong or unknown token
shows "This link has expired or isn't valid" with a button back to `/resources/founding`. It is
noindex, and its Rescue button is tracked against that subscriber.

**Claims happen in Discord** (#stackd-rescue), so they aren't in these tables: count them by hand
for now. Page clicks to the Discord are the closest number we have, and they can be inflated.

### The switches

All four live in `lead-magnets/free-look/config.ts` (`FOUNDING`). Pages pick them up with the next
deploy; emails read them when each one is sent.

| Switch | Now | What it changes |
| --- | --- | --- |
| `spots` | `null` | A number shows "Free looks are for the first {spots} founding members." (page and emails). `null` hides it. |
| `turnaround` | `null` | e.g. `'3 business days'` shows "Summaries usually come back within {turnaround}." `null` hides it. |
| `claimsOpen` | `false` | `false`: the page says spots aren't open yet and email 2 is version B. `true`: claim steps and email 2 version A. |
| `spotsFull` | `false` | `true`: "Founding spots are full" on the page (no form, sample ungated), email 2 version C, emails 3 and 4 spots-full versions. Wins over `claimsOpen`. |

No countdowns, no "only X left": the page never shows how many spots remain.

### Emails

| Step | Day | Versions (`variant`) |
| --- | --- | --- |
| 1 | 0 | one version: the sample link + what to have ready |
| 2 | 1 | `open` (version A), `closed` (version B, claims not open yet) or `full` (version C) |
| 3 | 4 | `perks` or `full` |
| 4 | 8 | `rescue` or `full` (drops the first paragraph) |
| 5 | on demand | `spots-open`: "Founding free looks are open", see below |

### When claims open: the "spots are open" email

1. Set `claimsOpen: true` (and `spots` / `turnaround` if confirmed) in
   `lead-magnets/free-look/config.ts`, and deploy.
2. Then call the route once:

```bash
curl -X POST https://www.stackdstudiosai.com/resources/api/lead-magnets/free-look/spots-open \
  -H "Authorization: Bearer $CRON_SECRET"
```

It emails everyone who got email 2's `closed` version and hasn't unsubscribed, and replies with
`matched` (people who got version B), `queued` (newly queued now) and `alreadyHad`. Each person
can have only one step 5 row (the sends table is unique per subscriber and step), so calling it
again never emails anyone twice; it only picks up people who got version B since the last call.
It refuses (409) while `claimsOpen` is false or `spotsFull` is true, and a queued email that is
still waiting when claims close again is skipped, not sent. It sends straight away; anything left
over goes with the next daily cron.

## The Unstuck Kit

```
Bio link / Story polls with link stickers / Reddit and Facebook answers
  -> /resources/unstuck (short link /unstuck): what's inside + prompt 01 to try (with a copy button)
       its Discord button goes through the tracker as a page click (?p=unstuck, see "Page clicks")
  -> form: first name (optional), email, "What do you build with?" (optional dropdown), consent
       - built_with saved in dash.site_intake answers.built_with and on the subscriber row (null if skipped)
  -> the full kit opens on screen (and scrolls into view), a copy button on every prompt
  -> email 1 now: the private kit link (/resources/unstuck/kit?t=<subscriber token>) + the Discord invite
     email 2 (day 2): read the error   email 3 (day 4): how to ask   email 4 (day 6): live or show your build
     email 5 (day 9): free look or Rescue

Discord members: the kit is posted in #resources as plain text (docs/unstuck-discord-post.md), no form.
```

**The kit is written once**, in `lead-magnets/unstuck/kit.ts`. The page's hero card and preview,
the full kit after the form, the private kit page and the Discord post all read it. Copy buttons
copy the text exactly as it is in `kit.ts` (not what's on screen), so there are never line numbers
or extra spaces. After editing the kit, run `npm run discord:unstuck` and repost the messages that
changed; `npm run test:resources` fails while `docs/unstuck-discord-post.md` is out of date.

**The private kit page** (`/resources/unstuck/kit?t=<token>`) works like the free look's sample
page: the subscriber's own random token, never expires, noindex. A wrong token shows "This link
has expired or isn't valid" with a button back to `/resources/unstuck`. Its Discord button is
tracked against that subscriber (step `null`).

**Save as PDF.** There is no PDF file. On a page with the full kit on it, the browser's Print ->
"Save as PDF" keeps only the kit (no nav, footer, form or copy buttons), black on white
(`lead-magnets/unstuck/print.css`).

**Copy clicks are not tracked** (decided 2026-12-19). The click log only records links that
redirect, so it would need a new route; skipped for now.

### The weekly live switch

`WEEKLY_LIVE` in `lead-magnets/unstuck/config.ts`, `null` for now (waiting on Chanel's day and
time). Set it like `{ day: 'Thursday', time: '7pm ET' }` and deploy. Emails read it when each one
is sent; the pages with the next deploy. Then run `npm run discord:unstuck` and edit the last
Discord message to match.

| `WEEKLY_LIVE` | Email 4 | Kit "Where to go next" |
| --- | --- | --- |
| `null` (or an empty day or time) | version B, `show-your-build`: "What are you building?" | #help-desk and #show-your-build only |
| set | version A, `live`: "Watch a broken app get fixed" | adds "The weekly live: Every {day} at {time}, we fix a broken AI-built app live." |

### Emails

| Step | Day | Versions (`variant`) |
| --- | --- | --- |
| 1 | 0 | one version: the private kit link + the Discord invite |
| 2 | 2 | one version: read the error |
| 3 | 4 | one version: how to ask |
| 4 | 6 | `live` (version A) or `show-your-build` (version B), from `WEEKLY_LIVE` |
| 5 | 9 | `free-look` while free look claims are open and spots aren't full (`FOUNDING` in `lead-magnets/free-look/config.ts`), otherwise `rescue` |

"Discord joins" and "first #help-desk posts" happen in Discord, so they aren't in these tables:
count them by hand for now.

## The First Paid Task Starter Kit

The fifth funnel, and the first for **Stackd Excel workers** instead of builders. Its links point to
Stackd Excel (excel.stackdstudiosai.com), not Rescue.

```
TikTok / Facebook remote-work groups / affiliates / (later) the Excel waitlist
  -> /resources/work (short link /work): the problem, what's inside, red flags 01 to 03 as a preview
  -> form: first name (optional), email, "What kind of work are you looking for?" (required), consent
       - work_interest saved in dash.site_intake answers.work_interest ONLY (no subscriber column, no SQL)
  -> the full kit opens on screen (and scrolls into view); its waitlist and Discord buttons are page clicks (?p=starter-kit)
  -> email 1 now: the private kit link (/resources/work/kit?t=<subscriber token>) + "workers never pay"
     email 2 (day 2): 12 signs a job offer isn't real (forwardable)   email 3 (day 4): how levels work
     email 4 (day 6): save your spot on the Excel waitlist             email 5 (day 9): you're not doing this alone
```

**The kit is written once**, in `lead-magnets/starter-kit/kit.ts`: the hero card and preview (red
flags 01 to 03), the full kit after the form, the private kit page and email 2's list all read it.

**The private kit page** (`/resources/work/kit?t=<token>`) works like the Unstuck Kit's: the
subscriber's own random token, never expires, noindex, and only a Starter Kit subscriber's token
opens it (an Unstuck Kit token doesn't, and the other way round). A wrong token shows "This link has
expired or isn't valid" with a button back to `/resources/work`. The `kit` link key sends each
subscriber to the kit they joined (`kitPath` in each config); without a valid token it still goes to
the Unstuck Kit's public page, as before.

**Save as PDF**: the same print stylesheet as the Unstuck Kit (`lead-magnets/unstuck/print.css`).
On paper the buttons become their addresses.

**Short link `/work`** replaces the old `/work -> /` redirect from April 2026 ("hide /work page from
users"). It matches `/work` exactly, so the portfolio images under `/work/*.jpg` are not affected.

### What the kit says about Stackd Excel (checked against the code)

Sections 2 and 3 of the kit and email 3 describe Excel as the code on `stackd-labs/stackd-marketplace`
`master` (1beb5b2, what the live site runs) works, checked 2026-12-19. If Excel changes, check these
again:

- Fixed-price work only (`HOURLY_WORK_ENABLED = false` in `lib/work-types.ts`): **tasks** (set pay
  per spot, always claimed) and **projects** (one total price). Both need a deadline. Shifts and jobs
  are paused, so the kit never mentions them.
- Projects are "Talent apply, I choose" (default, apply with a short note) or "First qualified talent
  claims it". Clients can also invite. New workers hold one piece of work at a time.
- Listings are reviewed by Stackd and paid for by the client before they open. Work: submit, Stackd
  may review, client approves or asks for changes (up to the listing's revisions), pay goes to the
  balance, cash out to a bank account through Stripe. The client's fee is never taken from the pay.
- **Cashing out a small balance early has a worker fee**, so the promise is always "Workers never pay
  to join, browse, apply or qualify on Stackd." (Excel's own footer wording), never "workers never pay".
- Six levels: Starter, Support, Skilled, Builder, Specialist, Lead. Up through verified skills,
  finished work, client rating and on-time rate; Lead also needs a Stackd leadership review.
- Skill checks: a sample batch, scenario questions or a practical task; most graded at once, some
  reviewed by a person who leaves a note on a fail; retry after a wait; no timer.

**The Excel waitlist page needs a copy update before this goes live.** As of 2026-12-19 it still
says "Paid tasks, projects, shifts and jobs" and "from $24 remote tasks up to senior projects", and
its meta description lists shifts and jobs. Rhona is fixing that in a separate Excel repo PR.

### One inbox, one email a day (`giveWay`)

The Starter Kit has no `replaces` either way: someone in a builder funnel and the Starter Kit gets
both, since the topics don't overlap. Instead it **gives way** (`giveWay: true`): when the cron is
about to send Starter Kit step 2 to 5, and the same email address (under any other lead magnet, still
subscribed) was sent one of our emails in the last 20 hours, or has one scheduled and due now, the
Starter Kit email moves to the next day (status back to `scheduled`, the attempt not counted). The
cron summary counts these as `deferred`. Email 1 still goes out at signup, and the builder funnels
never wait. Example: someone who joins the Unstuck Kit and the Starter Kit on the same day gets the
Unstuck emails on days 0/2/4/6/9 and the Starter Kit's on 0/3/5/7/10.

### Emails

| Step | Day | Versions (`variant`) |
| --- | --- | --- |
| 1 | 0 | one version: the private kit link + the "workers never pay" promise |
| 2 | 2 | one version: the 12 red flags (names only), "Got this from a friend?" line on top linking `stackdstudiosai.com/work?src=forward` (not tracked as the subscriber's click; forwarded sign-ups show as source `forward`) |
| 3 | 4 | one version: how levels work |
| 4 | 6 | `waitlist` (version A) while `EXCEL_WAITLIST_URL` in `lib/links.ts` is set, `discord` (version B) while it's `null` |
| 5 | 9 | one version: the Discord and Stackd Learn (coming) |

Any step can land a day later than this because of `giveWay`.

**Setting `EXCEL_WAITLIST_URL`** (done in this PR) also changed two Free Look places: email 3 ("Your
other founding perks") gets a "Join the Excel waitlist" button, and step 03 on `/resources/founding`
gets one too. Set it back to `null` to hide them all and send Starter Kit email 4 version B.

### Later: send the kit after someone joins the Excel waitlist

Not built (it needs a change in the Excel repo). How it could work: after the Excel waitlist form
saves a worker (`intent` work or both), its server action calls our subscribe route **server-side**
(`POST https://www.stackdstudiosai.com/resources/api/lead-magnets/subscribe` with
`leadMagnet: 'starter-kit'`, `src: 'excel-waitlist'`, and `workInterest` mapped from its "What can you
do?" answer, or "Not sure yet"). Consent: the Excel waitlist form today has **no** marketing consent
box ("We only email you about your spot and launch"), so consent can't carry over. Chanel would add a
separate, unticked checkbox to that form ("Also send me the free starter kit and a few short emails")
and only call our route when it's ticked, passing `consent: true` and the wording shown. Our route
would also need a way to accept a trusted server call (for example a shared secret header that skips
the honeypot and fill-time checks), since those are built for browsers.

## Add the next lead magnet

1. Put the file in `private/` (e.g. `private/supabase-rls-cheatsheet.pdf`). Never `public/`.
   No file (a tool, like the Self-Audit)? Leave `file` out of the config.
2. Copy `lead-magnets/before-you-launch/` to `lead-magnets/<new-slug>/` and edit:
   - `config.ts`: `slug` (stored in the database, never change it once live), `path` (page URL
     under /resources), title, one line and button text for the index, `file.name`, consent text,
     footer reason, allowed `links`.
   - `emails.ts`: the steps. Each step has a `step` number, `dayOffset` (step 1 must be 0) and an
     email written as blocks (`p`, `ul`, `ol`, `button`, `quote`). Inline: `**bold**`, `` `code` ``,
     `[label](link_key)`.
   - `LandingPage.tsx`: the page copy. Reuse `components/lead-magnets/SignupForm.tsx`.
3. New outside URL? Add a key to `LINK_KEYS` and `linkTarget()` in `lib/links.ts`, then list it in
   the config's `links`.
4. Add the config to `LEAD_MAGNETS` in `lib/lead-magnets/registry.ts` (it then shows on /resources).
5. Add `app/<path>/page.tsx` (copy `app/launch-guide/page.tsx`) with its own title, description and
   Open Graph tags.
6. Check it locally in demo mode (below). No SQL, cron or env changes are needed.
7. A quiz or tool whose emails depend on the answers: see `lead-magnets/self-audit/`
   (`usesResult: true`, the results route, and steps that read `ctx.result`).

## Env vars

Same names as the main site, plus three new ones. Set them in this app's Vercel project
(Production and Preview).

| Var | What | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | same value as the main site |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key | **server only**, never `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_DB_SCHEMA` | `dash` | |
| `RESEND_API_KEY` | Resend key | same value as the main site |
| `NEXT_PUBLIC_SITE_URL` | `https://www.stackdstudiosai.com` | email links, unsubscribe and logo URLs are built from it |
| `LEAD_MAGNET_FROM_EMAIL` | e.g. `Stackd Studios AI <chanel@stackdstudiosai.com>` | **new**. A bare address gets "Stackd Studios AI" as the name |
| `LEAD_MAGNET_REPLY_TO` | e.g. `chanel@stackdstudiosai.com` | **new**. Also used for the mailto unsubscribe |
| `CRON_SECRET` | long random string | **new**. Vercel sends it to the cron route as a bearer token |

## Run it locally

```bash
npm install
# Demo mode: a JSON file database and an email outbox under .data/. No live data is touched.
LEAD_MAGNET_DEMO=1 NEXT_PUBLIC_SITE_URL=http://localhost:3100 CRON_SECRET=local npx next dev -p 3100
```

- Page: http://localhost:3100/resources/launch-guide
- Sent emails: `.data/outbox/*.html` and `.txt` (with the headers)
- Self-Audit: http://localhost:3100/resources/check
- Every email: http://localhost:3100/resources/api/lead-magnets/preview?i=0 (0 to 5, `&format=text`)
- Every Self-Audit email variant: `...preview?m=self-audit&i=0` (0 to 16, from sample answers in
  `lead-magnets/self-audit/samples.ts`)
- Unstuck Kit: http://localhost:3100/resources/unstuck (private kit page: the "Open the Unstuck Kit"
  link in `.data/outbox/`), every version of its emails: `...preview?m=unstuck&i=0` (0 to 7)
- Starter Kit: http://localhost:3100/resources/work (private kit page: the "Open the starter kit"
  link in `.data/outbox/`), every version of its emails: `...preview?m=starter-kit&i=0` (0 to 5)
- Cron: `curl -H "Authorization: Bearer local" http://localhost:3100/resources/api/cron/lead-magnet-emails`
- To make later steps due, edit `scheduled_for` in `.data/demo-db.json`.

Demo mode only works with `next dev`. It can't turn on in a production build.

Tests: `npm test` (Node's built-in test runner, no extra packages). They cover the scoring, the
results route, the report and every email variant, the cron, the one-sequence rule both ways and
Before You Launch step 3, against the demo store in a temp folder.

## Stats

There's no dashboard yet. Run these in the Supabase SQL editor (the project with the `dash` schema).
Days are grouped in Eastern time.

```sql
-- STATS 1 of 13: signups per day, per lead magnet (newest first)
select (created_at at time zone 'America/New_York')::date as day,
       lead_magnet,
       count(*) as signups
from dash.lead_magnet_subscribers
group by 1, 2
order by 1 desc, 2;
```

```sql
-- STATS 2 of 13: signups by source (?src= first, then utm_source, then referrer site)
select lead_magnet,
       coalesce(source, utm_source, substring(referrer from '^https?://(?:www\.)?([^/]+)'), '(direct)') as source,
       count(*) as signups
from dash.lead_magnet_subscribers
group by 1, 2
order by 1, 3 desc;
```

```sql
-- STATS 3 of 13: emails sent / failed / skipped / still scheduled, per step (step 3 split by version)
select s.lead_magnet,
       e.step,
       coalesce(e.variant, '-') as version,
       count(*) filter (where e.status = 'sent')      as sent,
       count(*) filter (where e.status = 'failed')    as failed,
       count(*) filter (where e.status = 'skipped')   as skipped,
       count(*) filter (where e.status = 'scheduled') as scheduled,
       count(*) filter (where e.status = 'sending')   as sending
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
group by 1, 2, 3
order by 1, 2, 3;

-- Why steps were skipped. For skipped rows the error column holds the skip reason, not a failure.
select s.lead_magnet,
       e.step,
       e.error as skip_reason,
       count(*) as skipped
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
where e.status = 'skipped'
group by 1, 2, 3
order by 1, 2, 4 desc;
```

```sql
-- STATS 4 of 13: unsubscribes, overall and by the last email they got before leaving
select s.lead_magnet,
       count(*) as subscribers,
       count(*) filter (where s.unsubscribed_at is not null) as unsubscribed,
       round(100.0 * count(*) filter (where s.unsubscribed_at is not null) / nullif(count(*), 0), 1) as unsub_pct
from dash.lead_magnet_subscribers s
group by 1
order by 1;

select lead_magnet, last_email_before_unsub, count(*) as people
from (
  select s.lead_magnet, s.id,
         coalesce(max(e.step)::text, 'none') as last_email_before_unsub
  from dash.lead_magnet_subscribers s
  left join dash.lead_magnet_email_sends e
    on e.subscriber_id = s.id and e.status = 'sent' and e.sent_at <= s.unsubscribed_at
  where s.unsubscribed_at is not null
  group by s.lead_magnet, s.id
) t
group by 1, 2
order by 1, 2;
```

```sql
-- STATS 5 of 13: clicks per link per step (total clicks and distinct people)
select lead_magnet,
       step,
       link_key,
       count(*) as clicks,
       count(distinct subscriber_id) as people
from dash.lead_magnet_clicks
group by 1, 2, 3
order by 1, 2, 4 desc;
```

```sql
-- STATS 6 of 13: funnel - how many people downloaded, joined Discord, took the Self-Audit, opened the Rescue form
select s.lead_magnet,
       count(distinct s.id) as signups,
       count(distinct c.subscriber_id) filter (where c.link_key = 'pdf')         as clicked_pdf,
       count(distinct c.subscriber_id) filter (where c.link_key = 'discord')     as clicked_discord,
       count(distinct c.subscriber_id) filter (where c.link_key = 'self_audit')  as clicked_self_audit,
       count(distinct c.subscriber_id) filter (where c.link_key = 'rescue_form') as clicked_rescue_form
from dash.lead_magnet_subscribers s
left join dash.lead_magnet_clicks c on c.subscriber_id = s.id
group by 1
order by 1;
```

```sql
-- STATS 7 of 13: recent failed sends with their error (expected: empty). Failed only: skipped rows' reasons are in STATS 3.
select s.lead_magnet, e.step, e.attempts, e.error as failure, e.scheduled_for
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
where e.status = 'failed'
order by e.scheduled_for desc
limit 50;
```

### Self-Audit stats

```sql
-- STATS 8 of 13: Self-Audits completed per day (with or without an email), and how many asked for the report
select (created_at at time zone 'America/New_York')::date as day,
       count(*) as completed,
       count(*) filter (where subscriber_id is not null) as asked_for_report
from dash.lead_magnet_results
where lead_magnet = 'self-audit'
group by 1
order by 1 desc;
```

```sql
-- STATS 9 of 13: completion to opt-in rate by source (the row with an empty source is the overall total)
select coalesce(source, utm_source, substring(referrer from '^https?://(?:www\.)?([^/]+)'), '(direct)') as source,
       count(*) as completed,
       count(*) filter (where subscriber_id is not null) as opted_in,
       round(100.0 * count(*) filter (where subscriber_id is not null) / nullif(count(*), 0), 1) as opt_in_pct
from dash.lead_magnet_results
where lead_magnet = 'self-audit'
group by rollup (1)
order by 2 desc;
```

```sql
-- STATS 10 of 13: how often each area comes out red / yellow / green / not applicable
select a.key as area,
       count(*) filter (where a.value = 'red')    as red,
       count(*) filter (where a.value = 'yellow') as yellow,
       count(*) filter (where a.value = 'green')  as green,
       count(*) filter (where a.value = 'na')     as not_applicable,
       round(100.0 * count(*) filter (where a.value = 'red') / nullif(count(*) filter (where a.value <> 'na'), 0), 1) as red_pct
from dash.lead_magnet_results r,
     jsonb_each_text(r.area_statuses) a
where r.lead_magnet = 'self-audit'
group by 1
order by array_position(array['security','database','auth','payments','apis','deploys','performance','cost'], a.key);
```

```sql
-- STATS 11 of 13: how common each weakest area is ('(all green)' = no weakest area)
select coalesce(weakest_area, '(all green)') as weakest_area,
       count(*) as audits,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from dash.lead_magnet_results
where lead_magnet = 'self-audit'
group by 1
order by 2 desc;
```

```sql
-- STATS 12 of 13: the most common No and Not sure answers per question (q01..q24, see lead-magnets/self-audit/questions.ts)
select q.key as question,
       count(*) filter (where q.value = 'no')       as answered_no,
       count(*) filter (where q.value = 'not_sure') as answered_not_sure,
       count(*) filter (where q.value = 'yes')      as answered_yes,
       round(100.0 * count(*) filter (where q.value <> 'yes') / nullif(count(*), 0), 1) as gap_pct
from dash.lead_magnet_results r,
     jsonb_each_text(r.answers) q
where r.lead_magnet = 'self-audit'
  and q.key like 'q%'
group by 1
order by gap_pct desc, 1;
```

```sql
-- STATS 13 of 13: Rescue form clicks, red vs no-red results, from the results screen and from emails
-- results screen: audience = completed audits, by that result (only red results show the Rescue button)
-- email:          audience = report subscribers, by their latest result (email clicks have result_id null)
with screen as (
  select 'results screen' as place,
         case when r.red_count > 0 then 'has a red area' else 'no red area' end as result,
         count(*) as audience,
         count(*) filter (where exists (
           select 1 from dash.lead_magnet_clicks c
           where c.result_id = r.id and c.link_key = 'rescue_form')) as clicked_rescue_form
  from dash.lead_magnet_results r
  where r.lead_magnet = 'self-audit'
  group by 2
),
latest as (
  select distinct on (subscriber_id) subscriber_id, red_count
  from dash.lead_magnet_results
  where lead_magnet = 'self-audit' and subscriber_id is not null
  order by subscriber_id, claimed_at desc
),
email as (
  select 'email' as place,
         case when l.red_count > 0 then 'has a red area' else 'no red area' end as result,
         count(distinct l.subscriber_id) as audience,
         count(distinct c.subscriber_id) as clicked_rescue_form
  from latest l
  left join dash.lead_magnet_clicks c
    on c.subscriber_id = l.subscriber_id and c.link_key = 'rescue_form' and c.result_id is null
  group by 2
)
select place, result, audience, clicked_rescue_form,
       round(100.0 * clicked_rescue_form / nullif(audience, 0), 1) as click_pct
from (select * from screen union all select * from email) t
order by 1 desc, 2;
```

The results screen only shows "Request a Rescue review" when an area is red, so its no-red row
is 0 by design; the no-red screen's only button is Discord. Results-screen clicks also appear in
STATS 5 as step `null` with no subscriber (so they count as clicks there, not as people).

### Free look stats

```sql
-- FREE LOOK STATS 1 of 6: free look sign-ups per day (newest first)
select date_trunc('day', created_at)::date as day, count(*) as signups
from dash.lead_magnet_subscribers
where lead_magnet = 'free-look'
group by 1
order by 1 desc;
```

```sql
-- FREE LOOK STATS 2 of 6: free look sign-ups by "What did you build it with?"
select coalesce(built_with, '(not given)') as built_with, count(*) as signups,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from dash.lead_magnet_subscribers
where lead_magnet = 'free-look'
group by 1
order by 2 desc;
```

```sql
-- FREE LOOK STATS 3 of 6: free look sign-ups by source (?src= first, then utm_source, then referrer site)
select coalesce(source, utm_source, substring(referrer from '^https?://([^/]+)'), '(direct)') as source,
       count(*) as signups
from dash.lead_magnet_subscribers
where lead_magnet = 'free-look'
group by 1
order by 2 desc;
```

```sql
-- FREE LOOK STATS 4 of 6: clicks to the Discord from this funnel, page vs each email
-- (page clicks have no subscriber and can be inflated; claims themselves are counted by hand in Discord)
select case when step is null then 'page' else 'email ' || step end as place,
       count(*) as clicks,
       count(distinct subscriber_id) as people
from dash.lead_magnet_clicks
where lead_magnet = 'free-look' and link_key = 'discord'
group by 1
order by 1;
```

```sql
-- FREE LOOK STATS 5 of 6: Rescue form clicks from free look email 4, out of everyone it was sent to
select (select count(*) from dash.lead_magnet_email_sends e
          join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
         where s.lead_magnet = 'free-look' and e.step = 4 and e.status = 'sent') as email4_sent,
       count(*) as clicks,
       count(distinct c.subscriber_id) as people
from dash.lead_magnet_clicks c
where c.lead_magnet = 'free-look' and c.link_key = 'rescue_form' and c.step = 4;
```

```sql
-- FREE LOOK STATS 6 of 6: which version of each free look email went out (email 2 open / closed / full, step 5 = spots are open)
select e.step, coalesce(e.variant, '(not sent yet)') as version, e.status, count(*) as emails
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
where s.lead_magnet = 'free-look'
group by 1, 2, 3
order by 1, 2, 3;
```

### Unstuck Kit stats

The main number for this funnel is **email 1's Discord click** (UNSTUCK STATS 4, row `email 1`,
`people`). Discord joins and first #help-desk posts are counted in Discord, by hand for now.

```sql
-- UNSTUCK STATS 1 of 6: Unstuck Kit sign-ups per day (newest first)
select date_trunc('day', created_at)::date as day, count(*) as signups
from dash.lead_magnet_subscribers
where lead_magnet = 'unstuck'
group by 1
order by 1 desc;
```

```sql
-- UNSTUCK STATS 2 of 6: Unstuck Kit sign-ups by source (?src= first, then utm_source, then referrer site)
select coalesce(source, utm_source, substring(referrer from '^https?://([^/]+)'), '(direct)') as source,
       count(*) as signups
from dash.lead_magnet_subscribers
where lead_magnet = 'unstuck'
group by 1
order by 2 desc;
```

```sql
-- UNSTUCK STATS 3 of 6: Unstuck Kit sign-ups by "What do you build with?" (optional, so expect some "(not given)")
select coalesce(built_with, '(not given)') as built_with, count(*) as signups,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from dash.lead_magnet_subscribers
where lead_magnet = 'unstuck'
group by 1
order by 2 desc;
```

```sql
-- UNSTUCK STATS 4 of 6: Discord clicks from each Unstuck email (and the page), against how many got that email
-- (email 1 is the main number; 'page' = the public page's button, no subscriber, can be inflated;
--  'kit page' = the private kit page's button, step null with a subscriber)
with sent as (
  select e.step, count(*) as sent
  from dash.lead_magnet_email_sends e
  join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
  where s.lead_magnet = 'unstuck' and e.status = 'sent'
  group by 1
)
select case when c.step is not null then 'email ' || c.step
            when c.subscriber_id is null then 'page'
            else 'kit page' end as place,
       max(sent.sent) as emails_sent,
       count(*) as clicks,
       count(distinct c.subscriber_id) as people
from dash.lead_magnet_clicks c
left join sent on sent.step = c.step
where c.lead_magnet = 'unstuck' and c.link_key = 'discord'
group by 1
order by 1;
```

```sql
-- UNSTUCK STATS 5 of 6: free look and Rescue clicks from Unstuck email 5, by the version each person got
select e.variant as version,
       count(distinct e.subscriber_id) as email5_sent,
       count(c.id) filter (where c.link_key = 'free_look') as free_look_clicks,
       count(distinct c.subscriber_id) filter (where c.link_key = 'free_look') as free_look_people,
       count(c.id) filter (where c.link_key = 'rescue_form') as rescue_clicks,
       count(distinct c.subscriber_id) filter (where c.link_key = 'rescue_form') as rescue_people
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
left join dash.lead_magnet_clicks c on c.subscriber_id = e.subscriber_id and c.step = 5 and c.lead_magnet = 'unstuck'
where s.lead_magnet = 'unstuck' and e.step = 5 and e.status = 'sent'
group by 1
order by 1;
```

```sql
-- UNSTUCK STATS 6 of 6: which version of each Unstuck email went out, and why steps were skipped
select e.step, coalesce(e.variant, '(not sent)') as version, e.status,
       case when e.status = 'skipped' then e.error end as skip_reason, count(*) as emails
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
where s.lead_magnet = 'unstuck'
group by 1, 2, 3, 4
order by 1, 2, 3, 4;
```

### Starter Kit stats

The main number for this funnel is **email 4's waitlist click** (STARTER STATS 4, row `email 4`,
`people`). Completed Excel waitlist sign-ups are in the Excel app, not here: the Excel waitlist
doesn't record where people came from yet.

```sql
-- STARTER STATS 1 of 5: Starter Kit sign-ups per day (newest first)
select date_trunc('day', created_at)::date as day, count(*) as signups
from dash.lead_magnet_subscribers
where lead_magnet = 'starter-kit'
group by 1
order by 1 desc;
```

```sql
-- STARTER STATS 2 of 5: Starter Kit sign-ups by source (?src= first, then utm_source, then referrer site; 'forward' = email 2's friend line)
select coalesce(source, utm_source, substring(referrer from '^https?://([^/]+)'), '(direct)') as source,
       count(*) as signups
from dash.lead_magnet_subscribers
where lead_magnet = 'starter-kit'
group by 1
order by 2 desc;
```

```sql
-- STARTER STATS 3 of 5: Starter Kit sign-ups by "What kind of work are you looking for?" (from dash.site_intake)
select coalesce(i.answers->>'work_interest', '(not given)') as work_interest, count(*) as signups,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from dash.lead_magnet_subscribers s
join dash.site_intake i on i.id = s.intake_id
where s.lead_magnet = 'starter-kit'
group by 1
order by 2 desc;
```

```sql
-- STARTER STATS 4 of 5: Excel waitlist clicks from each Starter Kit email (and the pages), against how many got that email
-- (email 4 is the main number; 'page' = the public page's button after the form, no subscriber, can be inflated;
--  'kit page' = the private kit page's button, step null with a subscriber)
with sent as (
  select e.step, count(*) as sent
  from dash.lead_magnet_email_sends e
  join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
  where s.lead_magnet = 'starter-kit' and e.status = 'sent'
  group by 1
)
select case when c.step is not null then 'email ' || c.step
            when c.subscriber_id is null then 'page'
            else 'kit page' end as place,
       max(sent.sent) as emails_sent,
       count(*) as clicks,
       count(distinct c.subscriber_id) as people
from dash.lead_magnet_clicks c
left join sent on sent.step = c.step
where c.lead_magnet = 'starter-kit' and c.link_key = 'excel_waitlist'
group by 1
order by 1;
```

```sql
-- STARTER STATS 5 of 5: which version of each Starter Kit email went out, how many were moved a day (giveWay), and why steps were skipped
select e.step, coalesce(e.variant, case when e.status = 'sent' then '(one version)' else '(not sent)' end) as version, e.status,
       case when e.status = 'skipped' then e.error end as skip_reason,
       count(*) as emails,
       count(*) filter (where e.sent_at::date > (s.created_at + make_interval(days => (array[0,2,4,6,9])[e.step]))::date) as sent_later_than_planned
from dash.lead_magnet_email_sends e
join dash.lead_magnet_subscribers s on s.id = e.subscriber_id
where s.lead_magnet = 'starter-kit'
group by 1, 2, 3, 4
order by 1, 2, 3, 4;
```

Things to know when reading the numbers:

- Some company mail filters open every link in an email to scan it. Those show up as clicks (and,
  rarely, as an unsubscribe). Read `people` rather than `clicks`, and expect a little noise.
- The cron runs once a day, so a step can go out up to a day after its exact due time.
- Signups from the main site's homepage form (the old launch guide) are **not** in these tables
  yet. They still go to `dash.site_intake` with `answers.form = 'launch-guide'`. See PR C below.

## Later: PR C (homepage section)

The main site's homepage launch guide section (`components/tech/LaunchGuide.tsx` in
`stackd-labs/vstackedlabs`) still uses its own form, `/api/launch-guide` and a single thank-you
email, so homepage signups don't join this sequence. PR C points that section (its button and the
nav/footer "Free launch guide" links) at `/resources/launch-guide?src=homepage`, so every signup
gets the full 5-email series and shows in these stats. Keep the old `/api/launch-guide` route
working for links already in people's inboxes.
