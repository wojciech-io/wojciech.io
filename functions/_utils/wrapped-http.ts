// What the public gallery endpoints share: same-origin JSON only, a size cap read before parsing, and rate limits that
// fail closed. The shared limiter lets requests through when KV is missing; here a missing binding answers 503.

import { isSameOrigin } from '../api/ask';
import { clientIp, rateLimit } from './ratelimit';
import { json } from './lead-core';
import { GALLERY } from '../../src/lib/wrapped/gallery';

export interface GalleryEnv {
  WRAPPED_DB?: D1Database;
  RATE_LIMIT?: KVNamespace;
}

export interface GalleryContext<E = GalleryEnv> {
  request: Request;
  env: E;
  waitUntil?: (p: Promise<unknown>) => void;
}

/** Limits per IP. The IP lives only in the KV key, for the length of the window. */
export const GALLERY_LIMITS = {
  send: { limit: 3, windowSec: 86_400 },
  delete: { limit: 10, windowSec: 3_600 },
  report: { limit: 5, windowSec: 86_400 },
} as const;

/** Reads a small same-origin JSON body, or answers why not. Nothing in the body is ever logged. */
export async function readBody(request: Request, env: GalleryEnv, scope: keyof typeof GALLERY_LIMITS): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; response: Response }> {
  if (!isSameOrigin(request)) return { ok: false, response: json({ error: 'forbidden' }, 403) };
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return { ok: false, response: json({ error: 'unsupported_media_type' }, 415) };
  if (Number(request.headers.get('content-length') || '0') > GALLERY.bodyBytes) return { ok: false, response: json({ error: 'too_large' }, 413) };
  if (!env.WRAPPED_DB || !env.RATE_LIMIT) return { ok: false, response: json({ error: 'not_configured' }, 503) };

  const { limit, windowSec } = GALLERY_LIMITS[scope];
  const rl = await rateLimit(env.RATE_LIMIT, `wrapped:${scope}:${clientIp(request)}`, limit, windowSec);
  if (!rl.ok) return { ok: false, response: rl.response! };

  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > GALLERY.bodyBytes) return { ok: false, response: json({ error: 'too_large' }, 413) };
    const body = JSON.parse(text) as unknown;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, response: json({ error: 'bad_request' }, 400) };
    return { ok: true, body: body as Record<string, unknown> };
  } catch {
    return { ok: false, response: json({ error: 'bad_request' }, 400) };
  }
}

/** Logs the kind of failure only, never a value. The first argument stays a constant, so nothing passed in is read as a format. */
export const logError = (where: string, e: unknown) => console.error('wrapped:', where, e instanceof Error ? e.constructor.name : typeof e);
