// POST /api/wrapped/report: anyone can report a public picture. It is hidden at once until Wojciech looks again.
// A picture he approves again after a report ignores later reports, so reports cannot keep it down.
//
// Request:  JSON { id }   the public code under the picture
// Response: 200 { ok: true, hidden: boolean }, 400 bad_request, 403, 413, 415, 429, 503

import { json } from '../../_utils/lead-core';
import { readBody, logError, type GalleryContext } from '../../_utils/wrapped-http';
import { report } from '../../_utils/wrapped-db';
import { isPublicCode } from '../../../src/lib/wrapped/gallery';

export async function onRequestPost({ request, env }: GalleryContext): Promise<Response> {
  const read = await readBody(request, env, 'report');
  if (!read.ok) return read.response;
  if (!isPublicCode(read.body.id)) return json({ error: 'bad_request' }, 400);
  try {
    return json({ ok: true, hidden: await report(env.WRAPPED_DB!, read.body.id) });
  } catch (e) {
    logError('report', e);
    return json({ error: 'unavailable' }, 503);
  }
}
