// GET /wrapped/gallery/: the static page built by Astro (src/pages/wrapped/gallery.astro), with the approved pictures
// put in on the way out. The database is read on every request, so a deleted or reported picture is gone on the next
// load. Without the binding, or if the database fails, the static page goes out as built: "No pictures yet".

import { logError } from '../../_utils/wrapped-http';
import { isOpen, listPublic, publicStats } from '../../_utils/wrapped-db';
import { galleryParts } from '../../_utils/wrapped-gallery';

interface Env {
  WRAPPED_DB?: D1Database;
}

interface Context {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}

export async function onRequestGet({ env, next }: Context): Promise<Response> {
  const page = await next();
  if (!env.WRAPPED_DB || !page.ok || !(page.headers.get('content-type') || '').includes('text/html')) return page;

  let parts;
  try {
    const db = env.WRAPPED_DB;
    const [open, stats, entries] = await Promise.all([isOpen(db), publicStats(db), listPublic(db)]);
    parts = galleryParts(entries, stats, open);
  } catch (e) {
    logError('gallery page', e);
    return page;
  }

  const res = new HTMLRewriter()
    .on('[data-gallery-list]', { element: (el) => { el.setInnerContent(parts.list, { html: true }); } })
    .on('[data-gallery-source]', { element: (el) => { el.setInnerContent(parts.source); } })
    .on('[data-gallery-data]', { element: (el) => { el.setInnerContent(parts.data, { html: true }); } })
    .transform(page);
  const headers = new Headers(res.headers);
  headers.set('cache-control', 'no-store');
  return new Response(res.body, { status: res.status, headers });
}
