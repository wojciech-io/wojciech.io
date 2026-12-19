// POST /api/compare: sends a comparison of two or three models to one address.
//
// Request:  JSON { email, models: ["gpt-6-3-astra", "claude-opus-5-5"], website (honeypot) }
// Response: 200 { ok: true }, 400 { error: 'email' | 'models' | 'bad_request' }, 403, 413, 415, 429, 502, 503
//
// The mail is built here from the data of the site. The visitor picks the models and the address and nothing else,
// so nobody can send their own words from this domain. The address is used once and never stored: the limit per
// address keeps only its hash, for a day.
//
// Needs RESEND_API_KEY. The sender is LEAD_FROM, or hello@wojciech.io. See docs/lead-pipeline.md.

import { chosen, sheet } from '../../src/lib/versus';
import { compareMail } from '../_utils/compare-mail';
import { json } from '../_utils/lead-core';
import { sendMail, type MailEnv } from '../_utils/lead-mail';
import { clientIp, rateLimit } from '../_utils/ratelimit';
import { isSameOrigin } from './ask';

interface Context { request: Request; env: MailEnv & { RATE_LIMIT?: KVNamespace } }

const FROM = 'Wojciech Luszczynski <hello@wojciech.io>';
const DAY = 86_400;
export const COMPARE_LIMITS = {
  bodyBytes: 2_000,
  burst: { limit: 4, windowSec: 600 },
  daily: { limit: 12, windowSec: DAY },
  /** To one address, whoever asks. */
  address: { limit: 4, windowSec: DAY },
  /** From the whole site, so nobody can use up the mail quota. */
  site: { limit: 300, windowSec: DAY },
} as const;

// Without the KV binding the shared limiter lets everything through. This endpoint sends mail, so it then counts by itself.
const memory = new Map<string, { count: number; until: number }>();
export const resetCompareLimits = () => memory.clear();
async function over(env: Context['env'], name: string, { limit, windowSec }: { limit: number; windowSec: number }): Promise<Response | null> {
  if (env.RATE_LIMIT) { const r = await rateLimit(env.RATE_LIMIT, `compare:${name}`, limit, windowSec); return r.ok ? null : r.response!; }
  const now = Date.now(); if (memory.size > 10_000) memory.clear();
  const e = memory.get(name); if (!e || e.until <= now) { memory.set(name, { count: 1, until: now + windowSec * 1000 }); return null; }
  return e.count++ < limit ? null : json({ ok: false, error: 'rate-limited', retry_after_s: windowSec }, 429, { 'retry-after': String(windowSec) });
}
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return json({ error: 'unsupported_media_type' }, 415);
  if (Number(request.headers.get('content-length') || '0') > COMPARE_LIMITS.bodyBytes) return json({ error: 'too_large' }, 413);

  const ip = clientIp(request);
  const busy = (await over(env, `burst:${ip}`, COMPARE_LIMITS.burst)) ?? (await over(env, `daily:${ip}`, COMPARE_LIMITS.daily));
  if (busy) return busy;

  let body: { email?: unknown; models?: unknown; website?: unknown };
  try {
    const text = await request.text(); if (new TextEncoder().encode(text).length > COMPARE_LIMITS.bodyBytes) return json({ error: 'too_large' }, 413);
    body = JSON.parse(text); if (!body || typeof body !== 'object') throw new Error('not an object');
  } catch { return json({ error: 'bad_request' }, 400); }

  if (body.website) return json({ ok: true }); // honeypot: look like success, send nothing
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  if (email.length > 254 || !/^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(email)) return json({ error: 'email' }, 400);
  const models = Array.isArray(body.models) ? chosen(body.models) : [];
  if (!models.length) return json({ error: 'models' }, 400);
  if (!env.RESEND_API_KEY) return json({ error: 'not_configured' }, 503);

  const full = (await over(env, `to:${await hash(email.toLowerCase())}`, COMPARE_LIMITS.address)) ?? (await over(env, 'site', COMPARE_LIMITS.site));
  if (full) return full;
  const sent = await sendMail({ ...env, LEAD_FROM: env.LEAD_FROM?.trim() || FROM }, compareMail(sheet(models), email));
  return sent.ok ? json({ ok: true }) : json({ error: sent.reason }, sent.reason === 'failed' ? 502 : 503);
}

export function onRequestGet(): Response {
  return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
}

export function onRequestOptions(): Response {
  return new Response(null, { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } });
}
