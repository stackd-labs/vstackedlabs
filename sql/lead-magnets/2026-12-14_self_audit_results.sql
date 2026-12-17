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
