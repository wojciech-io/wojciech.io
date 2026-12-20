// GET /api/pack-log: Wojciech's list of who asked for which folder, when, and whether and when they downloaded it.
//
// Behind HTTP Basic auth: any user name, the password is the secret PACKS_ADMIN_PASSWORD. The browser asks for it once,
// so it never sits in an address, a history or a log. Without the secret the address answers 404, the same as a page
// that does not exist. Wrong passwords are limited to 10 in 10 minutes per IP.

import { PRIVATE_PAGE_HEADERS, json, secretMatches } from '../_utils/lead-core';
import { listRequests } from '../_utils/pack-db';
import { renderLog } from '../_utils/pack-page';
import { clientIp, rateLimit } from '../_utils/ratelimit';

interface Env { LEADS_DB?: D1Database; PACKS_ADMIN_PASSWORD?: string; RATE_LIMIT?: KVNamespace }

/** The password of a Basic auth header, or null. */
export function basicPassword(request: Request): string | null {
  const h = request.headers.get('authorization') || '';
  if (!/^basic /i.test(h)) return null;
  try { const plain = atob(h.slice(6).trim()); const at = plain.indexOf(':'); return at < 0 ? null : plain.slice(at + 1); } catch { return null; }
}

const fails = new Map<string, { n: number; until: number }>();
export const resetPackLogLimits = () => fails.clear();

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.PACKS_ADMIN_PASSWORD) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  const ip = clientIp(request); const now = Date.now();
  const f = fails.get(ip); if (f && f.until > now && f.n >= 10) return json({ error: 'rate-limited' }, 429, { 'retry-after': '600' });
  if (!secretMatches(env.PACKS_ADMIN_PASSWORD, basicPassword(request))) {
    if (basicPassword(request) !== null) {
      const rl = await rateLimit(env.RATE_LIMIT, `pack-log:${ip}`, 10, 600); if (!rl.ok) return rl.response!;
      const e = f && f.until > now ? f : { n: 0, until: now + 600_000 }; e.n++; fails.set(ip, e);
    }
    return new Response('Sign in to see the list.', { status: 401, headers: { 'www-authenticate': 'Basic realm="wojciech.io folders", charset="UTF-8"', 'cache-control': 'no-store' } });
  }
  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);
  return new Response(renderLog(await listRequests(env.LEADS_DB)), { status: 200, headers: PRIVATE_PAGE_HEADERS });
}
