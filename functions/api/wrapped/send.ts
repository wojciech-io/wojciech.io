// POST /api/wrapped/send: step 4 of /wrapped/, a picture sent to the gallery by the person it describes.
//
// Request:  JSON { entry, consent: true, consentVersion }   entry = the picture's own data (src/lib/wrapped/gallery.ts)
// Response: 201 { ok: true, id, deleteCode }   the delete code is shown once and never stored, only its hash
//           400 consent | bad_request · 409 duplicate | closed · 410 ended · 422 refused { reason, message, topic? }
//           403, 413, 415, 429 full | rate-limited, 503 not_configured | unavailable
//
// What it stores: the checked entry, waiting and hidden until Wojciech approves it. Never the pasted answer, a name,
// an email, an IP or the browser. Bindings: WRAPPED_DB (D1, EU) and RATE_LIMIT (KV). Setup: migrations/wrapped/0001_gallery.sql.

import { json, nowIso } from '../../_utils/lead-core';
import { readBody, logError, type GalleryContext } from '../../_utils/wrapped-http';
import { countByStatus, insertEntry, isOpen, newDeleteCode, payloadHash, seenRecently, sha256 } from '../../_utils/wrapped-db';
import { GALLERY, REASONS, checkEntry, newPublicCode } from '../../../src/lib/wrapped/gallery';

export async function onRequestPost({ request, env }: GalleryContext): Promise<Response> {
  const read = await readBody(request, env, 'send');
  if (!read.ok) return read.response;
  const { body } = read, db = env.WRAPPED_DB!;

  if (Object.keys(body).some((k) => !['entry', 'consent', 'consentVersion'].includes(k))) return json({ error: 'bad_request' }, 400);
  if (body.consent !== true || body.consentVersion !== GALLERY.consentVersion) return json({ error: 'consent' }, 400);
  if (Date.now() >= Date.parse(GALLERY.endsAt)) return json({ error: 'ended' }, 410);

  const check = checkEntry(body.entry);
  if (!check.ok) return json({ error: 'refused', reason: check.reason, message: REASONS[check.reason], ...(check.topic ? { topic: check.topic } : {}) }, 422);

  try {
    if (!(await isOpen(db))) return json({ error: 'closed' }, 409);
    if ((await countByStatus(db, 'waiting')) >= GALLERY.waitingCap) return json({ error: 'full' }, 429);
    const hash = await payloadHash(check.entry);
    if (await seenRecently(db, hash)) return json({ error: 'duplicate' }, 409);

    const deleteCode = newDeleteCode();
    for (let tries = 0; ; tries++) {
      const id = newPublicCode();
      try {
        await insertEntry(db, { id, sentAt: nowIso(), entry: check.entry, flags: check.flags, deleteHash: await sha256(deleteCode), payloadHash: hash });
        return json({ ok: true, id, deleteCode }, 201);
      } catch (e) {
        if (tries >= 2) throw e; // a clash of two random codes, tried again with a new one
      }
    }
  } catch (e) {
    logError('send', e);
    return json({ error: 'unavailable' }, 503);
  }
}
