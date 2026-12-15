// /api/leads/draft?id=<lead>&t=<token>: Wojciech's page for one lead.
//
// GET shows the draft of mail 3 (built now, so a late booking is included),
// a mailto: link that opens it in his own mail app, and the brief link.
// POST, from the buttons on that page only, does one of:
//   send       sends mail 3 through Resend from LEAD_FROM, then status sent
//   mark_sent  he sent it himself, status sent
//   call_done  status call_done
// Sending is a POST so a mail client's link scanner, which only GETs, can
// never send anything. The token is HMAC(LEAD_ACTION_SECRET, "draft:<id>").

import { PRIVATE_PAGE_HEADERS, json, nowIso, verifyDraftToken } from '../../_utils/lead-core';
import { getLead, update, type LeadRow } from '../../_utils/lead-db';
import { briefUrl, draftMail, mailtoFor, sendMail, type MailEnv } from '../../_utils/lead-mail';
import { renderDraftPage, renderNotFound } from '../../_utils/lead-page';

interface Env extends MailEnv {
  LEADS_DB?: D1Database;
  LEAD_ACTION_SECRET?: string;
}

interface Context {
  request: Request;
  env: Env;
}

function notFound(): Response {
  return new Response(renderNotFound(), { status: 404, headers: PRIVATE_PAGE_HEADERS });
}

async function authorised(request: Request, env: Env, tokenOverride?: string | null): Promise<LeadRow | null> {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const token = tokenOverride ?? url.searchParams.get('t');
  if (!env.LEADS_DB || !(await verifyDraftToken(env.LEAD_ACTION_SECRET, id, token))) return null;
  return getLead(env.LEADS_DB, id);
}

function page(lead: LeadRow, token: string, env: Env, notice?: string, status = 200): Response {
  const briefLink = lead.brief_token ? briefUrl(lead.brief_token) : null;
  const draft = briefLink ? { ...draftMail(lead, briefLink), replyTo: env.LEAD_REPLY_TO } : null;
  let flags: string[] = [];
  try {
    flags = lead.brief_flags ? (JSON.parse(lead.brief_flags) as string[]) : [];
  } catch {
    flags = [];
  }
  const html = renderDraftPage({
    lead,
    draft,
    mailto: draft ? mailtoFor(draft) : null,
    briefLink,
    flags,
    token,
    notice,
    canSend: !!(env.RESEND_API_KEY && env.LEAD_FROM),
  });
  return new Response(html, { status, headers: PRIVATE_PAGE_HEADERS });
}

export async function onRequestGet({ request, env }: Context): Promise<Response> {
  const lead = await authorised(request, env);
  if (!lead) return notFound();
  return page(lead, new URL(request.url).searchParams.get('t')!, env);
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const token = (form.get('t') as string | null) || null;
  const lead = await authorised(request, env, token);
  if (!lead || !token) return notFound();
  const db = env.LEADS_DB!;
  const action = form.get('action');

  if (action === 'send') {
    if (lead.status !== 'draft_ready' || !lead.brief_token) return page(lead, token, env, 'Nothing to send: the draft is not ready or was already sent.', 409);
    const mail = { ...draftMail(lead, briefUrl(lead.brief_token)), replyTo: env.LEAD_REPLY_TO };
    const sent = await sendMail(env, mail);
    if (!sent.ok) return page(lead, token, env, sent.reason === 'not_configured' ? 'Sending is not configured. Use "Open in my mail app".' : 'Resend did not take it. Nothing was sent; try again or use your mail app.', 502);
    await update(db, lead.id, { status: 'sent', draft_sent_at: nowIso() });
    return page((await getLead(db, lead.id))!, token, env, `Sent to ${lead.email}.`);
  }
  if (action === 'mark_sent') {
    if (lead.status !== 'draft_ready') return page(lead, token, env, 'Only a ready draft can be marked as sent.', 409);
    await update(db, lead.id, { status: 'sent', draft_sent_at: nowIso() });
    return page((await getLead(db, lead.id))!, token, env, 'Marked as sent.');
  }
  if (action === 'call_done') {
    await update(db, lead.id, { status: 'call_done' });
    return page((await getLead(db, lead.id))!, token, env, 'Marked the call as done.');
  }
  return page(lead, token, env, 'Unknown action.', 400);
}
