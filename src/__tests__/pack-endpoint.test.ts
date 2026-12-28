import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeD1, fakeKV, MAIL_ENV, ORIGIN, stubFetch } from './lead-helpers';
import { onRequestGet as packGet, onRequestPost as packPost, PACK_LIMITS, resetPackLimits } from '../../functions/api/pack';
import { onRequestPost as consentPost } from '../../functions/api/pack-consent';
import { onRequestGet as logGet, resetPackLogLimits } from '../../functions/api/pack-log';
import { onRequestGet as downloadGet, onRequestPost as downloadPost } from '../../functions/download/[code]';
import { deleteOldPackRequests } from '../../functions/_utils/pack-db';
import { runQueue, sendPackFollowUps } from '../../functions/api/leads/run';

/** The free folder flow with D1 on node:sqlite, a bucket in memory and Resend stubbed: every address is on example.test. */
const ZIP = new Uint8Array([80, 75, 3, 4, 1, 2, 3, 4]);
function fakeBucket(keys: string[] = ['gtm-agent.zip']) {
  const has = (k: string) => keys.includes(k);
  return {
    head: async (k: string) => (has(k) ? { size: ZIP.length } : null),
    get: async (k: string) => (has(k) ? { body: new Blob([ZIP]).stream(), size: ZIP.length } : null),
  };
}
const good = { email: 'ada@acme.example.test', pack: 'gtm-agent', lang: 'en', website: '' };
let db: ReturnType<typeof fakeD1>;
let env: Record<string, unknown>;
let net: ReturnType<typeof stubFetch>;
const post = (payload: unknown, { headers = {}, ip = '203.0.113.7', e = env }: { headers?: Record<string, string>; ip?: string; e?: Record<string, unknown> } = {}) => packPost({
  request: new Request(`${ORIGIN}/api/pack`, { method: 'POST', headers: { 'content-type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': ip, ...headers }, body: typeof payload === 'string' ? payload : JSON.stringify(payload) }),
  env: e as never,
});
const rows = () => db.sql.prepare('SELECT * FROM pack_requests').all() as Record<string, unknown>[];
const codeIn = (text: string) => /https:\/\/wojciech\.io\/download\/([A-Za-z0-9_-]{43})/.exec(text)?.[1] ?? '';
const dl = (code: string, method: 'GET' | 'POST', e = env, origin = ORIGIN) => (method === 'GET' ? downloadGet : downloadPost)({
  request: new Request(`${ORIGIN}/download/${code}`, { method, headers: method === 'POST' ? { Origin: origin } : {} }),
  env: e as never,
  params: { code },
});
const consent = (body: unknown, e = env) => consentPost({
  request: new Request(`${ORIGIN}/api/pack-consent`, { method: 'POST', headers: { 'content-type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': '203.0.113.7' }, body: JSON.stringify(body) }),
  env: e as never,
});

beforeEach(() => { resetPackLimits(); resetPackLogLimits(); db = fakeD1(); env = { ...MAIL_ENV, LEADS_DB: db, PACKS: fakeBucket() }; net = stubFetch(); });
afterEach(() => vi.unstubAllGlobals());

describe('POST /api/pack', () => {
  it('sends one email with a link that holds a random code and never the address', async () => {
    const res = await post(good); const out = await res.json() as { ok: boolean; ref: string };
    expect(res.status).toBe(200); expect(out.ok).toBe(true); expect(out.ref).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(net.mails).toHaveLength(1); const [m] = net.mails;
    expect(m.to).toEqual([good.email]); expect(m.subject).toContain('Find companies worth writing to');
    // The code is 43 random characters, so now and then it spells "ada" by chance. It is taken out before the words are looked for.
    const code = codeIn(m.text); const withoutCode = (s: string) => s.replaceAll(code, '');
    for (const part of [m.html!, m.text]) { expect(codeIn(part)).toBe(code); expect(code).not.toBe(''); expect(part).toContain('7 days'); expect(withoutCode(part)).not.toMatch(/undefined|NaN|—/); }
    const links = [...`${m.html} ${m.text}`.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map((x) => x[0]);
    expect(Buffer.from(code, 'base64url').toString('latin1')).not.toMatch(/ada@|acme|example/i);
    expect(withoutCode(links.join(' '))).not.toMatch(/ada|acme|example\.test|%40/i);
    const [row] = rows();
    expect(row.email).toBe(good.email); expect(row.pack).toBe('gtm-agent'); expect(row.mail_sent_at).toBeTruthy(); expect(row.downloaded_at).toBeNull();
    expect(JSON.stringify(row)).not.toContain(code); expect(JSON.stringify(row)).not.toContain(out.ref);
  });
  it('writes the email in the language of the page', async () => {
    await post({ ...good, lang: 'pl' }); expect(net.mails[0].subject).toContain('Znajdź firmy'); expect(net.mails[0].text).toContain('7 dni');
    await post({ ...good, email: 'b@example.test', lang: 'xx' }); expect(net.mails[1].subject).toContain('Find companies');
  });
  it('refuses a bad address, an unknown folder and broken requests', async () => {
    const bad: [unknown, number][] = [[{ ...good, email: 'ada' }, 400], [{ ...good, email: 'a@example.test, b@example.test' }, 400], [{ ...good, email: 'a@example.test\r\nBcc: b@example.test' }, 400], [{ ...good, pack: 'other' }, 400], [{ ...good, pack: '../gtm-agent' }, 400], ['[', 400], ['null', 400], [{ ...good, pad: 'x'.repeat(3000) }, 413]];
    for (const [i, [body, status]] of bad.entries()) expect((await post(body, { ip: `203.0.113.${i}` })).status, JSON.stringify(body).slice(0, 80)).toBe(status);
    expect(net.mails).toHaveLength(0); expect(rows()).toHaveLength(0);
  });
  it('answers only this site, in JSON, by POST', async () => {
    expect((await post(good, { headers: { Origin: 'https://evil.example' } })).status).toBe(403);
    expect((await post(good, { headers: { 'content-type': 'text/plain' } })).status).toBe(415);
    expect(packGet().status).toBe(405); expect(net.mails).toHaveLength(0);
  });
  it('looks like success to a bot and stores and sends nothing', async () => {
    const res = await post({ ...good, website: 'https://spam.example' });
    expect(res.status).toBe(200); expect(net.mails).toHaveLength(0); expect(rows()).toHaveLength(0);
  });
  it('says so in a readable error when a binding or the file is missing, and stores nothing', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const drop of ['LEADS_DB', 'PACKS', 'RESEND_API_KEY']) {
      const e = { ...env }; delete e[drop];
      const res = await post(good, { e, ip: `198.51.100.${drop.length}` });
      expect(res.status, drop).toBe(503); expect(await res.json()).toEqual({ error: 'not_configured' });
    }
    const res = await post(good, { e: { ...env, PACKS: fakeBucket([]) }, ip: '198.51.100.50' });
    expect(res.status).toBe(503); expect(await res.json()).toEqual({ error: 'not_ready' });
    expect(net.mails).toHaveLength(0); expect(rows()).toHaveLength(0);
    expect(log.mock.calls.flat().join(' ')).not.toContain('example.test');
    log.mockRestore();
  });
  it('drops the request when the email fails', async () => {
    vi.stubGlobal('fetch', async () => new Response('no', { status: 500 }));
    expect((await post(good)).status).toBe(502); expect(rows()).toHaveLength(0);
  });
  it.each([['with KV', true], ['without KV', false]])('stops at the limit per visitor and per address, %s', async (_, kv) => {
    const store = fakeKV(); const e = kv ? { ...env, RATE_LIMIT: store } : env; const { burst, address } = PACK_LIMITS;
    for (let i = 0; i < burst.limit; i++) expect((await post({ ...good, email: `a${i}@example.test` }, { e })).status).toBe(200);
    expect((await post({ ...good, email: 'z@example.test' }, { e })).status).toBe(429);
    for (let i = 0; i < address; i++) expect((await post(good, { e, ip: `198.51.100.${i}` })).status).toBe(200);
    expect((await post({ ...good, email: good.email.toUpperCase() }, { e, ip: '198.51.100.99' })).status).toBe(429);
    expect([...store.store.keys()].join()).not.toContain('example');
  });
});

describe('/download/<code>', () => {
  async function asked(lang = 'en') { await post({ ...good, lang }); return codeIn(net.mails.at(-1)!.text); }

  it('shows a page with a button and counts nothing on GET', async () => {
    const code = await asked(); const res = await dl(code, 'GET'); const html = await res.text();
    expect(res.status).toBe(200); expect(res.headers.get('x-robots-tag')).toContain('noindex');
    expect(html).toContain('gtm-agent.zip'); expect(html).toMatch(/<form[^>]+method="post"/i); expect(html).not.toContain(good.email);
    expect(rows()[0].downloaded_at).toBeNull();
  });
  it('sends the file on POST and records the first and the last download', async () => {
    const code = await asked();
    const res = await dl(code, 'POST');
    expect(res.status).toBe(200); expect(res.headers.get('content-type')).toBe('application/zip');
    expect(res.headers.get('content-disposition')).toContain('gtm-agent.zip'); expect(res.headers.get('cache-control')).toContain('no-store');
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(ZIP);
    const first = rows()[0]; expect(first.downloads).toBe(1); expect(first.downloaded_at).toBeTruthy();
    await dl(code, 'POST'); const again = rows()[0];
    expect(again.downloads).toBe(2); expect(again.downloaded_at).toBe(first.downloaded_at);
  });
  it('shows the page in the language the folder was asked for in', async () => {
    const html = await (await dl(await asked('pl'), 'GET')).text();
    expect(html).toContain('lang="pl"'); expect(html).toContain('Twój folder jest gotowy');
  });
  it('says a link expired after seven days and points to the page of the folder', async () => {
    const code = await asked();
    db.sql.prepare('UPDATE pack_requests SET expires_at = ?').run(new Date(Date.now() - 1000).toISOString());
    for (const method of ['GET', 'POST'] as const) {
      const res = await dl(code, method); const html = await res.text();
      expect(res.status).toBe(410); expect(html).toContain('This link has expired'); expect(html).toContain('/packs/gtm-agent/');
    }
    expect(rows()[0].downloads).toBe(0);
  });
  it('answers an unknown code with a page, not an error', async () => {
    for (const code of ['x'.repeat(43), 'short', '']) { const res = await dl(code, 'GET'); expect(res.status).toBe(404); expect(await res.text()).toContain('This link does not work'); }
  });
  it('says in words when the database or the bucket is missing', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const code = await asked();
    for (const e of [{ LEADS_DB: db }, {}]) {
      for (const method of ['GET', 'POST'] as const) {
        const res = await dl(code, method, e); expect(res.status).toBe(503); expect(await res.text()).toContain('The folder is not available right now');
      }
    }
    expect(rows()[0].downloads).toBe(0); log.mockRestore();
  });
  it('refuses a POST from another site', async () => {
    const code = await asked(); expect((await dl(code, 'POST', env, 'https://evil.example')).status).toBe(403); expect(rows()[0].downloads).toBe(0);
  });
});

describe('POST /api/pack-consent', () => {
  it('records a yes with its date, and a later no', async () => {
    const { ref } = await (await post(good)).json() as { ref: string };
    expect((await consent({ ref, yes: true })).status).toBe(200);
    expect(rows()[0].follow_up_consent).toBe(1); expect(rows()[0].follow_up_consent_at).toBeTruthy();
    expect((await consent({ ref, yes: false })).status).toBe(200); expect(rows()[0].follow_up_consent).toBe(0);
  });
  it('is never given by the request itself', async () => {
    await post(good); expect(rows()[0].follow_up_consent).toBe(0); expect(rows()[0].follow_up_consent_at).toBeNull();
  });
  it('refuses an unknown or old ref and a broken body', async () => {
    const { ref } = await (await post(good)).json() as { ref: string };
    expect((await consent({ ref: 'a'.repeat(22), yes: true })).status).toBe(404);
    expect((await consent({ ref, yes: 'yes' })).status).toBe(400);
    db.sql.prepare('UPDATE pack_requests SET created_at = ?').run(new Date(Date.now() - 61 * 60_000).toISOString());
    expect((await consent({ ref, yes: true })).status).toBe(404); expect(rows()[0].follow_up_consent).toBe(0);
  });
});

describe('GET /api/pack-log', () => {
  const log = (password: string | null, e = env, ip = '203.0.113.9') => logGet({
    request: new Request(`${ORIGIN}/api/pack-log`, { headers: { 'CF-Connecting-IP': ip, ...(password === null ? {} : { Authorization: `Basic ${btoa(`w:${password}`)}` }) } }),
    env: e as never,
  });
  it('does not exist without the secret', async () => {
    expect((await log('anything')).status).toBe(404);
  });
  it('asks for the password and shows the list only with the right one', async () => {
    const e = { ...env, PACKS_ADMIN_PASSWORD: 'test-admin-password-not-real' };
    await post(good);
    const none = await log(null, e); expect(none.status).toBe(401); expect(none.headers.get('www-authenticate')).toMatch(/^Basic/);
    expect((await log('wrong', e)).status).toBe(401);
    const ok = await log('test-admin-password-not-real', e); const html = await ok.text();
    expect(ok.status).toBe(200); expect(ok.headers.get('x-robots-tag')).toContain('noindex'); expect(html).toContain(good.email); expect(html).toContain('gtm-agent');
  });
  it('locks out an IP after ten wrong passwords', async () => {
    const e = { ...env, PACKS_ADMIN_PASSWORD: 'test-admin-password-not-real' };
    for (let i = 0; i < 10; i++) expect((await log(`wrong${i}`, e)).status).toBe(401);
    expect((await log('test-admin-password-not-real', e)).status).toBe(429);
    expect((await log('test-admin-password-not-real', e, '203.0.113.10')).status).toBe(200);
  });
});

describe('retention', () => {
  it('deletes requests older than twelve months and keeps the rest', async () => {
    await post(good); await post({ ...good, email: 'b@example.test' });
    const old = new Date(); old.setUTCMonth(old.getUTCMonth() - 13);
    db.sql.prepare('UPDATE pack_requests SET created_at = ? WHERE email = ?').run(old.toISOString(), good.email);
    expect(await deleteOldPackRequests(db, Date.now())).toBe(1);
    expect(rows().map((r) => r.email)).toEqual(['b@example.test']);
  });
});

describe('the question after 14 days', () => {
  const DAY = 86_400_000;
  /** A folder taken `days` ago, with or without the yes. */
  async function taken(email: string, days: number, yes: boolean, lang = 'en') {
    const { ref } = await (await post({ ...good, email, lang })).json() as { ref: string };
    if (yes) await consent({ ref, yes: true });
    db.sql.prepare('UPDATE pack_requests SET created_at = ? WHERE email = ?').run(new Date(Date.now() - days * DAY).toISOString(), email);
  }
  const questions = () => net.mails.filter((m) => /one question|jedno pytanie/.test(m.subject));

  it('goes once, only to a yes, only after 14 days, in the language of the page', async () => {
    await taken('yes15@example.test', 15, true); await taken('no15@example.test', 15, false);
    await taken('yes10@example.test', 10, true); await taken('pl@example.test', 14.1, true, 'pl');
    expect(await sendPackFollowUps(env as never, db, Date.now())).toBe(2);
    expect(questions().map((m) => m.to).flat().sort()).toEqual(['pl@example.test', 'yes15@example.test']);
    const pl = questions().find((m) => m.to.includes('pl@example.test'))!;
    expect(pl.subject).toMatch(/^Znajdź firmy.+: jedno pytanie$/);
    expect(pl.text).toContain('Pytanie brzmi');
    expect(await sendPackFollowUps(env as never, db, Date.now())).toBe(0);
    expect(questions()).toHaveLength(2);
    expect(rows().filter((r) => r.follow_up_sent_at).map((r) => r.email).sort()).toEqual(['pl@example.test', 'yes15@example.test']);
  });

  it('asks one question, carries no link to the folder and lets the reply reach a person', async () => {
    await taken('yes@example.test', 15, true);
    await sendPackFollowUps({ ...env, LEAD_REPLY_TO: 'reply@example.test' } as never, db, Date.now());
    const [q] = questions();
    expect(q.text.split('?').length - 1).toBe(1); expect(q.text).not.toContain('/download/');
    expect((q as unknown as { reply_to?: string | string[] }).reply_to?.toString()).toContain('reply@example.test');
  });

  it('skips requests older than 30 days and a later no', async () => {
    await taken('old@example.test', 31, true);
    const { ref } = await (await post({ ...good, email: 'changed@example.test' })).json() as { ref: string };
    await consent({ ref, yes: true }); await consent({ ref, yes: false });
    db.sql.prepare('UPDATE pack_requests SET created_at = ? WHERE email = ?').run(new Date(Date.now() - 15 * DAY).toISOString(), 'changed@example.test');
    expect(await sendPackFollowUps(env as never, db, Date.now())).toBe(0);
  });

  it('gives the row back when the mail does not go out', async () => {
    await taken('yes@example.test', 15, true);
    const { RESEND_API_KEY: _k, ...noMail } = env;
    expect(await sendPackFollowUps(noMail as never, db, Date.now())).toBe(0);
    expect(rows()[0].follow_up_sent_at).toBeNull();
    expect(await sendPackFollowUps(env as never, db, Date.now())).toBe(1);
  });

  it('runs inside the leads cron and never stops it', async () => {
    await taken('yes@example.test', 15, true);
    expect((await runQueue(env as never)).packQuestions).toBe(1);
    db.sql.exec('DROP TABLE pack_requests');
    expect((await runQueue(env as never)).packQuestions).toBe(-1);
  });
});

