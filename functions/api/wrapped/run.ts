// POST /api/wrapped/run: the gallery's clean-up, called every few minutes by the lead-cron Worker (apps/lead-cron)
// with Authorization: Bearer <LEAD_CRON_SECRET>, right after /api/leads/run.
//
// Each run:
// 1. Deletes waiting pictures nobody reviewed in 7 days. On 31 March 2027 it deletes every picture.
// 2. At most once a day, when something waits, emails Wojciech the count and the review link. Never a picture's words.

import { bearer, json, nowIso, secretMatches } from '../../_utils/lead-core';
import { sendMail, type MailEnv } from '../../_utils/lead-mail';
import { logError } from '../../_utils/wrapped-http';
import { cleanUp, countByStatus, getSetting, setSetting } from '../../_utils/wrapped-db';
import { alertMail, reviewUrl } from '../../_utils/wrapped-review';

interface Env extends MailEnv {
  WRAPPED_DB?: D1Database;
  LEAD_CRON_SECRET?: string;
  LEAD_ACTION_SECRET?: string;
}

interface Context {
  request: Request;
  env: Env;
}

/** Hours between two alert emails. */
export const ALERT_EVERY_HOURS = 20;

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!secretMatches(env.LEAD_CRON_SECRET, bearer(request))) return json({ error: 'unauthorized' }, 401);
  if (!env.WRAPPED_DB) return json({ error: 'not_configured' }, 503);
  const db = env.WRAPPED_DB, now = Date.now();
  try {
    const { deleted, ended } = await cleanUp(db, now);
    const waiting = ended ? 0 : (await countByStatus(db, 'waiting')) + (await countByStatus(db, 'hidden'));

    let alerted = false;
    const last = await getSetting(db, 'alerted_at');
    if (waiting && env.LEAD_ALERT_TO && env.LEAD_ACTION_SECRET && (!last || now - Date.parse(last) >= ALERT_EVERY_HOURS * 3_600_000)) {
      const sent = await sendMail(env, alertMail(env.LEAD_ALERT_TO, waiting, await reviewUrl(env.LEAD_ACTION_SECRET)));
      if (sent.ok) { await setSetting(db, 'alerted_at', nowIso()); alerted = true; }
    }
    return json({ ok: true, deleted, ended, waiting, alerted });
  } catch (e) {
    logError('run', e);
    return json({ error: 'unavailable' }, 503);
  }
}
