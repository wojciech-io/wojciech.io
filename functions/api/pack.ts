// POST /api/pack: sends the link to one folder (src/lib/packs.ts) to one address.
//
// Request:  JSON { email, pack: "gtm-agent", lang: "en" | "pl" | ..., website (honeypot) }
// Response: 200 { ok: true, ref }, 400 { error: 'email' | 'pack' | 'bad_request' }, 403, 413, 415, 429,
//           502 { error: 'failed' }, 503 { error: 'not_configured' | 'not_ready' }
//
// The request is stored in D1 (LEADS_DB, table pack_requests) with a random code whose hash opens the download page
// for seven days. The mail is built here, so the visitor picks the pack and the address and nothing else. `ref` lets
// the same page record the separate, optional yes to one question after 14 days (/api/pack-consent).
// The address goes into D1 and the To line of one mail only: never into a link, a log line or analytics.
//
// Needs LEADS_DB (D1), PACKS (R2, private, holds `key` of every pack) and RESEND_API_KEY; the sender is LEAD_FROM or
// hello@wojciech.io. Without one of them the answer is 503 `not_configured` and nothing is stored. See docs/packs.md.

import { packById } from '../../src/lib/packs';
import { isLang } from '../../src/lib/packs-i18n';
import { json } from '../_utils/lead-core';
import { sendMail, type MailEnv } from '../_utils/lead-mail';
import { createRequest, dropRequest, markMailed, newCode, newRef } from '../_utils/pack-db';
import { packMail } from '../_utils/pack-mail';
import { clientIp, rateLimit } from '../_utils/ratelimit';
import { isSameOrigin } from './ask';

export interface PackEnv extends MailEnv { LEADS_DB?: D1Database; PACKS?: R2Bucket; RATE_LIMIT?: KVNamespace }
interface Context { request: Request; env: PackEnv }

const FROM = 'Wojciech Luszczynski <hello@wojciech.io>';
const DAY = 86_400;
export const PACK_LIMITS = {
  bodyBytes: 2_000,
  burst: { limit: 4, windowSec: 600 },
  daily: { limit: 12, windowSec: DAY },
  /** Mails to one address in a day, whoever asks. Counted in D1. */
  address: 3,
  /** Mails from the whole site in a day, so nobody can use up the mail quota. Counted in D1. */
  site: 300,
} as const;

// Without the KV binding the shared limiter lets everything through. This endpoint sends mail, so it then counts by itself.
const memory = new Map<string, { count: number; until: number }>();
export const resetPackLimits = () => memory.clear();
async function over(env: PackEnv, name: string, { limit, windowSec }: { limit: number; windowSec: number }): Promise<Response | null> {
  if (env.RATE_LIMIT) { const r = await rateLimit(env.RATE_LIMIT, `pack:${name}`, limit, windowSec); return r.ok ? null : r.response!; }
  const now = Date.now(); if (memory.size > 10_000) memory.clear();
  const e = memory.get(name); if (!e || e.until <= now) { memory.set(name, { count: 1, until: now + windowSec * 1000 }); return null; }
  return e.count++ < limit ? null : busy(windowSec);
}
const busy = (sec: number) => json({ ok: false, error: 'rate-limited', retry_after_s: sec }, 429, { 'retry-after': String(sec) });

export const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return json({ error: 'unsupported_media_type' }, 415);
  if (Number(request.headers.get('content-length') || '0') > PACK_LIMITS.bodyBytes) return json({ error: 'too_large' }, 413);

  const ip = clientIp(request);
  const limited = (await over(env, `burst:${ip}`, PACK_LIMITS.burst)) ?? (await over(env, `daily:${ip}`, PACK_LIMITS.daily));
  if (limited) return limited;

  let body: { email?: unknown; pack?: unknown; lang?: unknown; website?: unknown };
  try {
    const text = await request.text(); if (new TextEncoder().encode(text).length > PACK_LIMITS.bodyBytes) return json({ error: 'too_large' }, 413);
    body = JSON.parse(text); if (!body || typeof body !== 'object') throw new Error('not an object');
  } catch { return json({ error: 'bad_request' }, 400); }

  if (body.website) return json({ ok: true, ref: newRef() }); // honeypot: look like success, store and send nothing
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL.test(email)) return json({ error: 'email' }, 400);
  const pack = packById(body.pack);
  if (!pack) return json({ error: 'pack' }, 400);
  const lang = isLang(body.lang) ? body.lang : 'en';

  const missing = [!env.LEADS_DB && 'LEADS_DB', !env.PACKS && 'PACKS', !env.RESEND_API_KEY && 'RESEND_API_KEY'].filter(Boolean);
  if (missing.length) { console.error('pack: not configured, missing', missing.join(', ')); return json({ error: 'not_configured' }, 503); }
  const db = env.LEADS_DB!;
  if (!(await env.PACKS!.head(pack.key))) { console.error('pack: no file in the bucket for', pack.id); return json({ error: 'not_ready' }, 503); }

  const since = new Date(Date.now() - DAY * 1000).toISOString();
  const counts = await db
    .prepare('SELECT COUNT(*) AS site, SUM(CASE WHEN email = ? THEN 1 ELSE 0 END) AS mine FROM pack_requests WHERE created_at >= ?')
    .bind(email, since)
    .first<{ site: number; mine: number | null }>();
  if ((counts?.mine ?? 0) >= PACK_LIMITS.address || (counts?.site ?? 0) >= PACK_LIMITS.site) return busy(DAY);

  const code = newCode(); const ref = newRef();
  const row = await createRequest(db, { email, pack: pack.id, lang, code, ref });
  const sent = await sendMail({ ...env, LEAD_FROM: env.LEAD_FROM?.trim() || FROM }, { ...packMail(pack, lang, email, code, row.expires_at), replyTo: env.LEAD_REPLY_TO?.trim() || undefined });
  if (!sent.ok) { await dropRequest(db, row.id); return json({ error: sent.reason }, sent.reason === 'failed' ? 502 : 503); }
  await markMailed(db, row.id);
  return json({ ok: true, ref });
}

export function onRequestGet(): Response {
  return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
}
