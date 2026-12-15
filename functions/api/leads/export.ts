// GET /api/leads/export?token=<LEADS_CSV_TOKEN>: every lead as CSV, newest
// first, for a Google Sheet that reads it with
//   =IMPORTDATA("https://wojciech.io/api/leads/export?token=...")
//
// Why a pull: IMPORTDATA needs no Google service account, no Sheets API key
// and no code that writes to Google. The sheet refreshes itself (about once an
// hour, or on reload). The token rides in the URL because IMPORTDATA cannot
// send headers; it lives only in that one cell of Wojciech's private sheet.
// A wrong or missing token gets 404, the same as a path that does not exist.

import { PATHS, ROLES, csvRow, draftUrl, formatMeeting, json, secretMatches } from '../../_utils/lead-core';
import type { LeadRow } from '../../_utils/lead-db';
import { briefUrl, problemName } from '../../_utils/lead-mail';

interface Env {
  LEADS_DB?: D1Database;
  LEADS_CSV_TOKEN?: string;
  LEAD_ACTION_SECRET?: string;
}

export const CSV_COLUMNS = [
  'Date', 'Name', 'Email', 'Company', 'Company domain', 'Free mail domain', 'Team size', 'Problem', 'Role', 'Path',
  'Question', 'Newsletter', 'Status', 'Meeting', 'Brief link', 'Draft link',
] as const;

const MAX_ROWS = 2_000;

export async function leadsCsv(rows: LeadRow[], actionSecret?: string): Promise<string> {
  const lines = [csvRow([...CSV_COLUMNS])];
  for (const r of rows) {
    lines.push(
      csvRow([
        r.created_at.slice(0, 16).replace('T', ' '),
        r.name,
        r.email,
        r.company,
        r.company_domain,
        r.free_email ? 'yes' : 'no',
        r.team_size,
        problemName(r.problem),
        r.role ? ROLES[r.role as keyof typeof ROLES] ?? r.role : '',
        r.path ? PATHS[r.path as keyof typeof PATHS] ?? r.path : '',
        r.question,
        r.newsletter ? 'yes' : 'no',
        r.status,
        r.meeting_at ? formatMeeting(r.meeting_at, r.meeting_tz) : '',
        r.brief_token ? briefUrl(r.brief_token) : '',
        actionSecret ? await draftUrl(actionSecret, r.id) : '',
      ]),
    );
  }
  return lines.join('\r\n') + '\r\n';
}

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const token = new URL(request.url).searchParams.get('token');
  if (!secretMatches(env.LEADS_CSV_TOKEN, token)) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);

  const { results } = await env.LEADS_DB.prepare('SELECT * FROM leads ORDER BY created_at DESC LIMIT ?').bind(MAX_ROWS).all<LeadRow>();
  return new Response(await leadsCsv(results || [], env.LEAD_ACTION_SECRET), {
    status: 200,
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'cache-control': 'private, no-store',
      'x-robots-tag': 'noindex, nofollow',
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
    },
  });
}
