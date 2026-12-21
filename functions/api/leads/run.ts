// POST /api/leads/run: the lead queue, called every few minutes by the
// lead-cron Worker (apps/lead-cron) with Authorization: Bearer <LEAD_CRON_SECRET>.
// Pages Functions have no cron of their own, the same reason growthhub-cron exists.
//
// Each run:
// 0. Deletes leads older than LEAD_RETENTION_MONTHS, with their briefs, and pack
//    requests older than PACK_RETENTION_MONTHS (src/lib/packs.ts). Then sends the
//    one question to people who took a folder FOLLOW_UP_DAYS ago and said yes to it.
// 1. Mail 1 for leads ten minutes old that never booked (no meeting to name).
// 2. Up to MAX_PER_RUN briefs for leads at least ten minutes old, so a
//    booking from step 2 is already in. Success: status draft_ready and a
//    "Draft ready" alert to Wojciech. Failure: status brief_failed and a
//    "Brief failed" alert. Network errors get up to three tries.
// Nothing is ever sent to the lead here except mail 1, and to a folder taker only the one question.

import {
  BRIEF_DELAY_MIN, BRIEF_TTL_DAYS, bearer, draftUrl, json, newBriefToken, nowIso, secretMatches,
} from '../../_utils/lead-core';
import { deleteOldLeads, update, type LeadRow } from '../../_utils/lead-db';
import { claimFollowUp, deleteOldPackRequests, dueFollowUps, releaseFollowUp } from '../../_utils/pack-db';
import { packFollowUpMail } from '../../_utils/pack-mail';
import { packById } from '../../../src/lib/packs';
import { isLang } from '../../../src/lib/packs-i18n';
import { anthropicClient, fetchWebsite, writeBrief, type Website } from '../../_utils/lead-brief';
import { briefFailedMail, briefUrl, confirmationMail, draftMail, draftReadyMail, sendMail, type MailEnv } from '../../_utils/lead-mail';

export interface RunEnv extends MailEnv {
  LEADS_DB?: D1Database;
  LEAD_CRON_SECRET?: string;
  LEAD_ACTION_SECRET?: string;
  ANTHROPIC_API_KEY?: string;
}

export const MAX_PER_RUN = 2;
export const MAX_BRIEFS_PER_DAY = 40;
const MAX_ATTEMPTS = 3;

export interface RunDeps {
  client?: Parameters<typeof writeBrief>[0];
  website?: (domain: string) => Promise<Website | null>;
  now?: () => number;
}

export interface RunReport {
  deleted: number;
  /** Pack requests deleted after their retention, or -1 when the table is not there yet (migration 0005 not run). */
  packsDeleted: number;
  /** Follow-up questions sent to folder takers who said yes, or -1 when the table is not there yet. */
  packQuestions: number;
  confirmations: number;
  briefs: number;
  failed: number;
  deferred: number;
  capped: boolean;
}

async function sendConfirmations(env: RunEnv, db: D1Database, cutoff: string): Promise<number> {
  const { results } = await db
    .prepare("SELECT * FROM leads WHERE confirm_sent_at IS NULL AND created_at <= ? AND status IN ('received', 'booked', 'draft_ready') ORDER BY created_at LIMIT 10")
    .bind(cutoff)
    .all<LeadRow>();
  let sent = 0;
  for (const lead of results || []) {
    const r = await sendMail(env, { ...confirmationMail(lead), replyTo: env.LEAD_REPLY_TO });
    if (r.ok) {
      await update(db, lead.id, { confirm_sent_at: nowIso() });
      sent++;
    } else if (r.reason === 'not_configured') {
      break;
    }
  }
  return sent;
}

/** The one question, FOLLOW_UP_DAYS after a folder, to people who said yes. Each row is taken before its mail goes out. */
export async function sendPackFollowUps(env: RunEnv, db: D1Database, now: number): Promise<number> {
  let sent = 0;
  for (const row of await dueFollowUps(db, now)) {
    const pack = packById(row.pack);
    if (!pack || !(await claimFollowUp(db, row.id, now))) continue;
    const r = await sendMail(env, { ...packFollowUpMail(pack, isLang(row.lang) ? row.lang : 'en', row.email), replyTo: env.LEAD_REPLY_TO });
    if (r.ok) { sent++; continue; }
    await releaseFollowUp(db, row.id);
    if (r.reason === 'not_configured') break;
  }
  return sent;
}

async function fail(env: RunEnv, db: D1Database, lead: LeadRow, reason: string): Promise<void> {
  await update(db, lead.id, { status: 'brief_failed', brief_error: reason.slice(0, 300) });
  if (env.LEAD_ALERT_TO) {
    const page = env.LEAD_ACTION_SECRET ? await draftUrl(env.LEAD_ACTION_SECRET, lead.id) : undefined;
    await sendMail(env, briefFailedMail(lead, env.LEAD_ALERT_TO, reason, page));
  }
}

export async function runQueue(env: RunEnv, deps: RunDeps = {}): Promise<RunReport> {
  const db = env.LEADS_DB!;
  const now = deps.now ? deps.now() : Date.now();
  const cutoff = new Date(now - BRIEF_DELAY_MIN * 60_000).toISOString();
  const report: RunReport = { deleted: 0, packsDeleted: 0, packQuestions: 0, confirmations: 0, briefs: 0, failed: 0, deferred: 0, capped: false };

  report.deleted = await deleteOldLeads(db, now);
  // A missing pack table must never stop the leads: it only means the pack migration has not been run.
  try { report.packsDeleted = await deleteOldPackRequests(db, now); } catch { report.packsDeleted = -1; }
  try { report.packQuestions = await sendPackFollowUps(env, db, now); } catch { report.packQuestions = -1; }
  report.confirmations = await sendConfirmations(env, db, cutoff);

  const dayAgo = new Date(now - 86_400_000).toISOString();
  const today = await db.prepare('SELECT COUNT(*) AS n FROM leads WHERE brief_at >= ?').bind(dayAgo).first<{ n: number }>();
  const room = Math.min(MAX_PER_RUN, MAX_BRIEFS_PER_DAY - (today?.n ?? 0));
  if (room <= 0) {
    report.capped = true;
    return report;
  }

  const { results } = await db
    .prepare("SELECT * FROM leads WHERE brief_token IS NULL AND status IN ('received', 'booked') AND created_at <= ? AND brief_attempts < ? ORDER BY created_at LIMIT ?")
    .bind(cutoff, MAX_ATTEMPTS, room)
    .all<LeadRow>();
  if (!results?.length) return report;

  const key = env.ANTHROPIC_API_KEY?.trim();
  const client = deps.client ?? (key ? anthropicClient(key) : null);
  const website = deps.website ?? ((d: string) => fetchWebsite(d));

  for (const lead of results) {
    const attempts = lead.brief_attempts + 1;
    await update(db, lead.id, { brief_attempts: attempts });
    if (!client) {
      await fail(env, db, lead, 'no model key configured');
      report.failed++;
      continue;
    }

    const site = lead.company_domain ? await website(lead.company_domain) : null;
    const result = await writeBrief(client, lead, site);

    if (!result.ok) {
      if (result.retry && attempts < MAX_ATTEMPTS) {
        report.deferred++;
        continue;
      }
      await fail(env, db, lead, result.reason);
      report.failed++;
      continue;
    }

    const flags = [...result.flags];
    if (lead.company_domain && !site) flags.push(`The website ${lead.company_domain} did not answer, so the brief uses the note only.`);
    if (lead.free_email && !lead.company_domain) flags.push('Free mail domain and no company website: the brief uses the note only.');

    const token = newBriefToken();
    const at = new Date(now).toISOString();
    await update(db, lead.id, {
      status: 'draft_ready',
      brief_token: token,
      brief_json: JSON.stringify(result.brief),
      brief_flags: JSON.stringify(flags),
      brief_at: at,
      brief_expires_at: new Date(now + BRIEF_TTL_DAYS * 86_400_000).toISOString(),
      brief_error: null,
    });
    report.briefs++;

    if (env.LEAD_ALERT_TO && env.LEAD_ACTION_SECRET) {
      const draft = draftMail({ ...lead, brief_token: token }, briefUrl(token));
      await sendMail(env, draftReadyMail(lead, env.LEAD_ALERT_TO, draft, await draftUrl(env.LEAD_ACTION_SECRET, lead.id), flags));
    }
  }
  return report;
}

export async function onRequestPost({ request, env }: { request: Request; env: RunEnv }): Promise<Response> {
  if (!secretMatches(env.LEAD_CRON_SECRET, bearer(request))) return json({ error: 'unauthorized' }, 401);
  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);
  const report = await runQueue(env);
  return json({ ok: true, ...report });
}

export function onRequestGet(): Response {
  return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
}
