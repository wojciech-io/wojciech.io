import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEAD_MAGNETS } from '../../../src/data/leadMagnets.ts';
import { issueEmail } from '../../subscribe/src/email/issue.ts';
import { planFor } from '../src/clock.ts';
import { articleText, cleanUrl, fresh, parseAnthropicNews, parseFeed, type Item } from '../src/feeds.ts';
import { changes, readers, type Contact } from '../src/list.ts';
import { RESOURCES } from '../src/resources.ts';
import { connectFor } from '../src/connect.ts';
import { answersOf } from '../../../src/lib/connect';
import { CONNECT_URL } from '../../subscribe/src/email/connect.ts';
import { OWNER, mailsOf, reportOf, send } from '../src/send.ts';
import { MAX_ATTEMPTS, figures, readChoice, readIssues, strangers, writeIssues, type Material } from '../src/write.ts';

const source = { label: 'Maker', url: 'https://blog.maker.com/feed/' };
const item = (id: string, o: Partial<Item> = {}): Item => ({ id, label: 'Maker', title: `Story ${id}`, url: `https://maker.com/${id}`, at: '2026-12-18T10:00:00.000Z', summary: 'Costs $5 a month.', video: false, ...o });
const materials: Material[] = ['a', 'b', 'c'].map((id) => ({ ...item(id), text: 'The plan costs $5 a month and runs 28x faster.' }));
const story = (id: string, summary = 'The plan costs $5.') => ({ id, topic: 'pricing', title: `Plan ${id} has a price`, summary });
const answer = (change: (e: Record<string, any>) => void = () => {}) => {
  const one = () => { const e: Record<string, any> = { title: 'A plan with a *price*', preheader: 'What it costs.', lead: { ...story('a'), take: 'I would wait.' }, signals: [story('b'), story('c')], watch: null }; change(e); return e; };
  return { en: one(), pl: one() };
};
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const SECRET = 'x'.repeat(32);

describe('the clock', () => {
  it('lets one of the two schedules through, in winter and in summer', () => {
    expect(planFor(Date.parse('2026-12-21T05:30:00Z'))).toBeNull();
    expect(planFor(Date.parse('2026-12-21T06:30:00Z'))).toEqual({ date: '2026-12-21', sendAt: Date.parse('2026-12-21T07:00:00Z') });
    expect(planFor(Date.parse('2027-07-01T05:30:00Z'))?.date).toBe('2027-07-01');
    expect(planFor(Date.parse('2027-07-01T06:30:00Z'))).toBeNull();
  });
});

describe('the sources', () => {
  it('reads RSS and Atom', () => {
    const rss = '<rss><item><title><![CDATA[A &amp; B]]></title><link>http://maker.com/x?utm_source=rss</link><pubDate>Fri, 18 Dec 2026 10:00:00 GMT</pubDate><description>&lt;p&gt;Words&lt;/p&gt;</description></item></rss>';
    expect(parseFeed(rss, source)[0]).toMatchObject({ title: 'A & B', url: 'https://maker.com/x', summary: 'Words' });
    const atom = '<feed><entry><title>T</title><link rel="alternate" href="https://maker.com/y"/><published>2026-12-18T10:00:00Z</published></entry></feed>';
    expect(parseFeed(atom, source)[0].url).toBe('https://maker.com/y');
    const alike = '<rss><item><titles>No</titles><title type="text">Yes</title><link>https://maker.com/z</link><pubDate>Fri, 18 Dec 2026 10:00:00 GMT</pubDate></item></rss>';
    expect(parseFeed(alike, source)[0].title).toBe('Yes');
  });
  it('reads the Anthropic news page', () => {
    const html = '<header><time>Dec 10, 2026</time></header><a class="c" href="/news/one"><h3 class="h">One</h3><p>A sentence long enough to count as words.</p></a>';
    expect(parseAnthropicNews(html, { label: 'Anthropic', url: 'https://www.anthropic.com/news' })[0]).toMatchObject({ title: 'One', at: '2026-12-10T12:00:00.000Z' });
  });
  it('keeps to the domain of the source', () => {
    expect(cleanUrl('https://evil.example/x', source)).toBeNull();
    expect(cleanUrl('https://notmaker.com/x', source)).toBeNull();
    expect(cleanUrl('javascript:alert(1)', source)).toBeNull();
  });
  it('leaves out what was sent and what is old', () => {
    const now = new Date('2026-12-18T12:00:00Z');
    expect(fresh([item('a'), item('b'), item('old', { at: '2026-11-01T00:00:00.000Z' })], now, new Set(['https://maker.com/a'])).map((i) => i.id)).toEqual(['b']);
  });
  it('takes the words of an article and leaves the page around it', () => {
    expect(articleText('<nav>Menu</nav><main><style>a{}</style><p>Real&nbsp;words</p><script>x()</script></main><footer>Foot</footer>')).toBe('Real words');
    expect(articleText('<p>Before</p><style>.cut{')).toBe('Before');
  });
});

describe('the words', () => {
  it('reads figures the same way in both languages', () => {
    expect(figures('1,000 and 1 000 and 4,5')).toEqual(['1000', '1000', '4.5']);
    expect(strangers('28 razy szybciej za 4,5 USD', '28x faster at $4.50')).toEqual([]);
    expect(strangers('37% taniej', 'three of five')).toEqual(['37']);
  });
  it('keeps only stories from the list', () => {
    const list = ['a', 'b', 'c', 'd'].map((i) => item(i));
    expect(readChoice({ lead: 'zzz', signals: ['a', 'a', 'b', 'c'], spare: ['d'], watch: 'a' }, list)).toEqual({ lead: 'a', signals: ['b', 'c', 'd'], spare: [], watch: null });
    expect(() => readChoice({ lead: 'a', signals: [] }, list)).toThrow(/needs 3/);
  });
  it('passes a clean answer and puts the links under it itself', () => {
    const v = readIssues(answer(), '2026-12-21', materials, null);
    expect(v.ok && v.issues.pl.lead.source).toEqual({ label: 'Maker', url: 'https://maker.com/a' });
  });
  it.each([
    ['a figure the article lacks', (e: any) => { e.signals[0].summary = 'It costs $7.'; }, /figures/],
    ['a story nobody gave it', (e: any) => { e.signals[0].id = 'zzz'; }, /not given/],
    ['a dash', (e: any) => { e.lead.summary = 'Cheap \u2014 and fast.'; }, /dash/],
    ['an empty word', (e: any) => { e.lead.summary = 'A seamless plan.'; }, /empty words/],
    ['another lead', (e: any) => { [e.lead.id, e.signals[0].id] = ['b', 'a']; }, /lead must be a/],
    ['a zero-width space in the preview line', (e: any) => { e.preheader = 'Cena spad\u0142a, a\u200Bw API pojawi\u0142 si\u0119 limit.'; }, /preheader: holds an invisible character/],
    ['a hyphen standing in for a dash', (e: any) => { e.lead.summary = 'Cheap - and fast.'; }, /holds a dash/],
    ['an asterisk outside the title', (e: any) => { e.preheader = 'It is *cheap* now.'; }, /preheader: holds an asterisk/],
    ['two marked words in the title', (e: any) => { e.title = 'A *plan* with a *price*'; }, /title: holds an asterisk/],
  ])('sends back %s', (_, change, why) => {
    const v = readIssues(answer(change), '2026-12-21', materials, null);
    expect(v.ok ? '' : v.wrong).toMatch(why);
  });
  it('turns no-break and doubled spaces into plain ones, so the preview line reads as written', () => {
    const v = readIssues(answer((e) => { e.preheader = 'Cena spad\u0142a,\u00A0 a\u00A0w   API.'; }), '2026-12-21', materials, null);
    expect(v.ok && issueEmail(v.issues.pl).preheader).toBe('Cena spad\u0142a, a w API.');
  });
  it('counts an answer it cannot read as an attempt, and says what was wrong', async () => {
    expect(MAX_ATTEMPTS).toBe(3);
    const create = vi.fn().mockResolvedValue({ stop_reason: 'max_tokens', content: [] });
    expect(await writeIssues({ create }, '2026-12-21', materials, null, 'a dash')).toEqual({ ok: false, wrong: 'the answer was cut off' });
    expect(JSON.stringify(create.mock.calls[0][0])).toContain('could not be sent: a dash');
  });
});

describe('the list and the mail', () => {
  const all: Contact[] = [{ id: id(1), email: 'en@example.com', unsubscribed: false }, { id: id(2), email: 'pl@example.com', unsubscribed: false }, { id: id(3), email: 'gone@example.com', unsubscribed: true }];
  const verdict = readIssues(answer(), '2026-12-21', materials, null);
  if (!verdict.ok) throw new Error(verdict.wrong);
  const { en, pl } = verdict.issues;
  afterEach(() => vi.unstubAllGlobals());

  it('leaves out who unsubscribed and splits the languages', () => {
    expect(readers(all, 'PL@example.com\n').map((r) => [r.email, r.lang])).toEqual([['en@example.com', 'en'], ['pl@example.com', 'pl']]);
  });
  it('tells who joined and who left', () => {
    expect(changes(all, [id(1), id(3), id(4)])).toEqual({ active: 2, joined: ['pl@example.com'], left: ['gone@example.com'], removed: 1 });
    expect(changes(all, null).joined).toEqual([]);
  });
  it('sends a trial to the owner and nobody else', async () => {
    const mails = await mailsOf(pl, {});
    expect(mails.map((m) => m.to)).toEqual([[OWNER]]);
    expect(mails[0].html).not.toContain('{{');
  });
  it('gives every reader their own signed way out, or sends nothing', async () => {
    const list = readers(all, 'pl@example.com');
    const [mail, ...rest] = await mailsOf(en, { AI_ESPRESSO_UNSUBSCRIBE_SECRET: SECRET }, list);
    expect(rest).toEqual([]);
    expect(mail.to).toEqual(['en@example.com']);
    expect(mail.headers?.['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
    expect(mail.html).toContain(`token=v1.${id(1)}.`);
    await expect(mailsOf(en, {}, list)).rejects.toThrow(/AI_ESPRESSO_UNSUBSCRIBE_SECRET/);
  });
  it('gives Resend one key per edition, so a repeat sends nothing twice', async () => {
    const call = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', call);
    expect(await send('key', await mailsOf(pl, {}), 'espresso/2026-12-21/pl')).toBe(1);
    expect(call.mock.calls[0][1].headers['idempotency-key']).toBe('espresso/2026-12-21/pl/0');
    await expect(send(undefined, [], 'k')).rejects.toThrow(/RESEND_API_KEY/);
  });
  it('tells the owner plainly that nothing went out', () => {
    const note = reportOf({ date: '2026-12-21', mode: 'live', sent: {}, problem: 'RESEND_API_KEY is missing' });
    expect(note.to).toEqual([OWNER]);
    expect(note.subject).toContain('nie wyszło');
  });
});

describe('the standing resources', () => {
  const root = join(__dirname, '../../..');
  /** A page of the site or a file under public/, as the address names it; the Polish pages share the English routes. */
  const exists = (path: string): boolean => {
    if (existsSync(join(root, 'public', path))) return true;
    const slug = path.match(/^\/resources\/([^/]+)\/$/)?.[1];
    if (slug) return LEAD_MAGNETS.some((m) => m.slug === slug);
    const page = path.replace(/^\/pl(?=\/)/, '').replace(/\/$/, '');
    return ['src/pages', 'src/pages/[locale]'].some((dir) => existsSync(join(root, dir, `${page}.astro`)) || existsSync(join(root, dir, page, 'index.astro')));
  };
  it.each(RESOURCES.flatMap((r) => (['en', 'pl'] as const).map((lang) => [r.topic, lang, r.url[lang]] as const)))('%s (%s) opens a page or file that exists', (_topic, _lang, url) => {
    const u = new URL(url);
    expect(u.origin).toBe('https://wojciech.io');
    expect(exists(u.pathname), url).toBe(true);
  });
});

describe('the banner of the model ranking', () => {
  const root = join(__dirname, '../../..');
  const weeks = ['2027-01-06', '2027-01-13', '2027-01-20', '2027-01-27'];
  it('stands in one issue a week, and three of them take turns', () => {
    expect(weeks.map((d) => connectFor('pl', d)?.banner)).toEqual(['pad', 'photos', 'copy', 'pad']);
    expect(connectFor('en', '2026-12-30')?.banner).toBe('copy');
    for (const d of ['2027-01-04', '2027-01-05', '2027-01-07', '2027-01-08']) expect(connectFor('en', d), d).toBeUndefined();
  });
  it('gives the answers of the ranking, written the way of the language', () => {
    const { a, c } = answersOf();
    expect(connectFor('en', weeks[1])).toMatchObject({ banner: 'photos', model: a.name, maker: a.maker, price: a.amount });
    expect(connectFor('pl', weeks[2])).toMatchObject({ banner: 'copy', model: c.name, points: c.pts, price: c.amount.replace('.', ',') });
  });
  it('is in the mail with its picture and a tracked link, and in no other issue', () => {
    for (const date of weeks) for (const lang of ['en', 'pl'] as const) {
      const v = readIssues(answer(), date, materials, null);
      if (!v.ok) throw new Error(v.wrong);
      const { html, text } = issueEmail(v.issues[lang]);
      const src = html.match(/espresso\/(connect-[a-z-]+\.jpg)/)![1];
      expect(existsSync(join(root, 'public/images/email/espresso', src)), src).toBe(true);
      expect(html).toContain(`${CONNECT_URL[lang]}?utm_source=ai_espresso`);
      expect(text).toContain(CONNECT_URL[lang]);
      expect(Buffer.byteLength(html)).toBeLessThan(102 * 1024);
    }
    const other = readIssues(answer(), '2026-12-21', materials, null);
    expect(other.ok && issueEmail(other.issues.en).html).not.toContain('models/connect');
  });
});
