// /download/<code>: the link in the pack mail.
//
// GET shows a page with one button, in the language the folder was asked for in. Mail scanners open every link in a
// mail, so a GET never sends the file and never counts as a download.
// POST, from that button, streams the zip from the private R2 bucket (PACKS) and records the download: the first time,
// the last time and how many. The code works for seven days (src/lib/packs.ts LINK_DAYS).
//
// A missing database or bucket gives a page that says so in words, never an error page.

import { PACKS, packById } from '../../src/lib/packs';
import { isLang, type Lang } from '../../src/lib/packs-i18n';
import { PRIVATE_PAGE_HEADERS } from '../_utils/lead-core';
import { byCode, markDownloaded, type PackRow } from '../_utils/pack-db';
import { renderDownload, type DownloadState } from '../_utils/pack-page';

interface Env { LEADS_DB?: D1Database; PACKS?: R2Bucket }
interface Context { request: Request; env: Env; params: { code?: string | string[] } }

const page = (state: DownloadState, lang: Lang, status: number) => new Response(renderDownload(state, lang), { status, headers: PRIVATE_PAGE_HEADERS });
const codeOf = (params: Context['params']) => (Array.isArray(params.code) ? params.code[0] : params.code) ?? '';

/** The request behind a code, with the state of its page. */
async function find(env: Env, code: string): Promise<{ row: PackRow | null; state: DownloadState; lang: Lang; status: number }> {
  if (!env.LEADS_DB) return { row: null, state: { kind: 'unavailable' }, lang: 'en', status: 503 };
  const row = await byCode(env.LEADS_DB, code);
  if (!row) return { row, state: { kind: 'missing' }, lang: 'en', status: 404 };
  const lang = isLang(row.lang) ? row.lang : 'en';
  const pack = packById(row.pack) ?? PACKS[0];
  if (Date.parse(row.expires_at) <= Date.now()) return { row, state: { kind: 'expired', pack }, lang, status: 410 };
  const head = env.PACKS ? await env.PACKS.head(pack.key) : null;
  if (!head) { console.error('pack download: no bucket or no file for', pack.id); return { row, state: { kind: 'unavailable', pack }, lang, status: 503 }; }
  return { row, state: { kind: 'ready', pack, code, size: head.size, expiresAt: row.expires_at }, lang, status: 200 };
}

export async function onRequestGet({ env, params }: Context): Promise<Response> {
  const { state, lang, status } = await find(env, codeOf(params));
  return page(state, lang, status);
}

export async function onRequestPost({ request, env, params }: Context): Promise<Response> {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return new Response('Forbidden', { status: 403, headers: { 'cache-control': 'no-store' } });
  const { row, state, lang, status } = await find(env, codeOf(params));
  if (state.kind !== 'ready' || !row) return page(state, lang, status);
  const file = await env.PACKS!.get(state.pack.key);
  if (!file) return page({ kind: 'unavailable', pack: state.pack }, lang, 503);
  await markDownloaded(env.LEADS_DB!, row.id);
  return new Response(file.body, {
    status: 200,
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="${state.pack.filename}"`,
      'content-length': String(file.size),
      'cache-control': 'private, no-store',
      'x-robots-tag': 'noindex, nofollow',
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
    },
  });
}
