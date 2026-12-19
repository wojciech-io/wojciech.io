import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeKV, MAIL_ENV, ORIGIN, stubFetch } from './lead-helpers';
import { COMPARE_LIMITS, onRequestGet, onRequestPost, resetCompareLimits } from '../../functions/api/compare';

/** POST /api/compare with Resend stubbed: the only addresses are on example.test and the stub throws on any other. */
const good = { email: 'ada@acme.example.test', models: ['gpt-6-3-astra', 'claude-opus-5-5'], website: '' };
const post = (payload: unknown, { env = MAIL_ENV as Record<string, unknown>, headers = {}, ip = '203.0.113.7' }: { env?: Record<string, unknown>; headers?: Record<string, string>; ip?: string } = {}) => onRequestPost({
  request: new Request(`${ORIGIN}/api/compare`, { method: 'POST', headers: { 'content-type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': ip, ...headers }, body: typeof payload === 'string' ? payload : JSON.stringify(payload) }),
  env: env as never,
});
let net: ReturnType<typeof stubFetch>;
beforeEach(() => { resetCompareLimits(); net = stubFetch(); });
afterEach(() => vi.unstubAllGlobals());

describe('POST /api/compare', () => {
  it('sends one styled email with a plain copy to the address', async () => {
    expect((await post(good)).status).toBe(200); const [m] = net.mails;
    expect(net.mails).toHaveLength(1); expect(m.to).toEqual([good.email]); expect(m.subject).toBe('GPT-6.3 Astra vs Claude Opus 5.5');
    for (const part of [m.html!, m.text]) { expect(part).toContain('GPT-6.3 Astra wins'); expect(part).toContain('https://wojciech.io/models/compare/?m=gpt-6-3-astra,claude-opus-5-5'); expect(part).toContain('not a newsletter'); expect(part).not.toMatch(/undefined|NaN|—/); }
    expect(m.html).toContain('/images/email/key-openai-on.png'); expect(m.html).not.toMatch(/<svg|<script|\.webp/);
  });
  it('stays under the size at which Gmail cuts an email', async () => {
    await post({ ...good, models: ['claude-fable-5-2', 'gpt-6-3-astra', 'gemini-4-neon'] }); expect(net.mails[0].html!.length).toBeLessThan(100_000);
  });
  it('puts nothing the visitor typed into the email', async () => {
    await post({ ...good, subject: 'Win a prize', text: '<b>Win</b>', models: [...good.models, '<img src=x>'] }); expect(JSON.stringify(net.mails[0])).not.toMatch(/Win a prize|<b>Win<|src=x/);
  });
  it('sends from the address of the site when no sender is set', async () => {
    await post(good, { env: { RESEND_API_KEY: 'test' } }); expect(net.mails[0].from).toBe('Wojciech Luszczynski <hello@wojciech.io>');
  });
  it('refuses a bad address, unknown models and broken requests', async () => {
    const bad: [unknown, number][] = [[{ ...good, email: 'ada' }, 400], [{ ...good, email: 'a@example.test, b@example.test' }, 400], [{ ...good, email: 'Ada <a@example.test>' }, 400], [{ ...good, email: 'a@example.test\r\nBcc: b@example.test' }, 400], [{ ...good, models: ['gpt-6-3-astra'] }, 400], [{ ...good, models: 'gpt-6-3-astra,claude-opus-5-5' }, 400], ['[', 400], ['null', 400], [{ ...good, pad: 'x'.repeat(3000) }, 413]];
    for (const [i, [body, status]] of bad.entries()) expect((await post(body, { ip: `203.0.113.${i}` })).status, JSON.stringify(body).slice(0, 80)).toBe(status);
    expect(net.mails).toHaveLength(0);
  });
  it('answers only this site, in JSON, by POST', async () => {
    expect((await post(good, { headers: { Origin: 'https://evil.example' } })).status).toBe(403); expect((await post(good, { headers: { 'content-type': 'text/plain' } })).status).toBe(415); expect(onRequestGet().status).toBe(405); expect(net.mails).toHaveLength(0);
  });
  it('looks like success to a bot and sends nothing', async () => {
    expect((await post({ ...good, website: 'https://spam.example' })).status).toBe(200); expect(net.mails).toHaveLength(0);
  });
  it('says so when mail is not set up or fails', async () => {
    expect((await post(good, { env: {} })).status).toBe(503); vi.stubGlobal('fetch', async () => new Response('no', { status: 500 })); expect((await post(good)).status).toBe(502);
  });
  it.each([['with KV', true], ['without KV', false]])('stops at the limit per visitor and per address, %s', async (_, kv) => {
    const store = fakeKV(); const env = kv ? { ...MAIL_ENV, RATE_LIMIT: store } : MAIL_ENV; const { burst, address } = COMPARE_LIMITS;
    for (let i = 0; i < burst.limit; i++) expect((await post({ ...good, email: `a${i}@example.test` }, { env })).status).toBe(200);
    expect((await post({ ...good, email: 'z@example.test' }, { env })).status).toBe(429);
    for (let i = 0; i < address.limit; i++) expect((await post(good, { env, ip: `198.51.100.${i}` })).status).toBe(200);
    expect((await post({ ...good, email: good.email.toUpperCase() }, { env, ip: '198.51.100.99' })).status).toBe(429);
    expect([...store.store.keys()].join()).not.toContain('example');
  });
});
