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
