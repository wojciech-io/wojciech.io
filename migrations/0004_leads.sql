-- Leads from the two-step "Book a call" form. D1 (SQLite), binding LEADS_DB.
-- One row per person who sent step 1. Times are UTC ISO-8601 strings.
--
-- Status: received -> booked (optional) -> draft_ready -> sent -> call_done,
-- or brief_failed when the one-pager could not be prepared.

CREATE TABLE IF NOT EXISTS leads (
  id                 TEXT PRIMARY KEY,           -- crypto.randomUUID(), also sent to Cal.com as metadata
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL,

  -- step 1 of the form
  name               TEXT NOT NULL,
  email              TEXT NOT NULL,
  company            TEXT NOT NULL,
  company_domain     TEXT,                       -- from the work email, or the Company field when it is a domain
  free_email         INTEGER NOT NULL DEFAULT 0, -- 1 for gmail.com and the like: a flag, never a block
  team_size          TEXT NOT NULL,              -- 1 to 20 | 20 to 100 | 100 to 500 | 500+
  problem            TEXT,                       -- leads-go-cold | ad-budget-leaks | ... (slug)
  role               TEXT,                       -- founder | sales | marketing | revops
  path               TEXT,                       -- audit | build | fractional
  question           TEXT,                       -- the prompt question, verbatim
  newsletter         INTEGER NOT NULL DEFAULT 0, -- ticked "Send me AI Espresso"
  consent_version    TEXT NOT NULL,              -- which notice text was shown next to the button
  lang               TEXT NOT NULL DEFAULT 'en', -- en | pl, from the question

  status             TEXT NOT NULL DEFAULT 'received',

  -- Cal.com
  meeting_at         TEXT,
  meeting_tz         TEXT,
  meeting_url        TEXT,
  cal_booking_uid    TEXT,

  -- emails
  confirm_sent_at    TEXT,                       -- mail 1, the only automatic mail to the lead
  draft_sent_at      TEXT,                       -- mail 3, sent by Wojciech

  -- one-pager
  brief_token        TEXT UNIQUE,                -- 256-bit random, base64url; the /brief/<token> address
  brief_json         TEXT,
  brief_flags        TEXT,                       -- JSON array of soft warnings for Wojciech
  brief_at           TEXT,
  brief_expires_at   TEXT,
  brief_attempts     INTEGER NOT NULL DEFAULT 0,
  brief_error        TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads (email, created_at);
CREATE INDEX IF NOT EXISTS idx_leads_queue ON leads (status, brief_token, created_at);
