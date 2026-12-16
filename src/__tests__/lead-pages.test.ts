import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GOOD_BRIEF, MAIL_ENV, ORIGIN, fakeClient, fakeD1, modelReply, stubFetch } from './lead-helpers';
import { onRequestPost as runPost, runQueue } from '../../functions/api/leads/run';
import { onRequestGet as briefGet } from '../../functions/brief/[token]';
import { onRequestGet as draftGet, onRequestPost as draftPost } from '../../functions/api/leads/draft';
import { CSV_COLUMNS, onRequestGet as csvGet } from '../../functions/api/leads/export';
import { draftToken, isBriefTokenShape, newBriefToken } from '../../functions/_utils/lead-core';
import type { LeadRow } from '../../functions/_utils/lead-db';

/**
 * The queue that writes briefs, the one-pager at /brief/<token>, Wojciech's
 * draft page and the CSV for the sheet. The model is mocked, the company
 * homepage is a fixture, mail goes to a stub that accepts example.test only.
 */

let db: ReturnType<typeof fakeD1>;
let net: ReturnType<typeof stubFetch>;
const MIN = 60_000;

function insert(over: Partial<LeadRow> = {}): LeadRow {
  const row = {
    id: crypto.randomUUID(),
    created_at: new Date(Date.now() - 12 * MIN).toISOString(),
    updated_at: new Date().toISOString(),
    name: 'Ada Tester',
    email: 'ada@acme.example.test',
    company: 'Acme',
    company_domain: 'acme.example.com',
    free_email: 0,
    team_size: '20 to 100',
    problem: 'leads-go-cold',
    role: 'sales',
    path: 'build',
    question: 'Our leads stop replying after the demo.',
    newsletter: 0,
    consent_version: '2026-12-15',
    lang: 'en',
    status: 'received',
    ...over,
  };
  const keys = Object.keys(row);
  db.sql.prepare(`INSERT INTO leads (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`).run(...keys.map((k) => (row as Record<string, unknown>)[k] ?? null));
  return db.sql.prepare('SELECT * FROM leads WHERE id = ?').get(row.id) as LeadRow;
}

const get = (id: string) => db.sql.prepare('SELECT * FROM leads WHERE id = ?').get(id) as LeadRow;
const env = (over: Record<string, unknown> = {}) => ({ ...MAIL_ENV, LEADS_DB: db, LEAD_CRON_SECRET: 'cron-secret-test', LEADS_CSV_TOKEN: 'csv-token-test', ...over });
const homepage = { 'https://acme.example.com/': { html: '<title>Acme</title><h1>Scheduling for clinics</h1>' } };
const website = async () => ({ url: 'https://acme.example.com/', title: 'Acme', description: '', headings: [], actions: [], forms: [], tools: [], text: '' });

beforeEach(() => {
  db = fakeD1();
  net = stubFetch(homepage);
});
afterEach(() => vi.unstubAllGlobals());

describe('the brief queue (POST /api/leads/run)', () => {
  it('needs the cron secret', async () => {
    const call = (auth?: string) =>
      runPost({ request: new Request(`${ORIGIN}/api/leads/run`, { method: 'POST', headers: auth ? { authorization: auth } : {} }), env: env() as never });
    expect((await call()).status).toBe(401);
    expect((await call('Bearer wrong')).status).toBe(401);
    expect((await call('Bearer cron-secret-test')).status).toBe(200);
  });

  it('waits ten minutes after the form before writing a brief', async () => {
    const fresh = insert({ created_at: new Date(Date.now() - 5 * MIN).toISOString() });
    const { client, create } = fakeClient(modelReply(GOOD_BRIEF));
    const report = await runQueue(env() as never, { client, website });
    expect(report.briefs).toBe(0);
    expect(create).not.toHaveBeenCalled();
    expect(get(fresh.id).status).toBe('received');
    expect(net.mails).toHaveLength(0);
  });

  it('writes the brief, sets draft_ready and alerts Wojciech with the draft; the lead gets only mail 1', async () => {
    const lead = insert();
    const { client } = fakeClient(modelReply(GOOD_BRIEF));
    const report = await runQueue(env() as never, { client, website });
    expect(report).toMatchObject({ briefs: 1, failed: 0, confirmations: 1 });

    const row = get(lead.id);
    expect(row.status).toBe('draft_ready');
    expect(isBriefTokenShape(row.brief_token!)).toBe(true);
    expect(Date.parse(row.brief_expires_at!) - Date.parse(row.brief_at!)).toBe(30 * 86_400_000);

    const toLead = net.mails.filter((m) => m.to.includes(lead.email));
    expect(toLead).toHaveLength(1);
    expect(toLead[0].subject).toBe('Your call request is in');
    expect(toLead[0].text).toContain('You have not picked a time yet. My calendar is here: https://cal.com/wojciech-luszczynski/30-minutes?metadata%5BleadId%5D=');

    const ready = net.mails.find((m) => m.subject === 'Draft ready · Acme');
    expect(ready?.to).toEqual(['alerts@example.test']);
    expect(ready?.text).toContain(`https://wojciech.io/brief/${row.brief_token}`);
    expect(ready?.text).toContain('Subject: Acme: what I would check first');
    expect(ready?.text).toContain('I only saw your website and your note, so treat them as questions for the call.');
  });

  it('marks brief_failed and alerts Wojciech when the model output keeps breaking the rules', async () => {
    const lead = insert();
    const unlabelled = structuredClone(GOOD_BRIEF) as { hypotheses: Record<string, unknown>[] };
    delete unlabelled.hypotheses[2].label;
    const { client } = fakeClient(modelReply(unlabelled), modelReply(unlabelled));
    const report = await runQueue(env() as never, { client, website });
    expect(report.failed).toBe(1);
    expect(get(lead.id)).toMatchObject({ status: 'brief_failed', brief_token: null });
    expect(get(lead.id).brief_error).toContain('hypothesis_2_label');
    const failed = net.mails.find((m) => m.subject === 'Brief failed · Acme');
    expect(failed?.to).toEqual(['alerts@example.test']);
    expect(net.mails.filter((m) => m.to.includes(lead.email)).every((m) => m.subject === 'Your call request is in')).toBe(true);
  });

  it('retries a network failure on the next run, then gives up after three tries', async () => {
    const lead = insert();
    const create = vi.fn().mockRejectedValue(new TypeError('fetch failed'));
    const client = { beta: { messages: { create } } } as never;
    await runQueue(env() as never, { client, website });
    await runQueue(env() as never, { client, website });
    expect(get(lead.id)).toMatchObject({ status: 'received', brief_attempts: 2 });
    await runQueue(env() as never, { client, website });
    expect(get(lead.id)).toMatchObject({ status: 'brief_failed', brief_attempts: 3 });
  });

  it('deletes a lead and its brief 12 months after step 1, whatever the status, and mails nobody about it', async () => {
    const monthsAgo = (months: number, extra = 0) => {
      const d = new Date();
      d.setUTCMonth(d.getUTCMonth() - months);
      return new Date(d.getTime() + extra).toISOString();
    };
    const old = (['received', 'booked', 'draft_ready', 'sent', 'call_done', 'brief_failed'] as const)
      .map((status) => insert({ status, created_at: monthsAgo(12, -MIN), brief_token: newBriefToken(), brief_json: '{}' }));
    const kept = insert({ status: 'call_done', created_at: monthsAgo(12, 60 * MIN), confirm_sent_at: new Date().toISOString() });
    const report = await runQueue(env() as never);
    expect(report.deleted).toBe(old.length);
    expect(db.sql.prepare('SELECT id FROM leads').all()).toEqual([{ id: kept.id }]);
    expect(net.mails).toHaveLength(0);
  });

  it('deletes old leads also on a day when the brief limit is used up', async () => {
    for (let i = 0; i < 40; i++) insert({ status: 'sent', brief_at: new Date().toISOString(), confirm_sent_at: new Date().toISOString() });
    insert({ status: 'sent', created_at: '2020-01-01T00:00:00.000Z' });
    expect(await runQueue(env() as never)).toMatchObject({ capped: true, deleted: 1 });
  });

  it('fails cleanly without a model key', async () => {
    const lead = insert();
    await runQueue(env() as never);
    expect(get(lead.id)).toMatchObject({ status: 'brief_failed', brief_error: 'no model key configured' });
  });

  it('builds the brief from the note only for a free mail address without a site', async () => {
    const lead = insert({ email: 'ada@gmail.example.test', free_email: 1, company_domain: null });
    const { client, create } = fakeClient(modelReply({ ...GOOD_BRIEF, observations: [] }));
    await runQueue(env() as never, { client, website: vi.fn() });
    expect(create.mock.calls[0][0].messages[0].content).toContain('Company website: none');
    expect(JSON.parse(get(lead.id).brief_flags!)).toContain('Free mail domain and no company website: the brief uses the note only.');
  });
});

describe('GET /brief/<token>', () => {
  async function ready(over: Partial<LeadRow> = {}) {
    const token = newBriefToken();
    const now = Date.now();
    insert({
      status: 'draft_ready',
      brief_token: token,
      brief_json: JSON.stringify({ ...GOOD_BRIEF, website: 'https://acme.example.com/', model: 'claude-opus-5-5' }),
      brief_at: new Date(now).toISOString(),
      brief_expires_at: new Date(now + 30 * 86_400_000).toISOString(),
      ...over,
    });
    return token;
  }
  const open = (token: string) => briefGet({ request: new Request(`${ORIGIN}/brief/${token}`), env: { LEADS_DB: db } as never, params: { token } });

  it('shows the one-pager with every section, noindex and uncached', async () => {
    const token = await ready();
    const res = await open(token);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toContain('noindex');
    expect(res.headers.get('cache-control')).toContain('no-store');
    const html = await res.text();
    expect(html).toContain('<meta name="robots" content="noindex, nofollow, noarchive">');
    for (const s of ['What you told me', 'What I saw', 'Where I would look first', 'Related work', 'Next step']) expect(html).toContain(s);
    expect(html.match(/class="tag">Hypothesis</g)).toHaveLength(3);
    expect(html).toContain('Our leads stop replying after the demo.');
    expect(html).toContain('href="https://acme.example.com/"');
    expect(html).toContain('/solutions/leads-go-cold');
    expect(html).toContain('Pick a time');
    expect(html).not.toContain('—');
  });

  it('shows the meeting when one is booked', async () => {
    const token = await ready({ meeting_at: new Date(Date.now() + 2 * 86_400_000).toISOString(), meeting_tz: 'Europe/Berlin', meeting_url: 'https://meet.google.com/abc-defg-hij' });
    const html = await (await open(token)).text();
    expect(html).toMatch(/We talk on \w+ \d{1,2} \w+, \d{2}:\d{2}/);
    expect(html).toContain('https://meet.google.com/abc-defg-hij');
  });

  it('escapes what the visitor typed', async () => {
    const token = await ready({ company: '<img src=x onerror=alert(1)>', question: '"><script>alert(1)</script>' });
    const html = await (await open(token)).text();
    expect(html).not.toContain('<script>alert(1)');
    expect(html).not.toContain('<img src=x');
  });

  it('is gone after 30 days', async () => {
    const token = await ready({ brief_expires_at: new Date(Date.now() - 1000).toISOString() });
    const res = await open(token);
    expect(res.status).toBe(410);
    expect(res.headers.get('x-robots-tag')).toContain('noindex');
  });

  it('answers 404 to an unknown token and never queries for a malformed one', async () => {
    await ready();
    expect((await open(newBriefToken())).status).toBe(404);
    const before = db.queries.length;
    expect((await open("' OR 1=1 --")).status).toBe(404);
    expect((await open('short')).status).toBe(404);
    expect(db.queries.length).toBe(before);
  });
});

describe("Wojciech's draft page", () => {
  async function setup(over: Partial<LeadRow> = {}) {
    const token = newBriefToken();
    const lead = insert({ status: 'draft_ready', brief_token: token, brief_json: '{}', brief_flags: '["Only 2 observation(s) from the website."]', ...over });
    const t = await draftToken(MAIL_ENV.LEAD_ACTION_SECRET, lead.id);
    return { lead, t, url: `${ORIGIN}/api/leads/draft?id=${lead.id}&t=${t}` };
  }
  const postForm = (url: string, fields: Record<string, string>) =>
    draftPost({ request: new Request(url, { method: 'POST', headers: { Origin: ORIGIN }, body: new URLSearchParams(fields) }), env: env() as never });

  it('needs the HMAC token for that lead', async () => {
    const { lead } = await setup();
    const other = await draftToken(MAIL_ENV.LEAD_ACTION_SECRET, 'another-lead');
    expect((await draftGet({ request: new Request(`${ORIGIN}/api/leads/draft?id=${lead.id}&t=${other}`), env: env() as never })).status).toBe(404);
    expect((await draftGet({ request: new Request(`${ORIGIN}/api/leads/draft?id=${lead.id}`), env: env() as never })).status).toBe(404);
  });

  it('shows the draft, a mailto link and the flags, and sends nothing on GET', async () => {
    const { url } = await setup();
    const res = await draftGet({ request: new Request(url), env: env() as never });
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toContain('noindex');
    const html = await res.text();
    expect(html).toContain('Subject: Acme: what I would check first');
    expect(html).toContain('href="mailto:ada%40acme.example.test?subject=');
    expect(html).toContain('Only 2 observation(s) from the website.');
    expect(net.mails).toHaveLength(0);
  });

  it('sends mail 3 only on his POST, once, and marks the lead sent', async () => {
    const { lead, t, url } = await setup();
    expect((await postForm(url, { t, action: 'send' })).status).toBe(200);
    expect(net.mails).toHaveLength(1);
    expect(net.mails[0].to).toEqual([lead.email]);
    expect(net.mails[0].subject).toBe('Acme: what I would check first');
    expect(get(lead.id).status).toBe('sent');
    expect((await postForm(url, { t, action: 'send' })).status).toBe(409);
    expect(net.mails).toHaveLength(1);
  });

  it('refuses a POST with a wrong token or from another site', async () => {
    const { url } = await setup();
    expect((await postForm(url, { t: 'forged', action: 'send' })).status).toBe(404);
    const cross = await draftPost({ request: new Request(url, { method: 'POST', headers: { Origin: 'https://evil.example' }, body: new URLSearchParams({ action: 'send' }) }), env: env() as never });
    expect(cross.status).toBe(403);
    expect(net.mails).toHaveLength(0);
  });

  it('records "I sent it myself" and "call done" without sending', async () => {
    const { lead, t, url } = await setup();
    await postForm(url, { t, action: 'mark_sent' });
    expect(get(lead.id).status).toBe('sent');
    await postForm(url, { t, action: 'call_done' });
    expect(get(lead.id).status).toBe('call_done');
    expect(net.mails).toHaveLength(0);
  });
});

describe('GET /api/leads/export (CSV for the Google Sheet)', () => {
  const csv = (token?: string, over: Record<string, unknown> = {}) =>
    csvGet({ request: new Request(`${ORIGIN}/api/leads/export${token != null ? `?token=${token}` : ''}`), env: env(over) as never });

  it('answers 404 without the right token, also when none is configured', async () => {
    expect((await csv()).status).toBe(404);
    expect((await csv('wrong')).status).toBe(404);
    expect((await csv('', { LEADS_CSV_TOKEN: '' })).status).toBe(404);
  });

  it('lists the leads with the spec columns and a status column', async () => {
    insert({ company: '=HYPERLINK("http://evil.example")', status: 'booked', meeting_at: new Date(Date.now() + 86_400_000).toISOString() });
    const res = await csv('csv-token-test');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/csv');
    expect(res.headers.get('cache-control')).toContain('no-store');
    const [head, row] = (await res.text()).trim().split('\r\n');
    expect(head).toBe(CSV_COLUMNS.join(','));
    expect(head).toContain('Status');
    expect(row).toContain(`"'=HYPERLINK(""http://evil.example"")"`);
    expect(row).toContain(',booked,');
    expect(row).toContain('/api/leads/draft?id=');
  });
});
