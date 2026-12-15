// POST /api/cal-webhook: Cal.com tells us about bookings from step 2.
//
// Cal.com signs the raw body with the webhook secret: hex HMAC-SHA256 in the
// X-Cal-Signature-256 header. Anything unsigned or wrongly signed is refused
// with 401 before the body is read as JSON.
//
// BOOKING_CREATED / BOOKING_RESCHEDULED: the lead becomes booked (unless it is
// already further along) and gets the meeting time and Meet link. If the
// visitor has not had mail 1 yet, it goes out now with the meeting time.
// BOOKING_CANCELLED: the meeting is cleared, a booked lead returns to received.
// The lead is found by metadata.leadId, or else by the attendee's email.
//
// Secret: CALCOM_WEBHOOK_SECRET. See docs/lead-pipeline.md.

import { json, nowIso, verifyCalSignature } from '../_utils/lead-core';
import { getLead, update, type LeadRow } from '../_utils/lead-db';
import { confirmationMail, sendMail, type MailEnv } from '../_utils/lead-mail';

interface Env extends MailEnv {
  LEADS_DB?: D1Database;
  CALCOM_WEBHOOK_SECRET?: string;
  LEAD_REPLY_TO?: string;
}

interface Context {
  request: Request;
  env: Env;
}

interface CalPayload {
  triggerEvent?: string;
  payload?: {
    uid?: string;
    startTime?: string;
    metadata?: Record<string, unknown>;
    responses?: Record<string, unknown>;
    attendees?: { email?: string; timeZone?: string }[];
    videoCallData?: { url?: string };
    location?: string;
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY = 64_000;

function meetUrl(p: NonNullable<CalPayload['payload']>): string | null {
  const candidates = [p.metadata?.videoCallUrl, p.videoCallData?.url, p.location];
  for (const c of candidates) {
    if (typeof c !== 'string') continue;
    try {
      const u = new URL(c);
      if (u.protocol === 'https:') return u.toString();
    } catch {
      /* not a URL, e.g. "integrations:google:meet" */
    }
  }
  return null;
}

async function findLead(db: D1Database, p: NonNullable<CalPayload['payload']>): Promise<LeadRow | null> {
  const metaId = p.metadata?.leadId ?? (p.responses?.leadId as unknown);
  if (typeof metaId === 'string' && UUID.test(metaId)) {
    const lead = await getLead(db, metaId);
    if (lead) return lead;
  }
  if (p.uid) {
    const byUid = await db.prepare('SELECT * FROM leads WHERE cal_booking_uid = ?').bind(p.uid).first<LeadRow>();
    if (byUid) return byUid;
  }
  const email = p.attendees?.[0]?.email?.trim().toLowerCase();
  if (!email) return null;
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
  return db
    .prepare("SELECT * FROM leads WHERE email = ? AND created_at >= ? AND status NOT IN ('call_done') ORDER BY created_at DESC LIMIT 1")
    .bind(email, since)
    .first<LeadRow>();
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.CALCOM_WEBHOOK_SECRET) return json({ error: 'not_configured' }, 503);
  if (Number(request.headers.get('content-length') || '0') > MAX_BODY) return json({ error: 'too_large' }, 413);

  const body = await request.text();
  if (body.length > MAX_BODY) return json({ error: 'too_large' }, 413);
  if (!(await verifyCalSignature(env.CALCOM_WEBHOOK_SECRET, body, request.headers.get('x-cal-signature-256')))) {
    return json({ error: 'bad_signature' }, 401);
  }

  let event: CalPayload;
  try {
    event = JSON.parse(body);
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const type = event.triggerEvent || '';
  const p = event.payload;
  if (type === 'PING' || !p) return json({ ok: true, ignored: type || 'empty' });
  if (!['BOOKING_CREATED', 'BOOKING_RESCHEDULED', 'BOOKING_CANCELLED'].includes(type)) return json({ ok: true, ignored: type });
  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);

  const lead = await findLead(env.LEADS_DB, p);
  if (!lead) return json({ ok: true, matched: false });

  if (type === 'BOOKING_CANCELLED') {
    await update(env.LEADS_DB, lead.id, {
      meeting_at: null,
      meeting_url: null,
      ...(lead.status === 'booked' ? { status: 'received' as const } : {}),
    });
    return json({ ok: true, matched: true, status: lead.status === 'booked' ? 'received' : lead.status });
  }

  const start = p.startTime && !Number.isNaN(Date.parse(p.startTime)) ? new Date(p.startTime).toISOString() : null;
  if (!start) return json({ error: 'bad_request' }, 400);
  const status = lead.status === 'received' ? 'booked' : lead.status;
  await update(env.LEADS_DB, lead.id, {
    status,
    meeting_at: start,
    meeting_tz: p.attendees?.[0]?.timeZone?.slice(0, 64) || null,
    meeting_url: meetUrl(p),
    cal_booking_uid: typeof p.uid === 'string' ? p.uid.slice(0, 120) : null,
  });

  if (!lead.confirm_sent_at) {
    const fresh = await getLead(env.LEADS_DB, lead.id);
    if (fresh) {
      const sent = await sendMail(env, { ...confirmationMail(fresh), replyTo: env.LEAD_REPLY_TO });
      if (sent.ok) await update(env.LEADS_DB, lead.id, { confirm_sent_at: nowIso() });
    }
  }

  return json({ ok: true, matched: true, status });
}

export function onRequestGet(): Response {
  return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
}
