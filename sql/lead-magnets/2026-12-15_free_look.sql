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
