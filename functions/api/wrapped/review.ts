// /api/wrapped/review?t=<token>: Wojciech's page for the gallery queue.
//
// GET shows every waiting and reported picture with Approve and Reject. POST, from those buttons only, does one of:
//   approve  the picture goes up (approved again after a report, later reports no longer hide it)
//   reject   the row is deleted at once
//   close    sending stops and the gallery is hidden, no deploy needed
//   open     both come back
// Acting is a POST so a mail client's link scanner, which only GETs, can never approve or delete anything.
// The token is HMAC(LEAD_ACTION_SECRET, "wrapped-review") and comes only in the alert email.

import { json } from '../../_utils/lead-core';
import { logError } from '../../_utils/wrapped-http';
import { approve, isOpen, listForReview, reject, setSetting } from '../../_utils/wrapped-db';
import { renderReview, reviewHeaders, verifyReviewToken } from '../../_utils/wrapped-review';
import { isPublicCode } from '../../../src/lib/wrapped/gallery';

interface Env {
  WRAPPED_DB?: D1Database;
  LEAD_ACTION_SECRET?: string;
}

interface Context {
  request: Request;
  env: Env;
}

const notFound = () => new Response('Not found', { status: 404, headers: { ...reviewHeaders, 'content-type': 'text/plain; charset=utf-8' } });

async function page(env: Env, token: string, notice?: string): Promise<Response> {
  const [rows, open] = await Promise.all([listForReview(env.WRAPPED_DB!), isOpen(env.WRAPPED_DB!)]);
  return new Response(renderReview(rows, token, open, notice), { status: 200, headers: reviewHeaders });
}

export async function onRequestGet({ request, env }: Context): Promise<Response> {
  const token = new URL(request.url).searchParams.get('t');
  if (!env.WRAPPED_DB || !(await verifyReviewToken(env.LEAD_ACTION_SECRET, token))) return notFound();
  try {
    return await page(env, token!);
  } catch (e) {
    logError('review page', e);
    return json({ error: 'unavailable' }, 503);
  }
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return notFound();
  }
  const token = String(form.get('t') ?? '');
  if (!env.WRAPPED_DB || !(await verifyReviewToken(env.LEAD_ACTION_SECRET, token))) return notFound();
  const action = String(form.get('action') ?? ''), id = form.get('id');
  const db = env.WRAPPED_DB;
  try {
    let notice: string;
    if (action === 'approve' && isPublicCode(id)) notice = (await approve(db, id)) ? `${id} is up.` : `${id} was already gone.`;
    else if (action === 'reject' && isPublicCode(id)) notice = (await reject(db, id)) ? `${id} is deleted.` : `${id} was already gone.`;
    else if (action === 'close') { await setSetting(db, 'open', '0'); notice = 'Sending is closed and the gallery is hidden.'; }
    else if (action === 'open') { await setSetting(db, 'open', '1'); notice = 'Sending is open and the gallery shows again.'; }
    else return json({ error: 'bad_request' }, 400);
    return await page(env, token, notice);
  } catch (e) {
    logError('review action', e);
    return json({ error: 'unavailable' }, 503);
  }
}
