import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmationEmail } from '../src/email/confirmation';
import { welcomeEmail } from '../src/email/welcome';
import { issueEmail, markOf, parseIssue, PREFERENCES_URL, UNSUBSCRIBE_URL } from '../src/email/issue';
import { safeUrl, tracked, BOOKING } from '../src/email/frame';
import { MARKS } from '../src/email/marks';
import { topicOf } from '../src/email/topics';
import { onRequestPost as subscribe } from '../functions/api/subscribe';
import { onRequestGet as confirm } from '../functions/api/confirm';
import { wayOut, UNSUBSCRIBE_MAILTO } from '../functions/_utils/unsubscribe';

// The AI Espresso mails: the confirmation, the welcome note and the issue share one frame (src/email/frame.ts).
// These tests hold what a reader and a mail program rely on: every picture exists and has its size and alt text, every
// mail has a plain part and a way out, the copy rules of the site hold, and the functions send what the templates make.

const sample = (lang: 'en' | 'pl') => JSON.parse(readFileSync(join(__dirname, `../src/email/samples/2026-12-04.${lang}.json`), 'utf8'));
const confirmation = confirmationEmail({ email: 'reader@example.com', confirmUrl: 'https://subscribe.wojciech.io/api/confirm?token=00000000-0000-4000-8000-000000000000' });
const welcome = welcomeEmail({ email: 'reader@example.com', unsubscribeUrl: UNSUBSCRIBE_MAILTO });
const issues = { en: issueEmail(parseIssue(sample('en'))), pl: issueEmail(parseIssue(sample('pl'))) };
const all = { confirmation, welcome, 'issue en': issues.en, 'issue pl': issues.pl };
const ASSET_ROOT = join(__dirname, '../../../public');

describe('every AI Espresso mail', () => {
  for (const [name, mail] of Object.entries(all)) {
    describe(name, () => {
      it('has a subject, a preheader, an HTML part and a plain part', () => {
        expect(mail.subject.length).toBeGreaterThan(5);
        expect(mail.html).toMatch(/^<!doctype html>/);
        expect(mail.html).toContain(mail.preheader.replace(/'/g, '&#39;').slice(0, 20));
        expect(mail.text.length).toBeGreaterThan(200);
        expect(mail.text).not.toMatch(/<[a-z]/i);
      });

      it('stays under the size where Gmail cuts a mail', () => {
        expect(Buffer.byteLength(mail.html)).toBeLessThan(102 * 1024);
      });

      it('gives every picture a size and alt text; our pictures are in public/, the others are the podcast cover and the video thumbnail', () => {
        const imgs = [...mail.html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
        expect(imgs.length).toBeGreaterThan(2);
        for (const img of imgs) {
          expect(img, img).toMatch(/ width="\d+"/);
          expect(img, img).toMatch(/ height="\d+"/);
          expect(img, img).toMatch(/ alt="[^"]*"/);
          const src = img.match(/src="([^"]+)"/)![1];
          if (/^https:\/\/(image-cdn-[a-z]+\.spotifycdn\.com\/image\/|i\.ytimg\.com\/vi\/)/.test(src)) continue;
          expect(src, src).toMatch(/^https:\/\/wojciech\.io\/images\/email\//);
          expect(existsSync(join(ASSET_ROOT, src.replace('https://wojciech.io', '').split('?')[0])), src).toBe(true);
        }
      });

      it('keeps the copy rules: no dashes in the words, no arrow on a button', () => {
        const words = mail.html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, ' ');
        expect(words).not.toMatch(/[\u2014\u2013]/);
        expect(mail.text).not.toMatch(/[\u2014\u2013]/);
        for (const b of mail.html.matchAll(/<a [^>]*class="b[lkow]"[^>]*>([^<]*)<\/a>/g)) expect(b[1]).not.toMatch(/&#8599;|&#8594;|[\u2192\u2197]/);
      });

      it('has dark colours and the phone widths, and loads the typeface from the site', () => {
        expect(mail.html).toContain('prefers-color-scheme:dark');
        expect(mail.html).toContain('max-width:620px');
        expect(mail.html).toContain('https://wojciech.io/images/email/espresso/fonts/wojciech-io-500.woff2');
        expect(existsSync(join(ASSET_ROOT, 'images/email/espresso/fonts/wojciech-io-500.woff2'))).toBe(true);
      });

      it('prints no postal address', () => {
        expect(mail.html + mail.text).not.toMatch(/\b\d{2}-\d{3}\b|\bul\.\s|\bstreet\b/i);
      });
    });
  }
});

describe('the confirmation', () => {
  it('and the welcome note carry the title in the head picture, as the only heading of level one', () => {
    for (const [mail, src, title] of [[confirmation, 'head-confirm.jpg', 'Confirm your subscription'], [welcome, 'head-welcome.jpg', 'You’re in']] as const) {
      expect(mail.html.match(/<h1\b/g)).toHaveLength(1);
      expect(mail.html).toMatch(new RegExp(`<h1[^>]*><img src="[^"]*${src}(?:\\?v=\\d+)?"[^>]*alt="${title}"`));
    }
  });

  it('has one button with the confirm link and says how long it works', () => {
    expect(confirmation.html.match(/class="bl"/g)).toHaveLength(2); // the cell and the link of one button
    expect(confirmation.html).toContain('https://subscribe.wojciech.io/api/confirm?token=00000000-0000-4000-8000-000000000000');
    expect(confirmation.text).toContain('24 hours');
    expect(confirmation.html).toContain('reader@example.com');
  });

  it('escapes what the reader typed', () => {
    const mail = confirmationEmail({ email: '<b>x</b>@example.com', confirmUrl: 'https://subscribe.wojciech.io/api/confirm?token=t' });
    expect(mail.html).not.toContain('<b>x</b>');
    expect(mail.html).toContain('&lt;b&gt;x&lt;/b&gt;');
  });
});

describe('the welcome note and the issue', () => {
  it('offer the podcast and a call with Wojciech, and the photo once', () => {
    for (const mail of [welcome, issues.en, issues.pl]) {
      expect(mail.html).toContain('https://open.spotify.com/');
      expect(mail.html).toContain(BOOKING);
      expect(mail.html.match(/avatar-2026\.png/g)).toHaveLength(1);
    }
    expect(issues.en.html).toContain('https://open.spotify.com/episode/2dnyy7kF4o1drcAc66Zvcl');
    expect(issues.en.html).toContain('https://image-cdn-fa.spotifycdn.com/image/ab6765630000ba8ad29354a373a33ea90e7fb5b8');
    expect(issues.en.html).toContain('https://i.ytimg.com/vi/2q3hhDDmgpQ/maxresdefault.jpg');
    expect(welcome.html).toContain('ab6765630000ba8a2f2acaaae8fb37c3e08f860e');
  });

  it('carry the way out the sender fills in', () => {
    for (const mail of [issues.en, issues.pl]) {
      expect(mail.html).toContain(UNSUBSCRIBE_URL);
      expect(mail.html).toContain(PREFERENCES_URL);
      expect(mail.text).toContain(UNSUBSCRIBE_URL);
    }
    expect(welcome.html).toContain(UNSUBSCRIBE_MAILTO);
  });
});

describe('the issue', () => {
  it('puts the campaign on links to the site and the booking page, and on no other link', () => {
    expect(tracked('https://wojciech.io/newsletter/', 'c', 'x')).toBe('https://wojciech.io/newsletter/?utm_source=ai_espresso&utm_medium=email&utm_campaign=c&utm_content=x');
    expect(tracked(`${BOOKING}?a=1#t`, 'c', 'x')).toBe(`${BOOKING}?a=1&utm_source=ai_espresso&utm_medium=email&utm_campaign=c&utm_content=x#t`);
    expect(tracked('https://openai.com/index/x', 'c', 'x')).toBe('https://openai.com/index/x');
    expect(issues.en.html).toContain('utm_campaign=ai_espresso_2026_12_04');
    expect(issues.en.html).not.toMatch(/openai\.com[^"]*utm_/);
  });

  it('keeps the do-not list of DESIGN.md: no accent bar down a box, no icons as bullets', () => {
    for (const mail of Object.values(all)) {
      expect(mail.html).not.toMatch(/border-left:\s*\d+px solid/);
      expect(mail.html).not.toContain('tick.png');
    }
    expect(issues.en.html.match(/cut-[a-z0-9]+\.jpg/g)).toHaveLength(4);
  });

  it('heads the issue with the lead company and the day of the month', () => {
    expect(issues.en.html).toContain('hero-openai.jpg');
    expect(issues.en.html).toContain('day-4.jpg');
    expect(issues.pl.html).toContain('4 grudnia 2026');
  });

  it('picks the picture of a story by its own mark, then by its source, then by its topic', () => {
    expect(markOf({ topic: 'crm', mark: 'anthropic', source: { label: 'x', url: 'https://openai.com/x' } })).toBe('anthropic');
    expect(markOf({ topic: 'crm', source: { label: 'x', url: 'https://www.openai.com/x' } })).toBe('openai');
    expect(markOf({ topic: 'crm', source: { label: 'x', url: 'https://blog.google/x' } })).toBe('google');
    expect(markOf({ topic: 'data', source: { label: 'x', url: 'https://www.databricks.com/x' } })).toBe('data');
    expect(markOf({ topic: 'nothing', mark: 'nobody', source: { label: 'x', url: 'https://example.com/' } })).toBe('espresso');
    expect(topicOf('nothing')).toBe('espresso');
    for (const id of Object.keys(MARKS)) {
      expect(existsSync(join(ASSET_ROOT, `images/email/espresso/hero-${id}.jpg`)), id).toBe(true);
      expect(existsSync(join(ASSET_ROOT, `images/email/espresso/icon-${id}.jpg`)), id).toBe(true);
      expect(existsSync(join(ASSET_ROOT, `images/email/espresso/cut-${id}.jpg`)), id).toBe(true);
    }
    for (let d = 1; d <= 31; d++) expect(existsSync(join(ASSET_ROOT, `images/email/espresso/day-${d}.jpg`))).toBe(true);
  });

  it('stops a bad record before it becomes a mail, and says where', () => {
    const bad = (patch: Record<string, unknown>) => () => parseIssue({ ...sample('en'), ...patch });
    expect(bad({ lang: 'de' })).toThrow(/issue\.lang/);
    expect(bad({ date: '4 Dec' })).toThrow(/issue\.date/);
    expect(bad({ title: 'One \u2014 two' })).toThrow(/issue\.title: holds a dash/);
    expect(bad({ intro: 'Go \u2192 there' })).toThrow(/issue\.intro: holds an arrow/);
    expect(bad({ signals: [sample('en').signals[0]] })).toThrow(/2 to 5/);
    expect(bad({ lead: { ...sample('en').lead, source: { label: 'x', url: 'http://example.com' } } })).toThrow(/lead\.source\.url/);
    expect(bad({ podcast: { title: 'x', url: 'javascript:alert(1)' } })).toThrow(/podcast\.url/);
    expect(bad({ podcast: { title: 'x', url: 'https://open.spotify.com/x', cover: 'https://example.com/a.jpg' } })).toThrow(/podcast\.cover/);
    // what a reader cannot see or a program prints as it stands
    expect(bad({ preheader: 'Cheap, a\u200Bw API' })).toThrow(/issue\.preheader: holds an invisible character/);
    expect(bad({ preheader: 'Cheap - and fast' })).toThrow(/issue\.preheader: holds a dash/);
    expect(bad({ preheader: 'It is *cheap* now' })).toThrow(/issue\.preheader: holds an asterisk/);
    expect(bad({ title: 'A *plan* with a *price*' })).toThrow(/issue\.title: holds an asterisk/);
    // a flag with two hyphens is not a dash
    expect(bad({ preheader: 'Run claude --resume to pick up' })).not.toThrow();
  });

  it('turns no-break spaces into plain ones and ends the lead headline in one mark, not two', () => {
    const mail = (lead: Record<string, unknown>, extra: Record<string, unknown> = {}) => issueEmail(parseIssue({ ...sample('pl'), ...extra, lead: { ...sample('pl').lead, ...lead } }));
    expect(mail({ title: 'Plan dost\u0119pny w API' }).html).toContain('API.</b>');
    expect(mail({ title: 'Czy plan jest w API?' }).html).toContain('API?</b>');
    expect(mail({ title: 'Plan dost\u0119pny w API.' }).html).not.toContain('..');
    const m = mail({}, { preheader: 'Cena spad\u0142a, a\u00A0w\u00A0API' });
    expect(m.preheader).toBe('Cena spad\u0142a, a w API');
    expect(m.html).toContain('Cena spad\u0142a, a w API');
  });

  it('lets only https, mailto and the two placeholders into a link', () => {
    expect(safeUrl('javascript:alert(1)')).toBe('#');
    expect(safeUrl('http://example.com')).toBe('#');
    expect(safeUrl('{{UNSUBSCRIBE_URL}}')).toBe('{{UNSUBSCRIBE_URL}}');
    expect(safeUrl('mailto:hello@wojciech.io')).toBe('mailto:hello@wojciech.io');
  });
});

// --- the functions that send the confirmation and the welcome note -------------------------------------------------------

const kv = () => {
  const m = new Map<string, string>();
  return { m, get: async (k: string) => m.get(k) ?? null, put: async (k: string, v: string) => { m.set(k, v); }, delete: async (k: string) => { m.delete(k); } } as unknown as KVNamespace & { m: Map<string, string> };
};
const CONTACT = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
let mails: Array<Record<string, unknown> & { headers?: Record<string, string> }>;

beforeEach(() => {
  mails = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    if (url.startsWith('https://api.resend.com/contacts/')) return new Response('{}', { status: 404 });
    if (url === 'https://api.resend.com/contacts') return new Response(JSON.stringify({ id: CONTACT }), { status: 200 });
    mails.push(JSON.parse(String(init.body)));
    return new Response('{}', { status: 200 });
  }));
});
afterEach(() => vi.unstubAllGlobals());

const signUp = (env: Record<string, unknown>) => subscribe({
  request: new Request('https://subscribe.wojciech.io/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' }, body: JSON.stringify({ email: 'Reader@Example.com', consent: true }) }),
  env: env as never,
});

describe('an issue of bets', () => {
  const raw = (lang: 'en' | 'pl') => JSON.parse(readFileSync(join(__dirname, `../src/email/samples/2026-12-30.${lang}.json`), 'utf8'));
  it.each(['en', 'pl'] as const)('shows how sure each bet is, a key that exists and one way to the encyclopedia (%s)', (lang) => {
    const { html, text } = issueEmail(parseIssue(raw(lang)));
    for (const s of raw(lang).signals) expect(text).toMatch(new RegExp(`${s.bet.odds} (?:na|out of) 100: `));
    const pictures = [...html.matchAll(/images\/email\/espresso\/([\w-]+\.(?:jpg|png))/g)].map((m) => m[1]);
    expect(pictures.filter((f) => f.startsWith('bet-'))).toHaveLength(3);
    for (const f of pictures) expect(existsSync(join(ASSET_ROOT, 'images/email/espresso', f)), f).toBe(true);
    expect(html).toContain('/models/connect/');
  });
  it('refuses odds and pictures it cannot show', () => {
    const first = (bet: unknown) => () => parseIssue({ ...raw('en'), signals: raw('en').signals.map((s: object, i: number) => (i ? s : { ...s, bet })) });
    expect(first({ odds: 100, key: 'car' })).toThrow('odds');
    expect(first({ odds: 75, key: 'moon' })).toThrow('no picture');
    expect(() => parseIssue({ ...raw('en'), head: 'moon' })).toThrow('no picture');
  });
});

describe('the subscribe and confirm functions', () => {
  it('send the confirmation with its plain part and a reply address', async () => {
    const env = { SUBSCRIBE_KV: kv(), RESEND_API_KEY: 'k' };
    expect((await signUp(env)).status).toBe(200);
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({ to: ['reader@example.com'], reply_to: 'hello@wojciech.io', subject: 'Confirm your AI Espresso subscription' });
    expect(String(mails[0].text)).toContain('https://subscribe.wojciech.io/api/confirm?token=');
    expect(String(mails[0].html)).toContain('head-confirm.jpg');
  });

  it('send the welcome note with a mailto way out when no signing secret is set', async () => {
    const env = { SUBSCRIBE_KV: kv(), RESEND_API_KEY: 'k' };
    await signUp(env);
    const token = [...env.SUBSCRIBE_KV.m.keys()].find((k) => k.startsWith('pending:'))!.split(':')[1];
    const res = await confirm({ request: new Request(`https://subscribe.wojciech.io/api/confirm?token=${token}`), env: env as never });
    expect(res.status).toBe(302);
    const welcomeMail = mails[1];
    expect(welcomeMail).toMatchObject({ reply_to: 'hello@wojciech.io', subject: 'You’re in. Thanks for confirming.' });
    expect(welcomeMail.headers).toEqual({ 'List-Unsubscribe': `<${UNSUBSCRIBE_MAILTO}>` });
    expect(String(welcomeMail.text)).toContain(UNSUBSCRIBE_MAILTO);
  });

  it('send the welcome note with a signed one-click way out when the secret is set', async () => {
    const secret = 'x'.repeat(40);
    const env = { SUBSCRIBE_KV: kv(), RESEND_API_KEY: 'k', AI_ESPRESSO_UNSUBSCRIBE_SECRET: secret };
    await signUp(env);
    const token = [...env.SUBSCRIBE_KV.m.keys()].find((k) => k.startsWith('pending:'))!.split(':')[1];
    await confirm({ request: new Request(`https://subscribe.wojciech.io/api/confirm?token=${token}`), env: env as never });
    const mac = createHmac('sha256', secret).update(`ai-espresso-unsubscribe:v1:${CONTACT}`).digest('hex');
    const link = `https://ai-espresso-assets.pages.dev/api/unsubscribe?token=v1.${CONTACT}.${mac}`;
    expect(mails[1].headers).toEqual({ 'List-Unsubscribe': `<${link}>, <${UNSUBSCRIBE_MAILTO}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' });
    expect(String(mails[1].html)).toContain(link.replace(/&/g, '&amp;'));
    expect(String(mails[1].html)).toContain('/api/preferences?token=v1.');
  });

  it('falls back to mailto for a short secret or a contact id that is not a UUID', async () => {
    expect((await wayOut({ AI_ESPRESSO_UNSUBSCRIBE_SECRET: 'short' }, CONTACT)).unsubscribeUrl).toBe(UNSUBSCRIBE_MAILTO);
    expect((await wayOut({ AI_ESPRESSO_UNSUBSCRIBE_SECRET: 'x'.repeat(40) }, 'not-a-uuid')).unsubscribeUrl).toBe(UNSUBSCRIBE_MAILTO);
  });
});
