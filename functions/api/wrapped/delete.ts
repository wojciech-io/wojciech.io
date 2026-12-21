// POST /api/wrapped/delete: the sender removes their picture with the delete code, no account needed.
//
// Request:  JSON { code }   in the body, never in a link, so it stays out of history, logs and error reports
// Response: 200 { ok: true, deleted: boolean }, 400 bad_request, 403, 413, 415, 429, 503
//
// The row is deleted at once. The gallery page reads the database on every request, so the picture is gone from it
// on the next load.

import { json } from '../../_utils/lead-core';
import { readBody, logError, type GalleryContext } from '../../_utils/wrapped-http';
import { deleteByCode } from '../../_utils/wrapped-db';
import { isDeleteCode } from '../../../src/lib/wrapped/gallery';

export async function onRequestPost({ request, env }: GalleryContext): Promise<Response> {
  const read = await readBody(request, env, 'delete');
  if (!read.ok) return read.response;
  const code = typeof read.body.code === 'string' ? read.body.code.trim() : '';
  if (!isDeleteCode(code)) return json({ error: 'bad_request' }, 400);
  try {
    return json({ ok: true, deleted: await deleteByCode(env.WRAPPED_DB!, code) });
  } catch (e) {
    logError('delete', e);
    return json({ error: 'unavailable' }, 503);
  }
}
