// POST /api/pack-consent: the separate, optional yes to one question after 14 days, asked on the page after the folder
// was requested. Never part of the request itself, never ticked in advance.
//
// Request:  JSON { ref, yes: true | false }   (ref comes back from POST /api/pack and works for an hour)
// Response: 200 { ok: true }, 400 { error: 'bad_request' }, 403, 404 { error: 'unknown' }, 415, 429, 503

import { json } from '../_utils/lead-core';
import { setConsent } from '../_utils/pack-db';
import { clientIp, rateLimit } from '../_utils/ratelimit';
import { isSameOrigin } from './ask';

interface Context { request: Request; env: { LEADS_DB?: D1Database; RATE_LIMIT?: KVNamespace } }

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return json({ error: 'unsupported_media_type' }, 415);
  const rl = await rateLimit(env.RATE_LIMIT, `pack-consent:${clientIp(request)}`, 20, 600);
  if (!rl.ok) return rl.response!;
  let body: { ref?: unknown; yes?: unknown };
  try { const text = await request.text(); if (text.length > 500) throw new Error('too long'); body = JSON.parse(text); } catch { return json({ error: 'bad_request' }, 400); }
  if (typeof body?.ref !== 'string' || typeof body.yes !== 'boolean') return json({ error: 'bad_request' }, 400);
  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);
  return (await setConsent(env.LEADS_DB, body.ref, body.yes)) ? json({ ok: true }) : json({ error: 'unknown' }, 404);
}

export function onRequestGet(): Response {
  return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
}
