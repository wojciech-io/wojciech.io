// GET /brief/<token>: the one-pager for one lead.
//
// The token is 256 random bits, so the address itself is the only key. The
// page is noindex, never cached, linked from nowhere on the site and works
// for 30 days (410 after that). A token of the wrong shape never reaches D1.

import { PRIVATE_PAGE_HEADERS, isBriefTokenShape } from '../_utils/lead-core';
import { getLeadByBriefToken } from '../_utils/lead-db';
import type { Brief } from '../_utils/lead-brief';
import { renderBrief, renderGone, renderNotFound } from '../_utils/lead-page';

interface Env {
  LEADS_DB?: D1Database;
}

interface Context {
  request: Request;
  env: Env;
  params: { token?: string | string[] };
}

function notFound(): Response {
  return new Response(renderNotFound(), { status: 404, headers: PRIVATE_PAGE_HEADERS });
}

export async function onRequestGet({ env, params }: Context): Promise<Response> {
  const token = Array.isArray(params.token) ? params.token[0] : params.token;
  if (!token || !isBriefTokenShape(token) || !env.LEADS_DB) return notFound();

  const lead = await getLeadByBriefToken(env.LEADS_DB, token);
  if (!lead || !lead.brief_json) return notFound();
  if (!lead.brief_expires_at || Date.parse(lead.brief_expires_at) <= Date.now()) {
    return new Response(renderGone(lead.lang), { status: 410, headers: PRIVATE_PAGE_HEADERS });
  }

  let brief: Brief;
  try {
    brief = JSON.parse(lead.brief_json) as Brief;
  } catch {
    return notFound();
  }
  return new Response(renderBrief(lead, brief), { status: 200, headers: PRIVATE_PAGE_HEADERS });
}
