import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeD1, fakeKV, leadBody, MAIL_ENV, ORIGIN, stubFetch } from './lead-helpers';
import { LEAD_LIMITS, onRequestGet, onRequestPost, resetLeadLimits } from '../../functions/api/lead';
import { onRequestPost as webhook } from '../../functions/api/cal-webhook';
import { calSignature } from '../../functions/_utils/lead-core';
import type { LeadRow } from '../../functions/_utils/lead-db';

/**
 * POST /api/lead (the form) and the Cal.com webhook (the booking). Real SQL on an
 * in-memory database, Resend stubbed: the only addresses are on example.test
 * and the stub throws on any other.
 */

function post(payload: unknown, { env = {}, headers = {}, ip = '203.0.113.7' }: { env?: Record<string, unknown>; headers?: Record<string, string>; ip?: string } = {}) {
  const request = new Request(`${ORIGIN}/api/lead`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': ip, ...headers },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  });
  return onRequestPost({ request, env: env as never });
}

function rows(db: ReturnType<typeof fakeD1>): LeadRow[] {
  return db.sql.prepare('SELECT * FROM leads ORDER BY created_at').all() as LeadRow[];
}

let db: ReturnType<typeof fakeD1>;
let net: ReturnType<typeof stubFetch>;
const env = () => ({ ...MAIL_ENV, LEADS_DB: db });

beforeEach(() => {
  resetLeadLimits();
  db = fakeD1();
  net = stubFetch();
});
afterEach(() => vi.unstubAllGlobals());

describe('POST /api/lead', () => {
  it('stores the lead as received and alerts only Wojciech', async () => {
    const res = await post(leadBody(), { env: env() });
    expect(res.status).toBe(200);
    const { id } = (await res.json()) as { id: string };
    const [row] = rows(db);
    expect(row).toMatchObject({ id, status: 'received', name: 'Ada Tester', email: 'ada@acme.example.test', team_size: '20 to 100', problem: 'leads-go-cold', newsletter: 0, free_email: 0, lang: 'en' });
    expect(row.consent_version).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    expect(net.mails).toHaveLength(1);
    expect(net.mails[0].to).toEqual(['alerts@example.test']);
    expect(net.mails[0].subject).toBe('Nowe zgłoszenie · Acme · Leady stygną');
    expect(net.mails[0].text).toContain('Our leads stop replying after the demo.');
    expect(net.mails[0].text).toContain('Termin: jeszcze nieumówiony');
    expect(net.mails[0].text).toMatch(/\/api\/leads\/draft\?id=/);
  });

  it('names the picked time in the alert as waiting for Cal.com, and does not store it as booked', async () => {
    const at = new Date(Date.now() + 5 * 86_400_000);
    at.setUTCHours(11, 0, 0, 0);
    await post(leadBody({ pickedAt: at.toISOString(), timeZone: 'Asia/Dubai' }), { env: env() });
    expect(net.mails[0].text).toMatch(/Termin: \S+ \d+ \S+, 15:00 (?:GST|GMT\+4) \(czeka na potwierdzenie z Cal\.com\)/);
    expect(net.mails[0].text).not.toContain('nieumówiony');
    expect(rows(db)[0].meeting_at).toBeNull();
  });

  it('never turns a lead away for a bad or past picked time', async () => {
    for (const [i, pickedAt] of ['soon', 5, '2020-01-01T10:00:00Z', '2999-01-01T10:00:00Z', null].entries()) {
      const res = await post(leadBody({ email: `ada${i}@acme.example.test`, pickedAt, timeZone: 'No/Where' }), { env: env() });
      expect(res.status).toBe(200);
      expect(net.mails.at(-1)!.text).toContain('Termin: jeszcze nieumówiony');
      resetLeadLimits();
    }
  });

  it('sends nothing to the visitor at step 1', async () => {
    await post(leadBody(), { env: env() });
    expect(net.mails.some((m) => m.to.includes('ada@acme.example.test'))).toBe(false);
  });

  it('flags a free mail domain and stores the newsletter tick', async () => {
    db = fakeD1();
    // The alert goes to example.test; the lead address is only stored.
    net = stubFetch({ 'https://sign-up.example.test/': { html: '{"ok":true}' } });
    await post(leadBody({ email: 'ada.tester@gmail.com', newsletter: true }), { env: { ...env(), LEADS_DB: db, SUBSCRIBE_API_URL: 'https://sign-up.example.test/' } });
    expect(rows(db)[0]).toMatchObject({ free_email: 1, newsletter: 1, company_domain: null });
  });

  describe('newsletter box', () => {
    const SIGN_UP = 'https://sign-up.example.test/api/subscribe';
    const asked = () => net.fn.mock.calls.filter(([url]) => url === SIGN_UP).map(([, init]) => JSON.parse(String(init?.body)));
    const withSignUp = () => ({ ...env(), SUBSCRIBE_API_URL: SIGN_UP });
    beforeEach(() => { net = stubFetch({ [SIGN_UP]: { html: '{"ok":true}' } }); });

    it('ticked: asks the sign-up app for its confirmation email, once for the same person', async () => {
      await post(leadBody({ newsletter: true }), { env: withSignUp() });
      await post(leadBody({ newsletter: true, teamSize: '500+' }), { env: withSignUp() });
      expect(asked()).toEqual([{ email: 'ada@acme.example.test', newsletter: true, consent: true, source: 'wojciech.io/book' }]);
    });

    it('not ticked: asks for nothing, and a tick on the second send still counts', async () => {
      await post(leadBody(), { env: withSignUp() });
      expect(asked()).toEqual([]);
      await post(leadBody({ newsletter: true }), { env: withSignUp() });
      expect(asked()).toHaveLength(1);
    });

    it('only a real true counts, and a filled honeypot asks for nothing', async () => {
      await post(leadBody({ newsletter: 'true' }), { env: withSignUp() });
      await post(leadBody({ newsletter: true, website: 'https://spam.example' }), { env: withSignUp() });
      expect(asked()).toEqual([]);
    });

    it.each([['answers an error', { [SIGN_UP]: { status: 502, html: '{}' } }], ['is down', {}]])('the lead and the alert go through when the sign-up app %s', async (_name, pages) => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      net = stubFetch(pages);
      const res = await post(leadBody({ newsletter: true }), { env: withSignUp() });
      expect(res.status).toBe(200);
      expect(rows(db)).toHaveLength(1);
      expect(net.mails).toHaveLength(1);
      expect(log).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(log.mock.calls)).not.toContain('ada@');
      log.mockRestore();
    });
  });

  it('a second send from the same person updates the open lead, one alert', async () => {
    const a = (await (await post(leadBody(), { env: env() })).json()) as { id: string };
    const b = (await (await post(leadBody({ teamSize: '100 to 500' }), { env: env() })).json()) as { id: string };
    expect(b.id).toBe(a.id);
    expect(rows(db)).toHaveLength(1);
    expect(rows(db)[0].team_size).toBe('100 to 500');
    expect(net.mails).toHaveLength(1);
  });

  it('answers 400 with the field texts, and stores nothing', async () => {
    const res = await post(leadBody({ name: '' }), { env: env() });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'invalid', fields: { name: 'Add your name' } });
    expect(rows(db)).toHaveLength(0);
    expect(net.fn).not.toHaveBeenCalled();
  });

  it('refuses a request without consent', async () => {
    const res = await post(leadBody({ consent: false }), { env: env() });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'consent' });
    expect(rows(db)).toHaveLength(0);
  });

  it('answers a filled honeypot like success and stores and sends nothing', async () => {
    const res = await post(leadBody({ website: 'https://spam.example' }), { env: env() });
    expect(res.status).toBe(200);
    expect(((await res.json()) as { ok: boolean }).ok).toBe(true);
    expect(rows(db)).toHaveLength(0);
    expect(net.fn).not.toHaveBeenCalled();
  });

  it('refuses other origins, other content types, big bodies and broken JSON', async () => {
    expect((await post(leadBody(), { env: env(), headers: { Origin: 'https://evil.example' } })).status).toBe(403);
    expect((await post(leadBody(), { env: env(), headers: { 'content-type': 'text/plain' } })).status).toBe(415);
    expect((await post(leadBody({ question: 'x'.repeat(LEAD_LIMITS.bodyBytes) }), { env: env() })).status).toBe(413);
    expect((await post('{nope', { env: env() })).status).toBe(400);
    expect(rows(db)).toHaveLength(0);
  });

  it('answers 503 without the D1 binding', async () => {
    expect((await post(leadBody(), { env: { ...MAIL_ENV } })).status).toBe(503);
  });

  it('stores the lead even when email is not configured', async () => {
    const res = await post(leadBody(), { env: { LEADS_DB: db } });
    expect(res.status).toBe(200);
    expect(rows(db)).toHaveLength(1);
    expect(net.fn).not.toHaveBeenCalled();
  });

  it('only answers POST', async () => {
    expect(onRequestGet().status).toBe(405);
  });
});

describe('rate limit per IP', () => {
  it('stops the sixth request in ten minutes from one IP without KV (memory fallback)', async () => {
    for (let i = 0; i < LEAD_LIMITS.burst.limit; i++) {
      expect((await post(leadBody({ email: `a${i}@x.example.test` }), { env: env() })).status).toBe(200);
    }
    const res = await post(leadBody({ email: 'late@x.example.test' }), { env: env() });
    expect(res.status).toBe(429);
    expect(res.headers.get('retry-after')).toBeTruthy();
    // Another IP is not affected.
    expect((await post(leadBody({ email: 'other@x.example.test' }), { env: env(), ip: '198.51.100.9' })).status).toBe(200);
  });

  it('uses the shared KV limiter from functions/_utils/ratelimit when bound', async () => {
    const kv = fakeKV();
    for (let i = 0; i < LEAD_LIMITS.burst.limit; i++) {
      await post(leadBody({ email: `k${i}@x.example.test` }), { env: { ...env(), RATE_LIMIT: kv } });
    }
    expect([...kv.store.keys()].some((k) => k.startsWith('rl:lead:burst:203.0.113.7:'))).toBe(true);
    expect((await post(leadBody(), { env: { ...env(), RATE_LIMIT: kv } })).status).toBe(429);
  });
});

describe('POST /api/cal-webhook', () => {
  const SECRET = 'whsec-test-not-real';
  const START = new Date(Date.now() + 3 * 86_400_000).toISOString();

  async function hook(event: unknown, { secret = SECRET, sign = true, envOver = {} }: { secret?: string; sign?: boolean; envOver?: Record<string, unknown> } = {}) {
    const body = JSON.stringify(event);
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (sign) headers['x-cal-signature-256'] = await calSignature(secret, body);
    const request = new Request(`${ORIGIN}/api/cal-webhook`, { method: 'POST', headers, body });
    return webhook({ request, env: { ...MAIL_ENV, LEADS_DB: db, CALCOM_WEBHOOK_SECRET: SECRET, ...envOver } as never });
  }

  async function newLead() {
    const { id } = (await (await post(leadBody(), { env: env() })).json()) as { id: string };
    net.mails.length = 0;
    return id;
  }

  const booking = (id: string | null, over: Record<string, unknown> = {}) => ({
    triggerEvent: 'BOOKING_CREATED',
    payload: {
      uid: 'cal-uid-1',
      startTime: START,
      metadata: { ...(id ? { leadId: id } : {}), videoCallUrl: 'https://meet.google.com/abc-defg-hij' },
      attendees: [{ email: 'ada@acme.example.test', timeZone: 'Europe/Warsaw' }],
      ...over,
    },
  });

  it('refuses an unsigned or wrongly signed call before reading it', async () => {
    const id = await newLead();
    expect((await hook(booking(id), { sign: false })).status).toBe(401);
    expect((await hook(booking(id), { secret: 'another-secret' })).status).toBe(401);
    expect(rows(db)[0].status).toBe('received');
  });

  it('answers 503 when the secret is not configured', async () => {
    expect((await hook(booking(null), { envOver: { CALCOM_WEBHOOK_SECRET: '' } })).status).toBe(503);
  });

  it('marks the lead booked with the meeting time and sends mail 1 with it', async () => {
    const id = await newLead();
    const res = await hook(booking(id));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ matched: true, status: 'booked' });
    expect(rows(db)[0]).toMatchObject({ status: 'booked', meeting_at: START, meeting_tz: 'Europe/Warsaw', meeting_url: 'https://meet.google.com/abc-defg-hij', cal_booking_uid: 'cal-uid-1' });
    expect(rows(db)[0].confirm_sent_at).toBeTruthy();

    expect(net.mails).toHaveLength(1);
    const [mail] = net.mails;
    expect(mail.to).toEqual(['ada@acme.example.test']);
    expect(mail.subject).toBe('Your call request is in');
    expect(mail.text).toMatch(/^Hi Ada,/);
    expect(mail.text).toContain('Your topic: leads go cold.');
    expect(mail.text).toMatch(/We talk on \w+ \d{1,2} \w+, \d{2}:\d{2} /);
    expect(mail.text).toContain('what I would check first at Acme');
    expect(mail.text).not.toContain('—');
  });

  it('finds the lead by email when the booking has no lead id', async () => {
    await newLead();
    await hook(booking(null));
    expect(rows(db)[0].status).toBe('booked');
  });

  it('sends mail 1 only once and keeps a later status on reschedule', async () => {
    const id = await newLead();
    await hook(booking(id));
    db.sql.prepare("UPDATE leads SET status = 'draft_ready'").run();
    const later = new Date(Date.parse(START) + 86_400_000).toISOString();
    await hook({ ...booking(id, { startTime: later }), triggerEvent: 'BOOKING_RESCHEDULED' });
    expect(rows(db)[0]).toMatchObject({ status: 'draft_ready', meeting_at: later });
    expect(net.mails).toHaveLength(1);
  });

  it('clears the meeting on cancel and sends a booked lead back to received', async () => {
    const id = await newLead();
    await hook(booking(id));
    await hook({ ...booking(id), triggerEvent: 'BOOKING_CANCELLED' });
    expect(rows(db)[0]).toMatchObject({ status: 'received', meeting_at: null });
  });

  it('acknowledges a ping and unknown events without touching leads', async () => {
    await newLead();
    expect(await (await hook({ triggerEvent: 'PING' })).json()).toMatchObject({ ok: true, ignored: 'PING' });
    expect(await (await hook({ triggerEvent: 'MEETING_ENDED', payload: {} })).json()).toMatchObject({ ignored: 'MEETING_ENDED' });
    expect(rows(db)[0].status).toBe('received');
  });
});
