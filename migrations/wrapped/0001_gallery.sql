-- The AI Wrapped gallery. A database of its own (wojciech_wrapped, binding WRAPPED_DB), never the leads database.
-- Create it in the EU, which cannot be changed later, then run this file:
--   npx wrangler d1 create wojciech_wrapped --jurisdiction eu
--   npx wrangler d1 execute wojciech_wrapped --remote --file migrations/wrapped/0001_gallery.sql
-- Then bind it in Pages (Settings > Bindings, production and preview): D1 WRAPPED_DB -> wojciech_wrapped.
-- The rest is the lead form's: RATE_LIMIT (KV), LEAD_CRON_SECRET, LEAD_ACTION_SECRET, RESEND_API_KEY, LEAD_FROM,
-- LEAD_ALERT_TO. Deploy apps/lead-cron again so it also calls /api/wrapped/run, after the binding is in place.
-- Until WRAPPED_DB is bound: send, delete, report and run answer 503, the review page answers 404, and /wrapped/gallery/
-- says "No pictures yet". Nothing else on the site changes. Until the cron is deployed nothing is cleaned up or mailed.
--
-- One row per picture someone chose to send. No name, email, IP or browser is ever stored. Times are UTC ISO-8601.
-- Status: waiting (hidden, deleted after 7 days unreviewed) -> public, or hidden after a report.
-- A rejected entry is deleted, not marked. Every row is deleted on 31 March 2027.

CREATE TABLE IF NOT EXISTS entries (
  id               TEXT PRIMARY KEY,          -- public code, 10 characters, shown under the picture
  status           TEXT NOT NULL DEFAULT 'waiting',
  sent_at          TEXT NOT NULL,             -- for deletion only, never shown
  reviewed_at      TEXT,
  consent_version  TEXT NOT NULL,             -- which words stood next to the Send button
  entry            TEXT NOT NULL,             -- the checked picture data, JSON (src/lib/wrapped/gallery.ts)
  flags            TEXT,                      -- JSON list of topics the reviewer should look at twice
  delete_hash      TEXT NOT NULL UNIQUE,      -- SHA-256 of the delete code; the code itself is never stored
  payload_hash     TEXT NOT NULL,             -- SHA-256 of the entry, to refuse the same picture sent again
  report_locked    INTEGER NOT NULL DEFAULT 0 -- 1 once approved again after a report: reports no longer hide it
);

CREATE INDEX IF NOT EXISTS entries_status ON entries (status, reviewed_at);
CREATE INDEX IF NOT EXISTS entries_payload ON entries (payload_hash, sent_at);

-- open: '0' closes sending and hides the gallery at once, no deploy needed. alerted_at: the last daily email.
CREATE TABLE IF NOT EXISTS settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
