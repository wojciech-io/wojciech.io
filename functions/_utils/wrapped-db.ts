// D1 access for the AI Wrapped gallery (migrations/wrapped/0001_gallery.sql), binding WRAPPED_DB.
// Nothing here ever logs or returns a delete code, and no row holds a name, email or IP.

import { GALLERY, type Entry } from '../../src/lib/wrapped/gallery';
import { b64uEncode } from './crypto';

export type Status = 'waiting' | 'public' | 'hidden';

export interface EntryRow {
  id: string;
  status: Status;
  sent_at: string;
  reviewed_at: string | null;
  consent_version: string;
  entry: string;
  flags: string | null;
  delete_hash: string;
  payload_hash: string;
  report_locked: number;
}

export async function sha256(text: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** 256 random bits, base64url (43 characters). Shown once to the sender; only its hash is kept. */
export const newDeleteCode = () => b64uEncode(crypto.getRandomValues(new Uint8Array(32)));

/** The same picture always hashes the same, whatever order its keys came in. */
export const payloadHash = (e: Entry) => sha256(JSON.stringify([e.variant, e.format, e.dark, e.tools, e.themes, e.threadDays ?? null]));

const daysAgo = (now: number, days: number) => new Date(now - days * 86_400_000).toISOString();

export async function isOpen(db: D1Database): Promise<boolean> {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'open'").first<{ value: string }>();
  return row?.value !== '0';
}

export async function setSetting(db: D1Database, key: string, value: string): Promise<void> {
  await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value).run();
}

export async function getSetting(db: D1Database, key: string): Promise<string | null> {
  return (await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first<{ value: string }>())?.value ?? null;
}

export async function countByStatus(db: D1Database, status: Status): Promise<number> {
  return (await db.prepare('SELECT COUNT(*) AS n FROM entries WHERE status = ?').bind(status).first<{ n: number }>())?.n ?? 0;
}

export async function seenRecently(db: D1Database, hash: string, now = Date.now()): Promise<boolean> {
  return !!(await db.prepare('SELECT id FROM entries WHERE payload_hash = ? AND sent_at > ? LIMIT 1').bind(hash, daysAgo(now, 1)).first());
}

export async function insertEntry(db: D1Database, row: { id: string; sentAt: string; entry: Entry; flags: string[]; deleteHash: string; payloadHash: string }): Promise<void> {
  await db
    .prepare('INSERT INTO entries (id, status, sent_at, consent_version, entry, flags, delete_hash, payload_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(row.id, 'waiting', row.sentAt, GALLERY.consentVersion, JSON.stringify(row.entry), row.flags.length ? JSON.stringify(row.flags) : null, row.deleteHash, row.payloadHash)
    .run();
}

/** Deletes the entry the code belongs to. True when there was one. */
export async function deleteByCode(db: D1Database, code: string): Promise<boolean> {
  const hash = await sha256(code);
  const row = await db.prepare('SELECT id FROM entries WHERE delete_hash = ?').bind(hash).first<{ id: string }>();
  if (!row) return false;
  await db.prepare('DELETE FROM entries WHERE id = ?').bind(row.id).run();
  return true;
}

/** A report hides a public picture until it is reviewed again, unless it was already approved again after one. */
export async function report(db: D1Database, id: string): Promise<boolean> {
  const row = await db.prepare("SELECT id FROM entries WHERE id = ? AND status = 'public' AND report_locked = 0").bind(id).first<{ id: string }>();
  if (!row) return false;
  await db.prepare("UPDATE entries SET status = 'hidden' WHERE id = ?").bind(id).run();
  return true;
}

export async function approve(db: D1Database, id: string, now = new Date().toISOString()): Promise<boolean> {
  const row = await db.prepare("SELECT status FROM entries WHERE id = ? AND status IN ('waiting', 'hidden')").bind(id).first<{ status: Status }>();
  if (!row) return false;
  await db
    .prepare("UPDATE entries SET status = 'public', reviewed_at = ?, report_locked = ? WHERE id = ?")
    .bind(now, row.status === 'hidden' ? 1 : 0, id)
    .run();
  return true;
}

/** Rejecting deletes: nothing of a refused picture is kept. */
export async function reject(db: D1Database, id: string): Promise<boolean> {
  const row = await db.prepare("SELECT id FROM entries WHERE id = ? AND status IN ('waiting', 'hidden')").bind(id).first<{ id: string }>();
  if (!row) return false;
  await db.prepare('DELETE FROM entries WHERE id = ?').bind(id).run();
  return true;
}

export async function listForReview(db: D1Database): Promise<EntryRow[]> {
  return (await db.prepare("SELECT * FROM entries WHERE status IN ('waiting', 'hidden') ORDER BY sent_at LIMIT 200").all<EntryRow>()).results;
}

export interface PublicEntry { id: string; entry: Entry }
export interface PublicStats { count: number; first: string | null; last: string | null }

export async function listPublic(db: D1Database, limit: number = GALLERY.pageSize): Promise<PublicEntry[]> {
  const rows = (await db.prepare("SELECT id, entry FROM entries WHERE status = 'public' ORDER BY reviewed_at DESC LIMIT ?").bind(limit).all<{ id: string; entry: string }>()).results;
  const out: PublicEntry[] = [];
  for (const r of rows) {
    try { out.push({ id: r.id, entry: JSON.parse(r.entry) as Entry }); } catch { /* a row that does not parse is left out */ }
  }
  return out;
}

export async function publicStats(db: D1Database): Promise<PublicStats> {
  const row = await db.prepare("SELECT COUNT(*) AS count, MIN(sent_at) AS first, MAX(sent_at) AS last FROM entries WHERE status = 'public'").first<PublicStats>();
  return { count: row?.count ?? 0, first: row?.first ?? null, last: row?.last ?? null };
}

/**
 * The clean-up: waiting entries nobody reviewed in 7 days go, and on the gallery's last day everything goes.
 * Returns how many rows were deleted, counted before the delete so the fake and the real D1 agree.
 */
export async function cleanUp(db: D1Database, now = Date.now()): Promise<{ deleted: number; ended: boolean }> {
  const ended = now >= Date.parse(GALLERY.endsAt);
  if (ended) {
    const n = (await db.prepare('SELECT COUNT(*) AS n FROM entries').first<{ n: number }>())?.n ?? 0;
    await db.prepare('DELETE FROM entries').run();
    return { deleted: n, ended };
  }
  const cutoff = daysAgo(now, GALLERY.waitingDays);
  const n = (await db.prepare("SELECT COUNT(*) AS n FROM entries WHERE status = 'waiting' AND sent_at < ?").bind(cutoff).first<{ n: number }>())?.n ?? 0;
  if (n) await db.prepare("DELETE FROM entries WHERE status = 'waiting' AND sent_at < ?").bind(cutoff).run();
  return { deleted: n, ended };
}
