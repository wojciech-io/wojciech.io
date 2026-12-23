import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { onRequest, parseItem } from '../../functions/mapa/[[path]]';
import { join, read } from '../site-map/extract.js';

const PASSWORD = 'test-map-password-not-real';
/** The few D1 calls the page makes, on a real SQLite in memory. */
function d1() {
  const sql = new DatabaseSync(':memory:');
  const prepare = (q: string, args: never[] = []) => ({
    bind: (...a: never[]) => prepare(q, a),
    first: async () => sql.prepare(q).get(...args) ?? null,
    all: async () => ({ results: sql.prepare(q).all(...args) }),
    run: async () => sql.prepare(q).run(...args),
  });
  return { prepare: (q: string) => prepare(q) };
}
let env: Record<string, unknown>;
beforeEach(() => { env = { LEADS_DB: d1(), PACKS_ADMIN_PASSWORD: PASSWORD, ASSETS: { fetch: async (r: Request) => new Response(`file ${new URL(r.url).pathname}`, { headers: { 'content-type': 'text/javascript' } }) } }; });
const call = (path: string, password?: string, init: RequestInit = {}) => {
  const headers = new Headers(init.headers); headers.set('cf-connecting-ip', '192.0.2.1');
  if (password !== undefined) headers.set('authorization', `Basic ${btoa(`w:${password}`)}`);
  return onRequest({ request: new Request(`https://wojciech.io${path}`, { ...init, headers }), env } as never);
};
const add = (body: unknown, origin = 'https://wojciech.io') => call('/mapa/todo', PASSWORD, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });

describe('/mapa/ is private', () => {
  it.each(['/mapa/', '/mapa/app.js', '/mapa/data.json', '/mapa/todo'])('%s asks for the password and shows nothing without it', async (path) => {
    for (const p of [undefined, '', 'wrong']) {
      const r = await call(path, p);
      expect(r.status).toBe(401);
      expect(await r.text()).toBe('Podaj hasło.');
    }
  });
  it('does not exist without the secret, and stays shut without the database', async () => {
    const { PACKS_ADMIN_PASSWORD: _, ...noSecret } = env; env = noSecret;
    expect((await call('/mapa/', PASSWORD)).status).toBe(404);
    env = { PACKS_ADMIN_PASSWORD: PASSWORD, LEADS_DB: { prepare: () => { throw new Error('down'); } } };
    expect((await call('/mapa/', PASSWORD)).status).toBe(503);
  });
  it('opens only with its own password once that is set', async () => {
    env = { ...env, MAPA_PASSWORD: 'test-own-password-not-real' };
    expect((await call('/mapa/', 'test-own-password-not-real')).status).toBe(200);
    expect((await call('/mapa/', PASSWORD)).status).toBe(401);
  });
  it('closes after ten wrong passwords, for the right one too', async () => {
    for (let i = 0; i < 10; i++) expect((await call('/mapa/', 'wrong')).status).toBe(401);
    expect((await call('/mapa/', PASSWORD)).status).toBe(429);
  });
  it('opens with the password, never cached and never indexed', async () => {
    const r = await call('/mapa/', PASSWORD);
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toContain('no-store');
    expect(r.headers.get('x-robots-tag')).toContain('noindex');
    expect(await (await call('/mapa/app.js', PASSWORD)).text()).toBe('file /mapa/app.js');
    expect((await call('/mapa/other.txt', PASSWORD)).status).toBe(404);
  });
});

describe('the list of things to build', () => {
  it('adds, lists and removes', async () => {
    const r = await add({ title: ' New  case ', path: 'https://wojciech.io/work/new', text: 'Hello' });
    expect(r.status).toBe(201);
    const { items } = await (await call('/mapa/todo', PASSWORD)).json() as { items: { id: string }[] };
    expect(items).toMatchObject([{ title: 'New case', path: '/work/new/', text: 'Hello' }]);
    await call(`/mapa/todo?id=${items[0].id}`, PASSWORD, { method: 'DELETE', headers: { origin: 'https://wojciech.io' } });
    expect(await (await call('/mapa/todo', PASSWORD)).json()).toEqual({ items: [] });
  });
  it('takes writes only from its own page', async () => {
    expect((await add({ title: 'a', path: '/a/' }, 'https://example.com')).status).toBe(403);
  });
  it('takes only addresses on this site', () => {
    expect(parseItem({ title: 'a', path: 'https://example.com/a/' })).toBeNull();
    expect(parseItem({ title: 'a', path: '//example.com/a/' })).toBeNull();
    expect(parseItem({ title: 'a', path: 'wojciech.io.example.com/a/' })?.path).toBe('/wojciech.io.example.com/a/');
    expect(parseItem({ title: '', path: '/a/' })).toBeNull();
    expect(parseItem({ title: 'a', path: 'wojciech.io/pl/a' })).toEqual({ title: 'a', path: '/pl/a/', text: '' });
  });
});

describe('reading a page', () => {
  const page = (main: string, lang = 'en') => `<html lang="${lang}"><head><title>A &amp; B · wojciech.io</title><meta name="description" content="It&#39;s"><script type="application/ld+json">{"@graph":[{"@type":"Article","dateModified":"2026-12-01T00:00:00Z","author":{"@type":"Person","makesOffer":{"@type":"Course"}}}]}</script></head><body><a href="/menu/">m</a><main>${main}</main></body></html>`;
  it('counts what the page says, and only links in the content', () => {
    expect(read('/work/a/', page('<h1>One <b>two</b></h1><script>"x?"</script><p>Is this a question?</p><a href="/work/b">b</a><a href="#x">x</a><a href="https://example.com/s">s</a><a href="https://cal.com/x">c</a>')))
      .toMatchObject({ l: 'en', p: '/work/a/', t: 'A & B', d: "It's", h: 'One two', hn: 1, k: ['Article'], q: 1, dm: '2026-12-01', s: 1, ok: 1, out: ['/work/b/'] });
  });
  it('joins pages by their links', () => {
    const { pages, links } = join([read('/pl/b/', page('<a href="/a/">a</a><a href="/gone/">g</a>', 'pl-PL')), read('/a/', page('text'))]);
    expect(links).toEqual([[1, 0]]);
    expect(pages.map((p: { i: number; o: number }) => [p.i, p.o])).toEqual([[1, 0], [0, 1]]);
  });
});
