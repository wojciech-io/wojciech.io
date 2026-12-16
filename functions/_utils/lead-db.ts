// D1 access for the leads table (migrations/0004_leads.sql), binding LEADS_DB.

import { CONSENT_VERSION, LEAD_RETENTION_MONTHS, companyDomain, detectLang, isFreeEmail, nowIso, type LeadInput } from './lead-core';

export type LeadStatus = 'received' | 'booked' | 'draft_ready' | 'sent' | 'call_done' | 'brief_failed';
export const STATUSES: LeadStatus[] = ['received', 'booked', 'draft_ready', 'sent', 'call_done', 'brief_failed'];

export interface LeadRow {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  company: string;
  company_domain: string | null;
  free_email: number;
  team_size: string;
  problem: string | null;
  role: string | null;
  path: string | null;
  question: string | null;
  newsletter: number;
  consent_version: string;
  lang: 'en' | 'pl';
  status: LeadStatus;
  meeting_at: string | null;
  meeting_tz: string | null;
  meeting_url: string | null;
  cal_booking_uid: string | null;
  confirm_sent_at: string | null;
  draft_sent_at: string | null;
  brief_token: string | null;
  brief_json: string | null;
  brief_flags: string | null;
  brief_at: string | null;
  brief_expires_at: string | null;
  brief_attempts: number;
  brief_error: string | null;
}

/** How long a second step 1 from the same email updates the first lead instead of adding one. */
const DEDUPE_HOURS = 24;

/**
 * Stores step 1. Someone who goes back and sends the form again within a day
 * updates their open lead (status received or booked) instead of creating a
 * second one, so Wojciech gets one alert per person.
 *
 * `newsletterAsked` is true when this send ticked the newsletter and the open
 * lead had not, so sending the form twice asks for one confirmation email.
 */
export async function saveLead(db: D1Database, input: LeadInput): Promise<{ id: string; created: boolean; newsletterAsked: boolean }> {
  const now = nowIso();
  const since = new Date(Date.now() - DEDUPE_HOURS * 3_600_000).toISOString();
  const domain = companyDomain(input.email, input.company);
  const values = [
    input.name, input.company, domain, isFreeEmail(input.email) ? 1 : 0, input.teamSize,
    input.problem, input.role, input.path, input.question, input.newsletter ? 1 : 0, CONSENT_VERSION, detectLang(input.question),
  ];

  const open = await db
    .prepare("SELECT id, newsletter FROM leads WHERE email = ? AND created_at >= ? AND status IN ('received', 'booked') ORDER BY created_at DESC LIMIT 1")
    .bind(input.email, since)
    .first<{ id: string; newsletter: number }>();

  if (open) {
    await db
      .prepare(`UPDATE leads SET name = ?, company = ?, company_domain = ?, free_email = ?, team_size = ?, problem = ?, role = ?, path = ?,
        question = ?, newsletter = ?, consent_version = ?, lang = ?, updated_at = ? WHERE id = ?`)
      .bind(...values, now, open.id)
      .run();
    return { id: open.id, created: false, newsletterAsked: input.newsletter && !open.newsletter };
  }

  const id = crypto.randomUUID();
  await db
    .prepare(`INSERT INTO leads (id, created_at, updated_at, email, name, company, company_domain, free_email, team_size, problem, role, path,
      question, newsletter, consent_version, lang, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received')`)
    .bind(id, now, now, input.email, ...values)
    .run();
  return { id, created: true, newsletterAsked: input.newsletter };
}

export function getLead(db: D1Database, id: string): Promise<LeadRow | null> {
  return db.prepare('SELECT * FROM leads WHERE id = ?').bind(id).first<LeadRow>();
}

export function getLeadByBriefToken(db: D1Database, token: string): Promise<LeadRow | null> {
  return db.prepare('SELECT * FROM leads WHERE brief_token = ?').bind(token).first<LeadRow>();
}

/** Deletes every lead past the retention period, with its brief, whatever its status. Returns how many. */
export async function deleteOldLeads(db: D1Database, now: number): Promise<number> {
  const limit = new Date(now);
  limit.setUTCMonth(limit.getUTCMonth() - LEAD_RETENTION_MONTHS);
  const { results } = await db.prepare('DELETE FROM leads WHERE created_at < ? RETURNING id').bind(limit.toISOString()).all<{ id: string }>();
  return results?.length ?? 0;
}

export async function update(db: D1Database, id: string, fields: Partial<LeadRow>): Promise<void> {
  const keys = Object.keys(fields).filter((k) => /^[a-z_]+$/.test(k));
  if (!keys.length) return;
  const sets = keys.map((k) => `${k} = ?`).join(', ');
  await db
    .prepare(`UPDATE leads SET ${sets}, updated_at = ? WHERE id = ?`)
    .bind(...keys.map((k) => (fields as Record<string, unknown>)[k] ?? null), nowIso(), id)
    .run();
}
