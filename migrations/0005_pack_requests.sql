-- Folders taken from the site for an email address (/packs/<id>/). D1 (SQLite), the same database as the leads, binding
-- LEADS_DB. One row per request. Times are UTC ISO-8601 strings. See docs/packs.md.
--
-- The link in the mail carries a random code. Only its SHA-256 is stored here, so the table alone opens no download.

CREATE TABLE IF NOT EXISTS pack_requests (
  id                  TEXT PRIMARY KEY,           -- crypto.randomUUID()
  created_at          TEXT NOT NULL,
  email               TEXT NOT NULL,              -- lower case, trimmed
  pack                TEXT NOT NULL,              -- an id from src/lib/packs.ts
  lang                TEXT NOT NULL DEFAULT 'en', -- the language of the page, for the mail and the download page
  notice_version      TEXT NOT NULL,              -- which notice was shown next to the button

  code_hash           TEXT NOT NULL UNIQUE,       -- SHA-256 of the code in the link, hex
  expires_at          TEXT NOT NULL,              -- seven days after created_at
  mail_sent_at        TEXT,                       -- when Resend took the mail

  downloaded_at       TEXT,                       -- the first download
  last_downloaded_at  TEXT,
  downloads           INTEGER NOT NULL DEFAULT 0,

  -- the separate, optional yes to one question after 14 days, given after the form was sent
  consent_ref_hash    TEXT UNIQUE,                -- SHA-256 of the reference the page gets back, valid for an hour
  follow_up_consent   INTEGER NOT NULL DEFAULT 0,
  follow_up_consent_at TEXT,
  follow_up_sent_at   TEXT
);

CREATE INDEX IF NOT EXISTS idx_pack_requests_created ON pack_requests (created_at);
CREATE INDEX IF NOT EXISTS idx_pack_requests_email ON pack_requests (email, pack, created_at);
