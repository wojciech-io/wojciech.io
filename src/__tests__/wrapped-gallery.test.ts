import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeD1, fakeKV, MAIL_ENV, ORIGIN, stubFetch } from './lead-helpers';
import { GALLERY, PRIVATE, REASONS, RUDE, checkEntry, entryOf, isDeleteCode, isPublicCode, mayBeName, yearOfEntry, type Entry } from '../lib/wrapped/gallery';
import { galleryWords } from '../lib/wrapped/gallery-words';
import { yearOf, type Answer } from '../lib/wrapped/answer';
import type { Year } from '../lib/wrapped/types';
import { onRequestPost as send } from '../../functions/api/wrapped/send';
import { onRequestPost as remove } from '../../functions/api/wrapped/delete';
import { onRequestPost as report } from '../../functions/api/wrapped/report';
import { onRequestPost as run } from '../../functions/api/wrapped/run';
import { onRequestGet as reviewGet, onRequestPost as reviewPost } from '../../functions/api/wrapped/review';
import { reviewToken } from '../../functions/_utils/wrapped-review';
import { galleryParts } from '../../functions/_utils/wrapped-gallery';
import type { EntryRow } from '../../functions/_utils/wrapped-db';

/**
 * The AI Wrapped gallery: the checks every entry passes (in the browser and again on the server), and the endpoints on
 * real SQL in memory. Mail goes to a stub that only takes example.test addresses.
 */

const MIGRATION = readFileSync(new URL('../../migrations/wrapped/0001_gallery.sql', import.meta.url), 'utf8');

const YEAR: Year = {
  year: 2026,
  tools: [{ name: 'Claude', model: 'Opus 5.5', share: 60 }, { name: 'ChatGPT', share: 40 }],
  themes: [
    { name: 'Board decks', share: 34, level: 3, tool: 'Claude' },
    { name: 'Hiring notes', share: 22, level: 2, tool: 'ChatGPT' },
    { name: 'Python scripts', share: 20, level: 4, tool: 'Claude' },
    { name: 'Trip to Lisbon', share: 14, level: 1, tool: 'ChatGPT' },
    { name: 'Sourdough', share: 10, level: 1, tool: 'Claude' },
  ],
  facts: { question: 'Is my landlord allowed to do this?', request: 'Shorter please', threadDays: 9, learned: 'Python' },
};
const HOW = { variant: 'map', format: 'feed', dark: true } as const;
const good = (): Entry => entryOf(YEAR, HOW);
const withTopic = (name: string) => ({ ...good(), themes: [{ ...good().themes[0], name }, ...good().themes.slice(1)] });

describe('what an entry is', () => {
  it('holds the picture data only: never the question, the request, the new skill or the model', () => {
    const e = good();
    expect(Object.keys(e).sort()).toEqual(['dark', 'format', 'themes', 'threadDays', 'tools', 'v', 'variant', 'year']);
    const text = JSON.stringify(e);
    for (const secret of ['landlord', 'Shorter please', 'Opus', 'learned', 'question']) expect(text).not.toContain(secret);
    expect(e.tools).toEqual([{ name: 'Claude', share: 60 }, { name: 'ChatGPT', share: 40 }]);
  });

  it('leaves the persona and the AI age out: they stay in the browser', () => {
    const e = entryOf({ ...YEAR, persona: { id: 'fixer', why: 'You turned every broken script into a working one.', by: 'Claude' } }, HOW);
    expect(Object.keys(e).sort()).toEqual(['dark', 'format', 'themes', 'threadDays', 'tools', 'v', 'variant', 'year']);
    const text = JSON.stringify(e);
    for (const secret of ['persona', 'fixer', 'broken script', 'age']) expect(text).not.toContain(secret);
    expect(checkEntry({ ...e, persona: { id: 'fixer' } }).ok).toBe(false);
  });

  it('says the same refusals on the page as the server does, before they are translated', () => {
    expect(galleryWords().reasons).toEqual(REASONS);
  });

  it('comes from a real pasted answer and passes its own checks', () => {
    const answer: Answer = {
      tool: 'Claude', weight: 100, facts: { question: 'Private question', threadDays: 4 },
      parts: [{ name: 'Pricing', share: 50, level: 3 }, { name: 'Launch copy', share: 30, level: 2 }, { name: 'SQL reports', share: 20, level: 4 }],
    } as Answer;
    const check = checkEntry(entryOf(yearOf([answer]), HOW));
    expect(check.ok).toBe(true);
  });

  it('draws back into a year with the longest chat and nothing else', () => {
    const y = yearOfEntry(good());
    expect(y.facts).toEqual({ threadDays: 9 });
    expect(y.tools[0].mark).toBeTruthy();
  });
});

describe('checkEntry', () => {
  it('passes a good entry and marks a capitalised word for the reviewer', () => {
    const check = checkEntry(good());
    expect(check).toMatchObject({ ok: true, flags: ['Trip to Lisbon'] });
  });

  it('does not mark acronyms or a capital first word', () => {
    expect(mayBeName('CRM cleanup')).toBe(false);
    expect(mayBeName('Learning AI and SEO')).toBe(false);
    expect(mayBeName('Notes for Mark')).toBe(true);
  });

  it.each([
    ['an unknown key', { ...good(), question: 'x' }],
    ['a model name', { ...good(), tools: [{ name: 'Claude', share: 60, model: 'Opus' }, { name: 'ChatGPT', share: 40 }] }],
    ['an assistant not on the list', { ...good(), tools: [{ name: 'Clippy', share: 100 }] }],
    ['tool shares that do not add up', { ...good(), tools: [{ name: 'Claude', share: 60 }, { name: 'ChatGPT', share: 30 }] }],
    ['topic shares that do not add up', { ...good(), themes: good().themes.slice(1) }],
    ['seven topics', { ...good(), themes: [...good().themes, ...good().themes.slice(0, 2).map((t, i) => ({ ...t, name: `Extra ${i}` }))] }],
    ['a topic by an assistant not sent', { ...good(), themes: good().themes.map((t, i) => (i ? t : { ...t, tool: 'Gemini' })) }],
    ['a level of 5', { ...good(), themes: good().themes.map((t, i) => (i ? t : { ...t, level: 5 })) }],
    ['a topic over 20 characters', withTopic('A very long topic name here')],
    ['the same topic twice', { ...good(), themes: good().themes.map((t, i) => (i === 1 ? { ...t, name: 'board decks' } : t)) }],
    ['a year other than 2026', { ...good(), year: 2025 }],
    ['a variant that does not exist', { ...good(), variant: 'pie' }],
    ['a chat of 1000 days', { ...good(), threadDays: 1000 }],
  ])('refuses %s', (_, raw) => {
    expect(checkEntry(raw)).toMatchObject({ ok: false, reason: 'shape' });
  });

  it.each([
    ['ada@example.test', 'pattern'],
    ['Mail @adatester', 'pattern'],
    ['see acme.io', 'pattern'],
    ['www.acme notes', 'pattern'],
    ['Order 123456', 'pattern'],
    ['Budget €200', 'pattern'],
    ['Budget 200 eur', 'pattern'],
    ['Дневник', 'text'],
    ['Notes 😀', 'text'],
    ['<b>Hi</b>', 'text'],
    ['My therapy notes', 'private'],
    ['Divorce papers', 'private'],
    ['Salary talks', 'private'],
    ['IVF plans', 'private'],
    ['Church choir', 'private'],
    ['Election takes', 'private'],
    ['Fucking emails', 'rude'],
  ])('refuses the topic "%s" (%s)', (name, reason) => {
    expect(checkEntry(withTopic(name))).toMatchObject({ ok: false, reason });
  });

  it.each(['Zażółć notes', 'Café menus', 'Q3 plan', 'R&D notes', 'Pricing v2.1', 'Board deck prep…', 'Therapeutic'])('allows "%s"', (name) => {
    // "Therapeutic" is caught by therap*: a false hit costs a rename, a miss costs a diagnosis on a public page.
    const check = checkEntry(withTopic(name));
    if (name === 'Therapeutic') expect(check.ok).toBe(false);
    else expect(check.ok).toBe(true);
  });

  it.each([
    // a trailing * takes any ending
    ['Doctors visits', 'private'],
    ['Diagnosis drafts', 'private'],
    ['Killer feature', 'rude'],
    // several words match in a row, whatever separates them, and * applies to the last one
    ['Credit cards', 'private'],
    ['Weight-loss plan', 'private'],
    ['Self harm resources', 'private'],
    ['Break up letters', 'private'],
    ['Breakup letters', 'private'],
    ['Tumour notes', 'private'],
    ['Pill reminders', 'private'],
    ['My kid schedule', 'private'],
  ])('refuses "%s" by its word list (%s)', (name, reason) => {
    expect(checkEntry(withTopic(name))).toMatchObject({ ok: false, reason });
  });

  it.each(['Skills matrix', 'Card credit terms', 'Bank holidays', 'Mumbai trip', 'Kid gloves'])('allows "%s": only whole words, in order', (name) => {
    expect(checkEntry(withTopic(name)).ok).toBe(true);
  });

  it('keeps the word lists plain: lower-case words, an optional * at the end, no patterns', () => {
    for (const w of [...PRIVATE, ...RUDE]) expect(w).toMatch(/^\p{Ll}+(?: \p{Ll}+)*\*?$/u);
  });

  it('strips hidden characters before it checks', () => {
    const check = checkEntry(withTopic('Board\u200b decks\u202e'));
    expect(check.ok && check.entry.themes[0].name).toBe('Board decks');
  });

  it('has codes of the right shape', () => {
    expect(isPublicCode('ABCDEFGH23')).toBe(true);
    expect(isPublicCode('abcdefgh23')).toBe(false);
    expect(isDeleteCode('a'.repeat(43))).toBe(true);
    expect(isDeleteCode('a'.repeat(42))).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Endpoints

let db: ReturnType<typeof fakeD1>;
let kv: ReturnType<typeof fakeKV>;
let net: ReturnType<typeof stubFetch>;
const env = () => ({ ...MAIL_ENV, WRAPPED_DB: db, RATE_LIMIT: kv, LEAD_CRON_SECRET: 'test-cron-secret-not-real' });

function call(fn: typeof send, path: string, payload: unknown, { ip = '203.0.113.9', headers = {}, e = env() as Record<string, unknown> }: { ip?: string; headers?: Record<string, string>; e?: Record<string, unknown> } = {}) {
  const request = new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': ip, ...headers },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  });
  return fn({ request, env: e as never });
}
const sendBody = (entry: unknown = good()) => ({ entry, consent: true, consentVersion: GALLERY.consentVersion });
const post = (payload: unknown = sendBody(), opts = {}) => call(send, '/api/wrapped/send', payload, opts);
const rows = () => db.sql.prepare('SELECT * FROM entries ORDER BY sent_at').all() as EntryRow[];
const setStatus = (id: string, status: string) => db.sql.prepare('UPDATE entries SET status = ? WHERE id = ?').run(status, id);

beforeEach(() => {
  db = fakeD1(MIGRATION);
  kv = fakeKV();
  net = stubFetch();
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('POST /api/wrapped/send', () => {
  it('stores the entry waiting, with the code hashed and no IP, and returns the code once', async () => {
    const res = await post();
    expect(res.status).toBe(201);
    const { id, deleteCode } = (await res.json()) as { id: string; deleteCode: string };
    expect(isPublicCode(id)).toBe(true);
    expect(isDeleteCode(deleteCode)).toBe(true);
    const [row] = rows();
    expect(row).toMatchObject({ id, status: 'waiting', consent_version: GALLERY.consentVersion, reviewed_at: null, report_locked: 0 });
    expect(JSON.parse(row.entry)).toEqual(good());
    expect(JSON.parse(row.flags!)).toEqual(['Trip to Lisbon']);
    const all = JSON.stringify(row);
    expect(all).not.toContain(deleteCode);
    expect(all).not.toContain('203.0.113.9');
    expect(net.mails).toHaveLength(0);
  });

  it('refuses without the tick, with an old consent version, or with extra fields', async () => {
    expect((await post({ ...sendBody(), consent: false })).status).toBe(400);
    expect((await post({ ...sendBody(), consentVersion: '2020-01-01' })).status).toBe(400);
    expect((await post({ ...sendBody(), answer: 'the whole pasted text' })).status).toBe(400);
    expect(rows()).toHaveLength(0);
  });

  it('says which topic it refused and why', async () => {
    const res = await post(sendBody(withTopic('Divorce papers')));
    expect(res.status).toBe(422);
    expect(await res.json()).toMatchObject({ error: 'refused', reason: 'private', topic: 'Divorce papers' });
    expect(rows()).toHaveLength(0);
  });

  it('refuses another site, another content type and a big body', async () => {
    expect((await post(sendBody(), { headers: { Origin: 'https://evil.example.test' } })).status).toBe(403);
    expect((await post(sendBody(), { headers: { 'content-type': 'text/plain' } })).status).toBe(415);
    expect((await post(JSON.stringify({ ...sendBody(), pad: 'x'.repeat(5000) }))).status).toBe(413);
  });

  it('fails closed without the database or the rate limiter', async () => {
    expect((await post(sendBody(), { e: { WRAPPED_DB: db } })).status).toBe(503);
    expect((await post(sendBody(), { e: { RATE_LIMIT: kv } })).status).toBe(503);
  });

  it('takes the same picture once a day', async () => {
    expect((await post()).status).toBe(201);
    expect((await post(sendBody(), { ip: '203.0.113.10' })).status).toBe(409);
  });

  it('lets one connection send three a day', async () => {
    for (const name of ['Board decks', 'Slide decks', 'Pitch decks']) expect((await post(sendBody(withTopic(name)))).status).toBe(201);
    expect((await post(sendBody(withTopic('Memo drafts')))).status).toBe(429);
  });

  it('pauses when switched off or when too many wait', async () => {
    db.sql.prepare("INSERT INTO settings (key, value) VALUES ('open', '0')").run();
    expect(await (await post()).json()).toMatchObject({ error: 'closed' });
    db.sql.prepare("UPDATE settings SET value = '1' WHERE key = 'open'").run();
    const insert = db.sql.prepare("INSERT INTO entries (id, status, sent_at, consent_version, entry, delete_hash, payload_hash) VALUES (?, 'waiting', ?, 'v', '{}', ?, ?)");
    for (let i = 0; i < GALLERY.waitingCap; i++) insert.run(`ID${i}`, new Date().toISOString(), `d${i}`, `p${i}`);
    expect((await post()).status).toBe(429);
  });

  it('closes on 31 March 2027', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(GALLERY.endsAt));
    expect((await post()).status).toBe(410);
  });
});

describe('delete and report', () => {
  async function sent() {
    return (await (await post()).json()) as { id: string; deleteCode: string };
  }

  it('deletes with the code, at once and for good', async () => {
    const { deleteCode } = await sent();
    const res = await call(remove, '/api/wrapped/delete', { code: deleteCode });
    expect(await res.json()).toEqual({ ok: true, deleted: true });
    expect(rows()).toHaveLength(0);
    expect(await (await call(remove, '/api/wrapped/delete', { code: deleteCode })).json()).toEqual({ ok: true, deleted: false });
  });

  it('refuses a code of the wrong shape', async () => {
    expect((await call(remove, '/api/wrapped/delete', { code: 'short' })).status).toBe(400);
  });

  it('hides a public picture on a report, until it is approved again; then reports no longer hide it', async () => {
    const { id } = await sent();
    expect(await (await call(report, '/api/wrapped/report', { id })).json()).toEqual({ ok: true, hidden: false });
    setStatus(id, 'public');
    expect(await (await call(report, '/api/wrapped/report', { id })).json()).toEqual({ ok: true, hidden: true });
    expect(rows()[0].status).toBe('hidden');

    const token = await reviewToken(MAIL_ENV.LEAD_ACTION_SECRET);
    await reviewPost({ request: form({ t: token, id, action: 'approve' }), env: env() as never });
    expect(rows()[0]).toMatchObject({ status: 'public', report_locked: 1 });
    expect(await (await call(report, '/api/wrapped/report', { id })).json()).toEqual({ ok: true, hidden: false });
  });
});

function form(fields: Record<string, string>) {
  return new Request(`${ORIGIN}/api/wrapped/review`, { method: 'POST', body: new URLSearchParams(fields) });
}

describe('the review page', () => {
  it('is a 404 without the right token', async () => {
    const res = await reviewGet({ request: new Request(`${ORIGIN}/api/wrapped/review?t=wrong`), env: env() as never });
    expect(res.status).toBe(404);
    expect((await reviewPost({ request: form({ t: 'wrong', action: 'close' }), env: env() as never })).status).toBe(404);
  });

  it('lists what waits, escaped, with private headers', async () => {
    await post();
    const token = await reviewToken(MAIL_ENV.LEAD_ACTION_SECRET);
    const res = await reviewGet({ request: new Request(`${ORIGIN}/api/wrapped/review?t=${token}`), env: env() as never });
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(res.headers.get('x-robots-tag')).toContain('noindex');
    const html = await res.text();
    expect(html).toContain('Board decks');
    expect(html).toContain('<span class="flag">Trip to Lisbon</span>');
    expect(html).toContain('value="approve"');
  });

  it('approves, rejects by deleting, and switches the gallery off and on', async () => {
    const token = await reviewToken(MAIL_ENV.LEAD_ACTION_SECRET);
    const a = (await (await post()).json()) as { id: string };
    const b = (await (await post(sendBody(withTopic('Slide decks')))).json()) as { id: string };
    await reviewPost({ request: form({ t: token, id: a.id, action: 'approve' }), env: env() as never });
    await reviewPost({ request: form({ t: token, id: b.id, action: 'reject' }), env: env() as never });
    expect(rows().map((r) => [r.id, r.status])).toEqual([[a.id, 'public']]);

    await reviewPost({ request: form({ t: token, action: 'close' }), env: env() as never });
    expect(await (await post(sendBody(withTopic('Memo drafts')))).json()).toMatchObject({ error: 'closed' });
    await reviewPost({ request: form({ t: token, action: 'open' }), env: env() as never });
    expect((await post(sendBody(withTopic('Memo drafts')), { ip: '203.0.113.11' })).status).toBe(201);
  });
});

describe('POST /api/wrapped/run', () => {
  const knock = (secret = 'test-cron-secret-not-real') =>
    run({ request: new Request(`${ORIGIN}/api/wrapped/run`, { method: 'POST', headers: { authorization: `Bearer ${secret}` } }), env: env() as never });

  it('needs the cron secret', async () => {
    expect((await knock('wrong')).status).toBe(401);
  });

  it('deletes what waited 7 days and mails Wojciech a count, never a topic, once a day', async () => {
    const { id } = (await (await post()).json()) as { id: string };
    await post(sendBody(withTopic('Slide decks')));
    db.sql.prepare('UPDATE entries SET sent_at = ? WHERE id = ?').run(new Date(Date.now() - 8 * 86_400_000).toISOString(), id);

    expect(await (await knock()).json()).toMatchObject({ ok: true, deleted: 1, waiting: 1, alerted: true });
    expect(rows()).toHaveLength(1);
    expect(net.mails).toHaveLength(1);
    expect(net.mails[0].to).toEqual(['alerts@example.test']);
    expect(net.mails[0].subject).toBe('AI Wrapped gallery · 1 picture waits for you');
    expect(net.mails[0].text).toMatch(/\/api\/wrapped\/review\?t=/);
    for (const t of good().themes) expect(net.mails[0].text).not.toContain(t.name);

    expect(await (await knock()).json()).toMatchObject({ alerted: false });
    expect(net.mails).toHaveLength(1);
  });

  it('deletes everything on 31 March 2027', async () => {
    const { id } = (await (await post()).json()) as { id: string };
    setStatus(id, 'public');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(GALLERY.endsAt));
    expect(await (await knock()).json()).toMatchObject({ deleted: 1, ended: true });
    expect(rows()).toHaveLength(0);
  });
});

describe('the gallery page content', () => {
  const entries = Array.from({ length: 6 }, (_, i) => ({ id: `ABCDEFGH${(i + 2) % 10}${i + 2}`.slice(0, 10), entry: good() }));
  const stats = { count: 6, first: '2026-12-20T10:00:00.000Z', last: '2026-12-22T10:00:00.000Z' };

  it('waits for six checked pictures', () => {
    const parts = galleryParts(entries.slice(0, 5), { ...stats, count: 5 }, true);
    expect(parts).toMatchObject({ shown: false, data: '[]', source: 'No pictures yet.' });
    expect(parts.list).toContain('opens once 6 pictures');
  });

  it('lists every picture as text first, with a source line', () => {
    const parts = galleryParts(entries, stats, true);
    expect(parts.shown).toBe(true);
    expect(parts.source).toBe('6 pictures, sent between 20 December 2026 and 22 December 2026.');
    expect(parts.list.match(/class="wg-item"/g)).toHaveLength(6);
    expect(parts.list).toContain('<li>Board decks 34%</li>');
    expect(parts.list).toContain('data-report=');
  });

  it('escapes what it puts in the page and in the data block', () => {
    const odd = [{ id: 'ABCDEFGH23', entry: { ...good(), themes: [{ ...good().themes[0], name: '</script><b>x' }] } }];
    const parts = galleryParts(odd, { ...stats, count: 6 }, true);
    expect(parts.list).not.toContain('<b>x');
    expect(parts.data).not.toContain('</script>');
  });

  it('shows nothing when switched off', () => {
    expect(galleryParts(entries, stats, false)).toMatchObject({ shown: false, data: '[]' });
  });
});

describe('analytics behind consent', () => {
  const source = readFileSync(new URL('../components/layout/ConsentAnalytics.astro', import.meta.url), 'utf8');
  const listeners = (event: string) => source.split(`addEventListener('${event}'`).length - 1;

  it('counts a made picture once and a sent picture once, with no properties for the sent one', () => {
    expect(listeners('wio:wrapped-made')).toBe(1);
    expect(listeners('wio:wrapped-gallery-sent')).toBe(1);
    expect(source).toContain('trackWrappedGallerySent()');
  });
});
