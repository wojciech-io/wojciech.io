// /mapa/: Wojciech's private map of the site: every page and link, a table of links, and the list of things to build.
//
// Behind HTTP Basic auth, any user name. The password is the secret MAPA_PASSWORD; until it is set, the one of the pack
// list (PACKS_ADMIN_PASSWORD) opens the page. The map's own password never opens the pack list, which holds people's
// data. Without either secret every address here answers 404. Ten wrong passwords in ten minutes close the door for that IP; the count is kept in D1,
// so it holds across isolates, and when it cannot be read nobody gets in.
//
//   GET    /mapa/            the page
//   GET    /mapa/<file>      app.js, app.css, data.json, built by scripts/site-map.mjs
//   GET    /mapa/todo        his own list
//   POST   /mapa/todo        { title, path, text } adds one thing
//   DELETE /mapa/todo?id=    removes one

import { PRIVATE_PAGE_HEADERS, json, secretMatches } from '../_utils/lead-core';
import { clientIp } from '../_utils/ratelimit';
import { basicPassword } from '../api/pack-log';

interface Env { LEADS_DB?: D1Database; MAPA_PASSWORD?: string; PACKS_ADMIN_PASSWORD?: string; ASSETS: { fetch(request: Request): Promise<Response> } }
interface Context { request: Request; env: Env }

const FILES = new Set(['app.js', 'app.css', 'data.json']);
const MAX_TRIES = 10, WINDOW_MS = 600_000, MAX_ITEMS = 200;
const TABLES = [
  'CREATE TABLE IF NOT EXISTS site_todo (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, title TEXT NOT NULL, path TEXT NOT NULL, text TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS site_map_tries (ip TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)',
];

const PAGE = `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>Mapa wojciech.io</title>
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/mapa/app.css">
</head>
<body><p style="padding:24px">Wczytuję mapę…</p><script src="/mapa/app.js"></script></body>
</html>`;

const password = (env: Env) => env.MAPA_PASSWORD || env.PACKS_ADMIN_PASSWORD;
const notFound = () => new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });

/** One thing to build, cleaned, or null. `path` is an address on this site; `text` is what must stand on that page. */
export function parseItem(body: unknown): { title: string; path: string; text: string } | null {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  const title = s(b.title, 160), text = s(b.text, 200), raw = s(b.path, 300);
  if (!title || !raw) return null;
  let u: URL;
  try { u = new URL(/^wojciech\.io(\/|$)/.test(raw) ? `https://${raw}` : raw, 'https://wojciech.io'); } catch { return null; }
  if (u.origin !== 'https://wojciech.io') return null;
  return { title, text, path: /\/$|\.[a-z\d]+$/i.test(u.pathname) ? u.pathname : `${u.pathname}/` };
}

/** Lets the right password in. Anything else, a database that does not answer included, gets a response. */
async function gate(request: Request, env: Env, db: D1Database): Promise<Response | null> {
  const ip = clientIp(request), now = Date.now(), given = basicPassword(request);
  const ask = () => new Response('Podaj hasło.', { status: 401, headers: { 'www-authenticate': 'Basic realm="wojciech.io", charset="UTF-8"', 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' } });
  if (given === null) return ask();
  const row = await db.prepare('SELECT n FROM site_map_tries WHERE ip = ? AND until > ?').bind(ip, now).first<{ n: number }>();
  if (row && row.n >= MAX_TRIES) return json({ error: 'rate-limited' }, 429, { 'retry-after': '600' });
  if (secretMatches(password(env), given)) return null;
  await db.prepare('DELETE FROM site_map_tries WHERE until <= ?').bind(now).run();
  await db.prepare('INSERT INTO site_map_tries (ip, n, until) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET n = n + 1').bind(ip, now + WINDOW_MS).run();
  return ask();
}

async function todo(request: Request, db: D1Database): Promise<Response> {
  if (request.method === 'GET') {
    const { results } = await db.prepare('SELECT id, created_at, title, path, text FROM site_todo ORDER BY created_at DESC').all();
    return json({ items: results || [] });
  }
  // The browser sends the password by itself, so a form on another site must not be able to write here.
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
  if (request.method === 'DELETE') {
    await db.prepare('DELETE FROM site_todo WHERE id = ?').bind(new URL(request.url).searchParams.get('id') || '').run();
    return json({ ok: true });
  }
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  const item = parseItem(await request.json().catch(() => null));
  if (!item) return json({ error: 'invalid' }, 400);
  const count = await db.prepare('SELECT COUNT(*) AS n FROM site_todo').first<{ n: number }>();
  if ((count?.n ?? 0) >= MAX_ITEMS) return json({ error: 'full' }, 409);
  const row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...item };
  await db.prepare('INSERT INTO site_todo (id, created_at, title, path, text) VALUES (?, ?, ?, ?, ?)').bind(row.id, row.created_at, row.title, row.path, row.text).run();
  return json({ item: row }, 201);
}

export async function onRequest({ request, env }: Context): Promise<Response> {
  if (!password(env)) return notFound();
  if (!env.LEADS_DB) return json({ error: 'not_configured' }, 503);
  const db = env.LEADS_DB, url = new URL(request.url);
  try {
    for (const t of TABLES) await db.prepare(t).run();
    const stop = await gate(request, env, db);
    if (stop) return stop;
    const file = url.pathname.replace(/^\/mapa\/?/, '');
    if (file === 'todo') return await todo(request, db);
    if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method' }, 405);
    if (!file) return new Response(PAGE, { status: 200, headers: PRIVATE_PAGE_HEADERS });
    if (!FILES.has(file)) return notFound();
    const asset = await env.ASSETS.fetch(new Request(url.toString()));
    if (!asset.ok) return notFound();
    const headers = new Headers({ ...PRIVATE_PAGE_HEADERS, 'content-type': asset.headers.get('content-type') || 'application/octet-stream' });
    return new Response(asset.body, { status: 200, headers });
  } catch (error) {
    console.error('mapa', error);
    return json({ error: 'unavailable' }, 503);
  }
}
