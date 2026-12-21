// Reading the sources. Every page is someone else's text: it is read once from
// start to end, cut to a size, and only ever used as data.
import type { SourceFeed } from './sources.ts';

export interface Item {
  id: string;
  label: string;
  title: string;
  url: string;
  /** ISO day and time it was published. */
  at: string;
  summary: string;
  video: boolean;
}

const LIMITS = { feedMs: 12_000, feedBytes: 160_000, articleMs: 12_000, articleBytes: 400_000, articleChars: 6_000, perSource: 6 } as const;
const AGENT = 'Mozilla/5.0 (compatible; AI-Espresso/1.0; +https://wojciech.io/newsletter/)';

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '\u2014', ndash: '\u2013', hellip: '...',
  rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201D', ldquo: '\u201C',
};
const codePoint = (n: number): string => (n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : ' ');

/** Decodes each entity once; an unknown one becomes a space. */
export const decode = (s: string): string => s.replace(/&(#\d{1,7}|#x[0-9a-f]{1,6}|[a-z]{1,31});/gi, (_, name: string) => {
  const n = name.toLowerCase();
  if (n.startsWith('#x')) return codePoint(Number.parseInt(n.slice(2), 16));
  if (n.startsWith('#')) return codePoint(Number(n.slice(1)));
  return ENTITIES[n] ?? ' ';
});

export const textOf = (html: string): string => decode(html.replace(/<[^<>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

/** The first `max` bytes of an answer, so one long page cannot use up the run. */
async function readUpTo(res: Response, max: number): Promise<string> {
  if (!res.body) return '';
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let out = '';
  for (let read = 0; read < max;) {
    const { value, done } = await reader.read();
    if (done) return out + decoder.decode();
    read += value.length;
    out += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => {});
  return out;
}

async function get(url: string, ms: number, bytes: number): Promise<string> {
  const res = await fetch(url, { headers: { 'user-agent': AGENT, accept: 'text/html,application/xml;q=0.9,*/*;q=0.8' }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return readUpTo(res, bytes);
}

/** What stands between <name ...> and </name>, with a CDATA wrapper taken off. */
function inside(xml: string, name: string): string {
  let open = xml.indexOf(`<${name}`);
  // <link> and <linkset> start alike: the name ends at a space or at the bracket
  while (open >= 0 && !' \t\r\n>'.includes(xml.charAt(open + name.length + 1) || '-')) open = xml.indexOf(`<${name}`, open + 1);
  if (open < 0) return '';
  const from = xml.indexOf('>', open) + 1;
  const to = xml.indexOf(`</${name}>`, from);
  if (from === 0 || to < 0) return '';
  const body = xml.slice(from, to).trim();
  return body.startsWith('<![CDATA[') ? body.slice(9).replace(/\]\]>$/, '') : decode(body);
}

function linkOf(xml: string): string {
  const rss = textOf(inside(xml, 'link'));
  if (/^https?:/.test(rss)) return rss;
  const tags = Array.from(xml.matchAll(/<link\b[^<>]*>/gi), (m) => m[0]);
  const tag = tags.find((t) => /rel=["']alternate["']/i.test(t)) ?? tags.find((t) => !/\brel=/i.test(t));
  return decode(tag?.match(/href=["']([^"']+)["']/i)?.[1] ?? '');
}

/** https, on the feed's own domain or one the source names, without tracking. */
export function cleanUrl(raw: string, source: SourceFeed): string | null {
  let u: URL;
  try { u = new URL(raw.trim(), source.url); } catch { return null; }
  if (u.protocol === 'http:') u.protocol = 'https:';
  if (u.protocol !== 'https:' || u.username || u.port) return null;
  const site = (h: string) => h.replace(/^www\./, '');
  const own = site(new URL(source.url).hostname);
  // blog.hubspot.com may link to www.hubspot.com: the last two labels decide, except for the sources that name hosts
  const root = own.split('.').slice(-2).join('.');
  const host = site(u.hostname);
  if (host !== root && !host.endsWith(`.${root}`) && !(source.hosts ?? []).includes(host)) return null;
  for (const k of Array.from(u.searchParams.keys())) if (/^(utm_|ref$|source$|hs)/i.test(k)) u.searchParams.delete(k);
  u.hash = '';
  return u.href;
}

const idOf = (url: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < url.length; i++) h = Math.imul(h ^ url.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36).padStart(7, '0');
};

export function parseFeed(xml: string, source: SourceFeed): Item[] {
  const items: Item[] = [];
  const starts = Array.from(xml.matchAll(/<(?:item|entry)[\s>]/g), (m) => m.index);
  for (let i = 0; i < starts.length && items.length < LIMITS.perSource; i++) {
    const chunk = xml.slice(starts[i], starts[i + 1] ?? xml.length);
    const title = textOf(inside(chunk, 'title')).slice(0, 180);
    const url = cleanUrl(linkOf(chunk), source);
    const at = Date.parse(textOf(inside(chunk, 'pubDate') || inside(chunk, 'published') || inside(chunk, 'updated')));
    if (!title || !url || Number.isNaN(at)) continue;
    const words = textOf(inside(chunk, 'description') || inside(chunk, 'summary') || inside(chunk, 'media:description') || inside(chunk, 'content'));
    items.push({ id: idOf(url), label: source.label, title, url, at: new Date(at).toISOString(), summary: words.slice(0, 280), video: source.kind === 'youtube' });
  }
  return items;
}

/** Anthropic has no feed: its news page prints a day, then the links of that story. */
export function parseAnthropicNews(html: string, source: SourceFeed): Item[] {
  const items = new Map<string, Item>();
  for (const m of html.matchAll(/<a\b[^<>]*href="(\/news\/[a-z0-9-]+)"[^<>]*>(?:<span[^<>]*>)*<h\d[^<>]*>([^<>]+)<\/h\d>/g)) {
    const url = cleanUrl(m[1], source);
    if (!url || items.has(url)) continue;
    const before = html.slice(Math.max(0, m.index - 6_000), m.index);
    const around = [before.match(/<time[^<>]*>([A-Z][a-z]{2} \d{1,2}, \d{4})<\/time>(?![\s\S]*<time)/)?.[1], html.slice(m.index, m.index + 3_000).match(/<time[^<>]*>([A-Z][a-z]{2} \d{1,2}, \d{4})<\/time>/)?.[1]];
    // A card prints its day before the headline, a list row after it: the header's own mark tells them apart.
    const day = /<\/time><\/header>(?:<a\b[^<>]*>(?:<img[^<>]*>)?(?:<\/a>)?)*$/.test(before) ? around[0] : around[1] ?? around[0];
    const at = Date.parse(`${day ?? ''} 12:00 UTC`);
    if (Number.isNaN(at)) continue;
    const body = html.slice(m.index, m.index + 3_000).match(/<p[^<>]*>([^<>]{30,})<\/p>/)?.[1] ?? '';
    items.set(url, { id: idOf(url), label: source.label, title: textOf(m[2]), url, at: new Date(at).toISOString(), summary: textOf(body).slice(0, 280), video: false });
    if (items.size >= LIMITS.perSource) break;
  }
  return Array.from(items.values());
}

export async function readSource(source: SourceFeed): Promise<Item[]> {
  const anthropic = source.kind === 'anthropic-news';
  const page = await get(source.url, LIMITS.feedMs, anthropic ? LIMITS.articleBytes : LIMITS.feedBytes);
  return anthropic ? parseAnthropicNews(page, source) : parseFeed(page, source);
}

/** Fresh first, nothing already used, nothing from the future. A thin day looks further back. */
export function fresh(items: Item[], now: Date, used: ReadonlySet<string>, max = 90): Item[] {
  const unique = Array.from(new Map(items.map((i) => [i.url, i])).values())
    .filter((i) => !used.has(i.url) && Date.parse(i.at) <= now.getTime() + 3_600_000)
    .sort((a, b) => b.at.localeCompare(a.at));
  const since = (hours: number) => unique.filter((i) => Date.parse(i.at) >= now.getTime() - hours * 3_600_000);
  // Monday looks back over the weekend to Friday morning.
  const usual = now.getUTCDay() === 1 ? 78 : 36;
  for (const hours of [usual, usual * 2, 168]) {
    const list = since(hours);
    if (list.filter((i) => !i.video).length >= 15 || hours === 168) return list.slice(0, max);
  }
  return [];
}

const INVISIBLE = ['script', 'style', 'noscript', 'svg', 'template', 'iframe', 'nav', 'footer', 'header', 'form', 'aside'];

/** The words of an article, without the page around it. */
export function articleText(html: string): string {
  const lower = html.toLowerCase();
  let out = '';
  let at = 0;
  // one pass over the tags that hide text: each is cut out with what it holds
  const open = new RegExp(`<!--|<(${INVISIBLE.join('|')})[\\s>]`, 'g');
  for (;;) {
    open.lastIndex = at;
    const m = open.exec(lower);
    if (!m) { out += html.slice(at); break; }
    out += `${html.slice(at, m.index)} `;
    const close = m[1] ? `</${m[1]}` : '-->';
    const end = lower.indexOf(close, m.index + 4);
    // a page cut inside a style or script has no words left; any other tag that never closes hides nothing
    if (end < 0 && /^(?:style|script)$/.test(m[1] ?? '')) break;
    const after = html.indexOf('>', end < 0 ? m.index : end);
    if (after < 0) break;
    at = after + 1;
  }
  const main = out.search(/<(?:article|main)[\s>]/i);
  return textOf(main >= 0 ? out.slice(main) : out).slice(0, LIMITS.articleChars);
}

export async function readArticle(url: string): Promise<string> {
  return articleText(await get(url, LIMITS.articleMs, LIMITS.articleBytes));
}
