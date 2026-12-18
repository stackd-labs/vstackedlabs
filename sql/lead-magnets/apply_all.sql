-- Free resources (lead magnets): all three files in order. Safe to re-run: add-only, every
-- statement is 'if not exists'. Paste this whole file into the Supabase SQL editor of the
-- Stackd collective project (tcssbqlydyjtbnltrbye).

-- ═════ 2026-12-12_lead_magnets.sql ═════
-- LEAD MAGNETS 1 of 1: three new dash tables shared by every lead magnet (expected: "Success. No rows returned")
--
-- Where: the Supabase project that holds the dash schema (the same one the main site's
-- launch guide writes dash.site_intake to). SQL editor, run the whole file once.
-- Safe to re-run: add-only. No drops, no renames, nothing existing is changed.
--
-- Who reads/writes: only this repo's server routes, with the service role key. RLS is on and there
-- are no policies, so the anon and logged-in browser roles get nothing.

-- 1. One row per email per lead magnet. Signups also get a dash.site_intake row (answers.form =
--    lead magnet slug) so staff see them in Stackddash; intake_id links the two.
create table if not exists dash.lead_magnet_subscribers (
  id                   uuid primary key default gen_random_uuid(),
  intake_id            uuid references dash.site_intake (id) on delete set null,
  email                text not null check (email = lower(email)),
  first_name           text,
  lead_magnet          text not null,
  source               text,
  utm_source           text,
  utm_medium           text,
  utm_campaign         text,
  referrer             text,
  -- HMAC of the signup IP, never the IP itself. Only used for the per-IP signup limit.
  ip_hash              text,
  -- Exact consent wording shown next to the checkbox, and when they ticked it.
  consent_text         text,
  consented_at         timestamptz,
  -- Random, unguessable. Used in every email link: unsubscribe, click tracking and the PDF.
  unsubscribe_token    text not null unique,
  unsubscribed_at      timestamptz,
  -- Last time email 1 went out (first send or a repeat signup), to cap resends.
  welcome_last_sent_at timestamptz,
  created_at           timestamptz not null default now(),
  unique (email, lead_magnet)
);

create index if not exists lead_magnet_subscribers_ip_idx
  on dash.lead_magnet_subscribers (ip_hash, created_at desc);
create index if not exists lead_magnet_subscribers_magnet_idx
  on dash.lead_magnet_subscribers (lead_magnet, created_at desc);

-- 2. One row per email in a sequence. unique (subscriber_id, step) means a step can never be
--    queued twice; the cron claims a row (scheduled -> sending) before it sends.
create table if not exists dash.lead_magnet_email_sends (
  id            uuid primary key default gen_random_uuid(),
  subscriber_id uuid not null references dash.lead_magnet_subscribers (id) on delete cascade,
  step          int not null check (step >= 1),
  -- Which version of the step went out (e.g. step 3 'self-audit' or 'fallback').
  variant       text,
  scheduled_for timestamptz not null,
  status        text not null default 'scheduled'
                  check (status in ('scheduled', 'sending', 'sent', 'failed', 'skipped')),
  attempts      int not null default 0,
  claimed_at    timestamptz,
  sent_at       timestamptz,
  resend_id     text,
  error         text,
  created_at    timestamptz not null default now(),
  unique (subscriber_id, step)
);

create index if not exists lead_magnet_email_sends_due_idx
  on dash.lead_magnet_email_sends (status, scheduled_for);

-- 3. Every tracked link click from a lead magnet email.
create table if not exists dash.lead_magnet_clicks (
  id            uuid primary key default gen_random_uuid(),
  subscriber_id uuid references dash.lead_magnet_subscribers (id) on delete set null,
  lead_magnet   text not null,
  step          int,
  link_key      text not null,
  clicked_at    timestamptz not null default now()
);

create index if not exists lead_magnet_clicks_magnet_idx
  on dash.lead_magnet_clicks (lead_magnet, link_key, step);

-- 4. Lock them down: RLS on, no policies, no browser grants. Server code uses the service role.
alter table dash.lead_magnet_subscribers enable row level security;
alter table dash.lead_magnet_email_sends enable row level security;
alter table dash.lead_magnet_clicks      enable row level security;

revoke all on dash.lead_magnet_subscribers from anon, authenticated;
revoke all on dash.lead_magnet_email_sends from anon, authenticated;
revoke all on dash.lead_magnet_clicks      from anon, authenticated;

grant select, insert, update, delete on dash.lead_magnet_subscribers to service_role;
grant select, insert, update, delete on dash.lead_magnet_email_sends to service_role;
grant select, insert, update, delete on dash.lead_magnet_clicks      to service_role;

-- ═════ 2026-12-14_self_audit_results.sql ═════
-- SELF-AUDIT 1 of 1: new table dash.lead_magnet_results + result_id on dash.lead_magnet_clicks for the 8-Check Self-Audit (expected: "Success. No rows returned")
--
-- Where: the same Supabase project and SQL editor as sql/2026-12-12_lead_magnets.sql (the dash
-- schema). Run the whole file once, after that one. Safe to re-run: add-only. No drops, no
-- renames, no existing rows or columns are changed. (If you ran an earlier version of this file,
-- just run this whole file again: everything already there is skipped.)
--
-- Who reads/writes: only this repo's server routes, with the service role key. RLS is on and there
-- are no policies, so the anon and logged-in browser roles get nothing.
--
-- No change to dash.lead_magnet_email_sends: a step skipped because the person moved to the
-- Self-Audit sequence is status 'skipped' with error = 'replaced by self-audit' (the same column
-- unsubscribes already use for their skip reason).

-- One row per completed quiz, saved with or without an email so completions can be counted.
-- subscriber_id is filled in only if they ask for the report (latest result wins on a repeat).
create table if not exists dash.lead_magnet_results (
  id               uuid primary key default gen_random_uuid(),
  lead_magnet      text not null,
  subscriber_id    uuid references dash.lead_magnet_subscribers (id) on delete set null,
  -- The raw answers, e.g. {"takes_payments": "yes", "q01": "no", "q02": "not_sure", ...}.
  answers          jsonb not null,
  -- Recalculated on the server from answers, never taken from the browser.
  -- e.g. {"security": "red", "database": "green", "payments": "na", ...}
  area_statuses    jsonb not null,
  -- null when every area looks good.
  weakest_area     text,
  red_count        int not null default 0,
  yellow_count     int not null default 0,
  source           text,
  utm_source       text,
  utm_medium       text,
  utm_campaign     text,
  referrer         text,
  -- HMAC of the IP, never the IP itself. Only used for the per-IP limit.
  ip_hash          text,
  -- Hash of the one-time token the page gets back; the report opt-in must show it to link the result.
  claim_token_hash text,
  claimed_at       timestamptz,
  created_at       timestamptz not null default now()
);

create index if not exists lead_magnet_results_ip_idx
  on dash.lead_magnet_results (ip_hash, created_at desc);
create index if not exists lead_magnet_results_magnet_idx
  on dash.lead_magnet_results (lead_magnet, created_at desc);
create index if not exists lead_magnet_results_subscriber_idx
  on dash.lead_magnet_results (subscriber_id, claimed_at desc);

-- Clicks on the results screen's Rescue and Discord buttons are logged with no subscriber and no
-- step, and carry the result they came from, so clicks can be split by red vs no-red results.
-- Email clicks leave it null.
alter table dash.lead_magnet_clicks
  add column if not exists result_id uuid references dash.lead_magnet_results (id) on delete set null;

create index if not exists lead_magnet_clicks_result_idx
  on dash.lead_magnet_clicks (result_id)
  where result_id is not null;

-- Lock it down: RLS on, no policies, no browser grants. Server code uses the service role.
-- (dash.lead_magnet_clicks already has RLS on and only service_role grants, from the 12-12 file.)
alter table dash.lead_magnet_results enable row level security;

revoke all on dash.lead_magnet_results from anon, authenticated;

grant select, insert, update, delete on dash.lead_magnet_results to service_role;

-- ═════ 2026-12-15_free_look.sql ═════
-- FREE LOOK 1 of 1: add built_with to dash.lead_magnet_subscribers for What a Free Look Finds (expected: "Success. No rows returned")
--
-- Where: the same Supabase project and SQL editor as the other lead magnet files (the dash schema).
-- Run it after sql/2026-12-12_lead_magnets.sql and sql/2026-12-14_self_audit_results.sql, and
-- before the free look PR is deployed (free look signups write this column). Safe to re-run:
-- add-only. No drops, no renames, no existing rows or columns are changed.
--
-- Who reads/writes: only this repo's server routes, with the service role key. The table already
-- has RLS on with no policies and only service_role grants (from the 12-12 file); a new column
-- inherits that, so the anon and logged-in browser roles still get nothing.
--
-- No other changes are needed: lead_magnet is plain text (no enum to extend), page clicks use the
-- existing nullable subscriber_id / step on dash.lead_magnet_clicks, and the "spots are open"
-- email is step 5 in dash.lead_magnet_email_sends (unique subscriber_id + step, so never twice).

-- "What did you build it with?" from the free look form: one of Claude Code, Cursor, Lovable,
-- Bolt, Replit, Something else (checked on the server). Null for every other lead magnet. Staff
-- also see it in Stackddash as dash.site_intake answers.built_with.
alter table dash.lead_magnet_subscribers
  add column if not exists built_with text;
