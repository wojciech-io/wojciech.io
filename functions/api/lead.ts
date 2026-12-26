// POST /api/lead: the "Book a call" form, sent right before the browser books
// the picked time with Cal.com.
//
// Request:  JSON { name, email, company?, teamSize?, problem?, role?, path?,
//                  question?, newsletter?, pickedAt?, timeZone?, consent: true,
//                  website (honeypot) }
//           pickedAt is the time the browser is about to book. The alert shows
//           it as waiting for Cal.com; it is not stored.
//           Without a company the domain of a work email stands for it, else the name.
// Response: 200 { ok: true, id }       id goes to Cal.com as metadata[leadId]
//           400 { error: 'invalid', fields: { name: 'Add your name', ... } }
//           400 { error: 'consent' | 'bad_request' }, 403, 413, 415, 429, 503
//
// What it does: stores the lead in D1 (status received) and alerts Wojciech
// by email. The visitor's confirmation (mail 1) goes out when Cal.com reports
// the booking, or from the brief run ten minutes later if there is none, so
// it can name the meeting time. If the newsletter box is ticked, the sign-up
// app sends its usual confirmation email; without a click in it nobody is
// subscribed. Nothing else is sent.
//
// Bindings and secrets: see docs/lead-pipeline.md.

import { isSameOrigin } from './ask';
import { clientIp, rateLimit, type RateLimitResult } from '../_utils/ratelimit';
import { draftUrl, json, parseLead } from '../_utils/lead-core';
import { getLead, saveLead } from '../_utils/lead-db';
import { alertMail, sendMail, type MailEnv } from '../_utils/lead-mail';
import { requestConfirmation, type NewsletterEnv } from '../_utils/newsletter';

export interface LeadEnv extends MailEnv, NewsletterEnv {
  LEADS_DB?: D1Database;
  RATE_LIMIT?: KVNamespace;
  LEAD_ACTION_SECRET?: string;
}

interface Context {
  request: Request;
  env: LeadEnv;
  waitUntil?: (p: Promise<unknown>) => void;
}

export const LEAD_LIMITS = {
  bodyBytes: 8_000,
  burst: { limit: 5, windowSec: 600 },
  daily: { limit: 20, windowSec: 86_400 },
} as const;

// Per-isolate fallback for when the KV binding is missing: the shared limiter
// fails open, and this endpoint sends email and later pays for a model call.
const memory = new Map<string, { count: number; resetAt: number }>();

function memoryLimit(key: string, limit: number, windowSec: number): RateLimitResult {
  const now = Date.now();
  if (memory.size > 10_000) memory.clear();
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return { ok: true, remaining: limit - 1 };
  }
  if (entry.count >= limit) {
    const retry = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { ok: false, remaining: 0, response: json({ ok: false, error: 'rate-limited', retry_after_s: retry }, 429, { 'retry-after': String(retry) }) };
  }
  entry.count += 1;
  return { ok: true, remaining: limit - entry.count };
}

export function resetLeadLimits(): void {
  memory.clear();
}

async function limited(env: LeadEnv, request: Request): Promise<Response | null> {
  const ip = clientIp(request);
  for (const [name, { limit, windowSec }] of [['burst', LEAD_LIMITS.burst], ['daily', LEAD_LIMITS.daily]] as const) {
    const key = `lead:${name}:${ip}`;
    const result = env.RATE_LIMIT ? await rateLimit(env.RATE_LIMIT, key, limit, windowSec) : memoryLimit(key, limit, windowSec);
    if (!result.ok) return result.response!;
  }
  return null;
}

export async function onRequestPost({ request, env, waitUntil }: Context): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return json({ error: 'unsupported_media_type' }, 415);
  if (Number(request.headers.get('content-length') || '0') > LEAD_LIMITS.bodyBytes) return json({ error: 'too_large' }, 413);

  const blocked = await limited(env, request);
  if (blocked) return blocked;

  let raw: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > LEAD_LIMITS.bodyBytes) return json({ error: 'too_large' }, 413);
    raw = JSON.parse(text);
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const parsed = parseLead(raw);
  if (!parsed.ok) return json({ error: parsed.error, ...(parsed.fields ? { fields: parsed.fields } : {}) }, 400);

  // Honeypot filled: look like success, store and send nothing.
  if (parsed.spam) return json({ ok: true, id: crypto.randomUUID() });

  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);

  let saved: Awaited<ReturnType<typeof saveLead>>;
  try {
    saved = await saveLead(env.LEADS_DB, parsed.lead);
  } catch (e) {
    console.error('lead: db error', e instanceof Error ? e.constructor.name : typeof e);
    return json({ error: 'unavailable' }, 503);
  }

  // Both run after the answer: a mail problem never blocks the booking.
  const after: Promise<unknown>[] = [];

  if (saved.created && env.LEAD_ALERT_TO) {
    after.push((async () => {
      const lead = await getLead(env.LEADS_DB!, saved.id);
      if (!lead) return;
      const draft = env.LEAD_ACTION_SECRET ? await draftUrl(env.LEAD_ACTION_SECRET, lead.id) : undefined;
      await sendMail(env, alertMail(lead, env.LEAD_ALERT_TO!, { sheetUrl: env.LEADS_SHEET_URL, draftUrl: draft, picked: parsed.picked }));
    })().catch((e) => console.error('lead: alert error', e instanceof Error ? e.constructor.name : typeof e)));
  }

  if (saved.newsletterAsked) {
    after.push(requestConfirmation(env, parsed.lead.email, 'wojciech.io/book')
      .then((r) => { if (!r.ok) console.error('lead: newsletter error', r.status); })
      .catch((e) => console.error('lead: newsletter error', e instanceof Error ? e.constructor.name : typeof e)));
  }

  if (waitUntil) after.forEach((p) => waitUntil(p));
  else await Promise.all(after);

  return json({ ok: true, id: saved.id });
}

export function onRequestGet(): Response {
  return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
}

export function onRequestOptions(): Response {
  return new Response(null, { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } });
}
