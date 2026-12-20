// D1 access for the pack requests (migrations/0005_pack_requests.sql), in the leads database, binding LEADS_DB.
// Codes are never stored: the link carries a code, the table its SHA-256.

import { FOLLOW_UP_DAYS, LINK_DAYS, PACK_NOTICE_VERSION, PACK_RETENTION_MONTHS } from '../../src/lib/packs';

export interface PackRow {
  id: string;
  created_at: string;
  email: string;
  pack: string;
  lang: string;
  notice_version: string;
  code_hash: string;
  expires_at: string;
  mail_sent_at: string | null;
  downloaded_at: string | null;
  last_downloaded_at: string | null;
  downloads: number;
  consent_ref_hash: string | null;
  follow_up_consent: number;
  follow_up_consent_at: string | null;
  follow_up_sent_at: string | null;
}

const b64u = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** 256 random bits, base64url (43 characters): the code in the download link. */
export const newCode = () => b64u(crypto.getRandomValues(new Uint8Array(32)));
/** 128 random bits: the reference the page uses for the optional yes to the follow-up question. */
export const newRef = () => b64u(crypto.getRandomValues(new Uint8Array(16)));
export const isCodeShape = (s: string) => /^[A-Za-z0-9_-]{43}$/.test(s);
export const isRefShape = (s: string) => /^[A-Za-z0-9_-]{22}$/.test(s);
export async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** How long the reference for the follow-up question is good for after the form. */
export const REF_MINUTES = 60;

export async function createRequest(db: D1Database, input: { email: string; pack: string; lang: string; code: string; ref: string; now?: number }): Promise<PackRow> {
  const now = input.now ?? Date.now();
  const row: PackRow = {
    id: crypto.randomUUID(),
    created_at: new Date(now).toISOString(),
    email: input.email,
    pack: input.pack,
    lang: input.lang,
    notice_version: PACK_NOTICE_VERSION,
    code_hash: await sha256(input.code),
    expires_at: new Date(now + LINK_DAYS * 86_400_000).toISOString(),
    mail_sent_at: null,
    downloaded_at: null,
    last_downloaded_at: null,
    downloads: 0,
    consent_ref_hash: await sha256(input.ref),
    follow_up_consent: 0,
    follow_up_consent_at: null,
    follow_up_sent_at: null,
  };
  await db
    .prepare('INSERT INTO pack_requests (id, created_at, email, pack, lang, notice_version, code_hash, expires_at, consent_ref_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(row.id, row.created_at, row.email, row.pack, row.lang, row.notice_version, row.code_hash, row.expires_at, row.consent_ref_hash)
    .run();
  return row;
}

export async function markMailed(db: D1Database, id: string): Promise<void> {
  await db.prepare('UPDATE pack_requests SET mail_sent_at = ? WHERE id = ?').bind(new Date().toISOString(), id).run();
}

/** A request whose mail never went out leaves no row behind: nobody could have the link. */
export async function dropRequest(db: D1Database, id: string): Promise<void> {
  await db.prepare('DELETE FROM pack_requests WHERE id = ? AND mail_sent_at IS NULL').bind(id).run();
}

export async function byCode(db: D1Database, code: string): Promise<PackRow | null> {
  if (!isCodeShape(code)) return null;
  return db.prepare('SELECT * FROM pack_requests WHERE code_hash = ?').bind(await sha256(code)).first<PackRow>();
}

export async function markDownloaded(db: D1Database, id: string, now = Date.now()): Promise<void> {
  const at = new Date(now).toISOString();
  await db
    .prepare('UPDATE pack_requests SET downloaded_at = COALESCE(downloaded_at, ?), last_downloaded_at = ?, downloads = downloads + 1 WHERE id = ?')
    .bind(at, at, id)
    .run();
}

/**
 * The separate yes (or a later no) to one question after 14 days. Only the page that sent the form holds the reference,
 * and only for an hour. Returns false when the reference is unknown or too old.
 */
export async function setConsent(db: D1Database, ref: string, yes: boolean, now = Date.now()): Promise<boolean> {
  if (!isRefShape(ref)) return false;
  const since = new Date(now - REF_MINUTES * 60_000).toISOString();
  const r = await db
    .prepare('UPDATE pack_requests SET follow_up_consent = ?, follow_up_consent_at = ? WHERE consent_ref_hash = ? AND created_at >= ?')
    .bind(yes ? 1 : 0, yes ? new Date(now).toISOString() : null, await sha256(ref), since)
    .run();
  return (r.meta?.changes ?? 0) > 0;
}

/** Deletes every request past the retention period. Returns how many. */
export async function deleteOldPackRequests(db: D1Database, now: number): Promise<number> {
  const limit = new Date(now);
  limit.setUTCMonth(limit.getUTCMonth() - PACK_RETENTION_MONTHS);
  const { results } = await db.prepare('DELETE FROM pack_requests WHERE created_at < ? RETURNING id').bind(limit.toISOString()).all<{ id: string }>();
  return results?.length ?? 0;
}

export async function listRequests(db: D1Database, limit = 1_000): Promise<PackRow[]> {
  const { results } = await db.prepare('SELECT * FROM pack_requests ORDER BY created_at DESC LIMIT ?').bind(limit).all<PackRow>();
  return results ?? [];
}

/**
 * Requests whose one question is due: the person said yes, the mail with the link went out, FOLLOW_UP_DAYS have passed
 * and the question has not been sent. Requests older than FOLLOW_UP_WINDOW_DAYS are left alone, so a cron that was down
 * for weeks never writes to anybody long after the folder.
 */
export const FOLLOW_UP_WINDOW_DAYS = 30;
export async function dueFollowUps(db: D1Database, now: number, limit = 10): Promise<PackRow[]> {
  const until = new Date(now - FOLLOW_UP_DAYS * 86_400_000).toISOString();
  const from = new Date(now - FOLLOW_UP_WINDOW_DAYS * 86_400_000).toISOString();
  const { results } = await db
    .prepare('SELECT * FROM pack_requests WHERE follow_up_consent = 1 AND follow_up_sent_at IS NULL AND mail_sent_at IS NOT NULL AND created_at <= ? AND created_at > ? ORDER BY created_at LIMIT ?')
    .bind(until, from, limit)
    .all<PackRow>();
  return results ?? [];
}

/** Takes the row before the mail goes out, so two runs at once never send it twice. False when another run has it. */
export async function claimFollowUp(db: D1Database, id: string, now: number): Promise<boolean> {
  const r = await db
    .prepare('UPDATE pack_requests SET follow_up_sent_at = ? WHERE id = ? AND follow_up_sent_at IS NULL AND follow_up_consent = 1')
    .bind(new Date(now).toISOString(), id)
    .run();
  return (r.meta?.changes ?? 0) > 0;
}

/** Gives the row back when the mail did not go out, so the next run tries again. */
export async function releaseFollowUp(db: D1Database, id: string): Promise<void> {
  await db.prepare('UPDATE pack_requests SET follow_up_sent_at = NULL WHERE id = ?').bind(id).run();
}
