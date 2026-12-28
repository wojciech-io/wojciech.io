/**
 * Puts the pages of /revolution/ on their addresses on the main domain: dist/revolution/about.html becomes
 * dist/about/index.html, dist/revolution/pl/about.html becomes dist/pl/about/index.html.
 *
 * Runs after the language build and the asset versioning, on their output, and replaces what Astro wrote to
 * the same address. Assets stay under /revolution/. The preview copies stay in dist for the tests and the
 * demos; on the live site _redirects sends their addresses here.
 *
 * To go back to the previous site, remove `mountNewSite()` from astro.config.mjs.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { NOTE_PUBLISHED, NOTES_CHANGED, ROOT_DESCRIPTIONS, ROOT_TITLES, STACK_CHANGED } from '../data/rootSeo';
import { PREVIEW_LOCALES, TRANSLATED_PAGES, type PreviewLocale } from '../data/revolution-i18n/locales';
import { hreflangToOgLocale } from '../data/locales';
import { PINTEREST_DOMAIN_VERIFY, SITE as SITE_DATA, personName, titleWithSite } from '../data/site';
import { espressoSchema } from '../data/espressoSchema';
import { appSchema, caseSchema, siteSchema } from '../data/siteSchema';
import { COMPANIES } from '../../apps/revolution-home/src/data/companies';
import { NOTE_SOURCES } from '../../apps/revolution-home/src/data/note-sources';
import { ogArt, ogScene, renderOgImage, type OgArt } from './ogImage';
import { ESPRESSO_NOTE, astroScenes, PAGE_SCENES } from '../data/ogScenes';
import { NOT_MOUNTED, rootHref, rootPath, type RootLinkContext } from './rootPages';

const SITE = 'https://wojciech.io';
export const NOT_FOUND = '404.html';

/** Published, but with nothing to find: the app viewer needs a query, the legal pages repeat the same text. */
export const ROOT_NOINDEX: readonly string[] = [NOT_FOUND, 'app.html', 'cookies.html', 'privacy.html'];

/** Every page that gets a root address, each of them in every language. */
export const MOUNTED_PAGES: readonly string[] = TRANSLATED_PAGES.filter((p) => !NOT_MOUNTED.includes(p));

export const mountedLocales = (page: string): readonly PreviewLocale[] =>
  TRANSLATED_PAGES.includes(page) ? PREVIEW_LOCALES : PREVIEW_LOCALES.filter((l) => l.key === 'en');

/** Absolute addresses for the sitemap. */
export const mountedUrls = (): string[] =>
  MOUNTED_PAGES.filter((p) => !ROOT_NOINDEX.includes(p)).flatMap((p) => mountedLocales(p).map((l) => SITE + rootPath(p, l.key)));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const json = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');
const file = (dist: string, page: string, lang: string) => (page === NOT_FOUND
  ? join(dist, lang === 'en' ? '' : lang, NOT_FOUND)
  : join(dist, rootPath(page, lang), 'index.html'));

/** Addresses Astro built for a language that no new page takes: `insights/`, `insights/x/`, `compare/`. */
export function astroPages(dist: string, lang: string): string[] {
  const root = join(dist, lang);
  if (!existsSync(root)) return [];
  const taken = new Set(MOUNTED_PAGES.map((p) => rootPath(p).slice(1)));
  const out: string[] = [];
  const walk = (dir: string, at: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(dir, e.name), `${at}${e.name}/`);
      else if (e.name === 'index.html' && at && !taken.has(at)) out.push(at);
    }
  };
  walk(root, '');
  return out.sort();
}

/** The value of one attribute of a tag, read without building a regex from the name. */
const attr = (tag: string, name: string): string | undefined => {
  const at = tag.search(/\s/) < 0 ? -1 : tag.indexOf(` ${name}="`);
  if (at < 0) return undefined;
  const from = at + name.length + 3;
  const to = tag.indexOf('"', from);
  return to < 0 ? undefined : tag.slice(from, to);
};

/** Links of the prerendered markup. One that opened the live site in a new tab from the preview is now a page of the same site. */
function rewriteLinks(html: string, ctx: RootLinkContext): string {
  return html.replace(/<a\b[^>]*>/g, (tag) => {
    const href = attr(tag, 'href');
    const to = href === undefined ? null : rootHref(href, ctx);
    if (href === undefined || to === null) return tag;
    const out = tag.replace(`href="${href}"`, () => `href="${to}"`);
    return /^https:\/\/wojciech\.io(?:[/?#]|$)/.test(href) ? out.replace(/ target="_blank"/, '').replace(/ rel="noopener"/, '') : out;
  });
}

/** A page on the root says where it sits and what it answers in its own language (pageSchema), so the preview's copy of the same two blocks goes. */
const dropRepeated = (html: string, own: readonly Record<string, unknown>[]): string => {
  const kinds = new Set(own.map((o) => o['@type']).filter((k) => k === 'BreadcrumbList' || k === 'FAQPage'));
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>\n?/g, (block, body: string) => (kinds.has(JSON.parse(body)['@type']) ? '' : block));
};

/** The preview's addresses inside its structured data. */
const rewriteData = (html: string, ctx: RootLinkContext): string =>
  html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (block) =>
    block.replace(/"https:\/\/wojciech\.io(\/revolution\/[^"]*)"/g, (whole, path: string) => {
      const to = rootHref(path, ctx);
      return to === null ? whole : `"${SITE}${to}"`;
    }));

const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/** Title and description of a page, as plain text. `heading` is the title without the site's name. */
export function pageText(source: string, page: string, locale: PreviewLocale): { title: string; heading: string; description: string } {
  const name = personName(locale.key);
  const was = unesc(/<title>([^<]*)<\/title>/.exec(source)?.[1] ?? '').replace(/\s*·\s*Wojciech Luszczynski$/, '');
  const heading = ROOT_TITLES[page]?.[locale.key] ?? was;
  const description = ROOT_DESCRIPTIONS[page]?.[locale.key] ?? unesc(/<meta name="description" content="([^"]*)">/.exec(source)?.[1] ?? '');
  if (!heading || !description) throw new Error(`mountRoot: ${locale.key}/${page} has no title or description`);
  // People search for the name, so the Home leads with it; everywhere else the subject comes first.
  return { title: page === 'index.html' ? `${name} · ${heading}` : titleWithSite(heading), heading, description };
}

/** The kind of page schema.org knows each page as; a WebPage unless named here. */
const PAGE_TYPES: Record<string, string> = { 'about.html': 'ProfilePage', 'contact.html': 'ContactPage', 'cases.html': 'CollectionPage', 'solutions.html': 'CollectionPage', 'library.html': 'CollectionPage', 'stack.html': 'CollectionPage' };
/** Pages that sit under another one, for the breadcrumb: a case under Work, a problem under Solutions. */
export const parentOf = (page: string): string | null => (page.startsWith('work/') ? 'cases.html' : page.startsWith('solutions/') ? 'solutions.html' : null);
/** Text of a bit of markup: tags go until none is left, then any stray angle bracket, then entities are read. */
const plain = (html: string): string => {
  let text = html;
  for (let before = ''; before !== text;) { before = text; text = text.replace(/<[^<>]*>/g, ''); }
  return unesc(text.replace(/[<>]/g, '')).replace(/\s+/g, ' ').trim();
};

/**
 * What the old Astro pages told search engines about themselves and the new ones had lost (17.12): the questions a
 * page answers (FAQPage, read from its own markup, so each language gets its own words), the service a solution or
 * lens page offers, and where the page sits (BreadcrumbList).
 */
export function pageSchema(source: string, page: string, url: string, text: { heading: string; description: string }, lang: string, parent?: { name: string; url: string }): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const faq = [...source.matchAll(/<div class="x-faq[^"]*">[\s\S]*?<button[^>]*>([\s\S]*?)<i aria-hidden="true">\+<\/i><\/button>[\s\S]*?<div><p>([\s\S]*?)<\/p><\/div><\/div>/g)]
    .map((m) => ({ '@type': 'Question', name: plain(m[1]), acceptedAnswer: { '@type': 'Answer', text: plain(m[2]) } }))
    .filter((q) => q.name && q.acceptedAnswer.text);
  if (faq.length) out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${url}#faq`, url, inLanguage: lang, mainEntity: faq });
  const kind = /<body[^>]*\bdata-page="(\w+)"/.exec(source)?.[1];
  if (kind === 'solution' || kind === 'lens') {
    out.push({
      '@context': 'https://schema.org', '@type': 'Service', '@id': `${url}#service`, url, name: text.heading, description: text.description,
      inLanguage: lang, provider: { '@id': `${SITE}/#person` }, audience: { '@type': 'BusinessAudience', audienceType: 'B2B SaaS and technology companies' },
    });
  }
  if (page !== 'index.html') {
    const home = url.replace(/^(https:\/\/[^/]+\/(?:(?:pl|de|es|it|dk|no|jp|ar)\/)?).*$/, '$1');
    const steps = [{ name: 'wojciech.io', item: home }, ...(parent ? [{ name: parent.name, item: parent.url }] : []), { name: text.heading, item: url }];
    out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: steps.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })) });
  }
  return out;
}

/** The site's own icons; the preview kept a copy of the same mark under its folder. Arabic has its own manifest, which starts in /ar/. */
const icons = (ar: string) => [
  `<link rel="icon" type="image/svg+xml" href="/favicon${ar}.svg?v=12">`,
  `<link rel="icon" type="image/png" sizes="32x32" href="/favicon${ar}-32x32.png?v=12">`,
  `<link rel="icon" type="image/x-icon" href="/favicon${ar}.ico?v=12">`,
  `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon${ar}.png?v=12">`,
  `<link rel="manifest" href="/site${ar}.webmanifest">`,
].join('\n');

/** The order SEOHead uses on the Astro pages. */
const HREFLANG_ORDER = ['en', 'de', 'dk', 'no', 'jp', 'it', 'es', 'pl', 'ar'];

/** One built preview page as it reads on its root address. `image` is its share card. */
export function mountPage(source: string, page: string, locale: PreviewLocale, own: readonly string[], image = '/og-default.png', errorScript = '', parent?: { name: string; url: string }): string {
  const here = rootPath(page, locale.key);
  const url = SITE + here;
  const ctx: RootLinkContext = { lang: locale.key, here, pages: TRANSLATED_PAGES, own };
  const name = personName(locale.key);
  const index = !ROOT_NOINDEX.includes(page);

  let html = rewriteData(rewriteLinks(source, ctx), ctx);
  // The not-found page answers on any address and keeps <base href="/revolution/">, so no fragment link can point
  // back at itself: it goes without the skip link (one short screen, nothing to skip).
  if (page === NOT_FOUND) html = html.replace(/<a class="skip"[^>]*>[^<]*<\/a>\n?/, '');
  if (!/<meta name="robots" content="noindex, nofollow">/.test(html)) throw new Error(`mountRoot: ${locale.key}/${page} has no robots meta to replace`);

  const text = pageText(source, page, locale);
  const title = esc(text.title);
  const description = esc(text.description);

  // Everything the preview said about its own address goes; one block says it again for this one.
  html = html
    .replace(/<!-- nosemgrep[^>]*-->\n?/g, '')
    .replace(/<link rel="canonical"[^>]*>\n?/g, '')
    .replace(/<link rel="alternate" hreflang=[^>]*>\n?/g, '')
    .replace(/<meta property="og:[^>]*>\n?/g, '')
    .replace(/<meta name="description"[^>]*>\n?/g, '')
    .replace(/<title>[^<]*<\/title>\n?/, '')
    .replace(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\n?/g, '')
    .replace(/<meta name="apple-mobile-web-app-title"[^>]*>/, (m) => `${m}\n${icons(locale.key === 'ar' ? '-ar' : '')}`);

  const locales = mountedLocales(page);
  const alternates = index && locales.length > 1
    ? [`<link rel="alternate" hreflang="x-default" href="${SITE}${rootPath(page)}">`, ...HREFLANG_ORDER.flatMap((key) => locales.filter((l) => l.key === key)).map((l) => `<link rel="alternate" hreflang="${l.hreflang}" href="${SITE}${rootPath(page, l.key)}">`)]
    : [];
  // A short note under insights/ is an article: its date, author and picture, the way the Astro articles give them.
  const published = page.startsWith('insights/') ? NOTE_PUBLISHED[page] : undefined;
  if (page.startsWith('insights/') && !published) throw new Error(`mountRoot: ${page} has no date in NOTE_PUBLISHED (src/data/rootSeo.ts)`);
  const sources = NOTE_SOURCES[page.replace(/\.html$/, '')];
  const article = published ? {
    '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': `${url}#article`, url,
    headline: text.heading, description: text.description, image: `${SITE}${image}`, inLanguage: locale.htmlLang,
    datePublished: published, dateModified: NOTES_CHANGED, author: { '@type': 'Person', '@id': `${SITE}/#person`, name, url: `${SITE}/` },
    publisher: { '@id': `${SITE}/#person` }, mainEntityOfPage: { '@id': `${url}#webpage` }, isPartOf: { '@id': `${SITE}/#website` },
    ...(sources ? { citation: sources.map(([, name, url]) => ({ '@type': 'CreativeWork', name, url })) } : {}),
  } : null;
  // A case study and an app say what they are (22.12): until then only the page itself was described.
  const subject = { url, name: text.heading, description: text.description, lang: locale.htmlLang };
  const thing = page.startsWith('work/')
    ? [caseSchema({ ...subject, author: name, image: `${SITE}${image}`, company: COMPANIES.find((c) => page === `work/${c.slug}.html`)?.name })]
    : page.startsWith('apps/')
      ? [appSchema({ ...subject, type: 'WebApplication', category: 'BusinessApplication', more: { operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', image: `${SITE}${image}` } })]
      : [];
  // The newsletter page shows both forms of AI Espresso: the newsletter, which the Astro footer describes on its pages,
  // and the podcast in Polish on Spotify, which had no entity at all (audit of 17.12.2026).
  const espresso = page === 'newsletter.html' ? [
    espressoSchema(locale.key),
    {
      '@context': 'https://schema.org', '@type': 'PodcastSeries', '@id': `${SITE}/newsletter/#podcast`, name: 'AI Espresso',
      description: 'AI Espresso as a podcast, in Polish.', url: SITE_DATA.spotify, inLanguage: 'pl',
      author: { '@id': `${SITE}/#person` }, sameAs: [SITE_DATA.spotify],
    },
  ] : [];
  const webPage = {
    '@context': 'https://schema.org', '@type': PAGE_TYPES[page] ?? 'WebPage', '@id': `${url}#webpage`, url,
    name: text.title, description: text.description, inLanguage: locale.htmlLang,
    isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#person` },
    ...(page === 'stack.html' ? { dateModified: STACK_CHANGED } : {}),
    ...(page === 'about.html' || page === 'contact.html' ? { mainEntity: { '@id': `${SITE}/#person` } } : {}),
  };
  const about = index ? pageSchema(source, page, url, text, locale.htmlLang, parent) : [];
  html = dropRepeated(html, about);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta name="author" content="${name}">`,
    `<meta name="p:domain_verify" content="${PINTEREST_DOMAIN_VERIFY}">`,
    ...(index ? [`<link rel="canonical" href="${url}">`] : ['<meta name="robots" content="noindex, follow">']),
    ...alternates,
    `<meta property="og:type" content="${published ? 'article' : 'website'}">`,
    ...(published ? [`<meta property="article:published_time" content="${published}T00:00:00.000Z">`, `<meta property="article:modified_time" content="${NOTES_CHANGED}T00:00:00.000Z">`, `<meta property="article:author" content="${SITE}/about/">`] : []),
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${SITE}${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${title}">`,
    `<meta property="og:locale" content="${hreflangToOgLocale[locale.hreflang] ?? 'en_US'}">`,
    ...locales.filter((l) => l.key !== locale.key).map((l) => `<meta property="og:locale:alternate" content="${hreflangToOgLocale[l.hreflang] ?? 'en_US'}">`),
    `<meta property="og:site_name" content="${name}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:site" content="@w_luszczynski">',
    '<meta name="twitter:creator" content="@w_luszczynski">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${SITE}${image}">`,
    `<meta name="twitter:image:alt" content="${title}">`,
    ...(errorScript ? [`<script type="module" src="${errorScript}"></script>`] : []),
    ...(index ? [...siteSchema(name), webPage, ...(article ? [article] : []), ...thing, ...espresso, ...about].map((o) => `<script type="application/ld+json">${json(o)}</script>`) : []),
  ].join('\n');
  html = html.replace(/<meta name="robots" content="noindex, nofollow">/, () => head);

  // What the React app knows about this page: the same config, with the addresses of the main domain.
  const script = /<script type="application\/json" id="rev-i18n">([\s\S]*?)<\/script>/.exec(html);
  const known = script ? JSON.parse(script[1]) : { lang: locale.key, pages: TRANSLATED_PAGES, langs: PREVIEW_LOCALES.map((l) => ({ key: l.key, code: l.code, name: l.name, lang: l.htmlLang })) };
  // A page that one language has leads to the Home of the others, and so does the not-found page.
  const target = locales.length > 1 && page !== NOT_FOUND ? page : 'index.html';
  const langHref = (key: string) => (key === 'en' && locales.length === 1 ? here : rootPath(target, key));
  const config = `<script type="application/json" id="rev-i18n">${json({
    ...known,
    root: { here, own },
    langs: known.langs.map((l: { key: string }) => ({ ...l, href: langHref(l.key) })),
  })}</script>`;
  html = script ? html.replace(script[0], () => config) : html.replace('</head>', () => `${config}\n</head>`);
  // The language lists in the markup, for the page without JavaScript.
  return html.replace(/<a\b[^>]*\bdata-lang="(\w+)"[^>]*>/g, (tag, key: string) => tag.replace(/href="[^"]*"/, () => `href="${langHref(key)}"`));
}

/**
 * Preview pages that became no page of the site, sent to the nearest one (17.12, after the switch). The page shown
 * while the site is down (`maintenance.html`) stays as it is.
 */
export const RETIRED: Readonly<Record<string, string>> = {
  'work.html': '/work/',
  'work/content-studio.html': '/work/',
  'apps/adsai.html': '/work/',
  'article.html': '/insights/',
};

/** App pages that moved to the app's name (19.12). Each old address, on the root and in the preview, in every language, goes to the new one. */
export const MOVED: Readonly<Record<string, string>> = {
  'apps/inbound-lead-review-agent.html': 'apps/vetta.html',
  'apps/marketing-performance-hub.html': 'apps/unisono.html',
  'apps/service-growth-analytics.html': 'apps/eligo.html',
  'apps/team-task-board.html': 'apps/tack.html',
};

/** Old preview addresses, with and without `.html`, sent to the page they became. */
export function previewRedirects(): string[] {
  const out: string[] = [];
  const add = (from: string, to: string) => out.push(`${from}  ${to}  301`);
  for (const [page, to] of Object.entries(RETIRED)) {
    add(`/revolution/${page.replace(/\.html$/, '')}`, to);
    add(`/revolution/${page}`, to);
  }
  for (const [old, page] of Object.entries(MOVED)) {
    for (const l of mountedLocales(page)) {
      const to = rootPath(page, l.key);
      const from = rootPath(old, l.key);
      const base = `/revolution/${l.key === 'en' ? '' : `${l.key}/`}`;
      for (const path of [from, from.replace(/\/$/, ''), base + old.replace(/\.html$/, ''), base + old]) add(path, to);
    }
  }
  for (const page of [...MOUNTED_PAGES, ...NOT_MOUNTED]) {
    if (page === NOT_FOUND) continue;
    for (const l of mountedLocales(page)) {
      // An index of articles exists in five languages only; the others go to the English one.
      const hasOwn = !NOT_MOUNTED.includes(page) || l.key === 'en';
      const to = rootPath(page, hasOwn ? l.key : 'en');
      const base = `/revolution/${l.key === 'en' ? '' : `${l.key}/`}`;
      if (page === 'index.html') add(base, to);
      else add(base + page.replace(/\.html$/, ''), to);
      add(base + page, to);
    }
  }
  return out;
}

/** Static rules go above the first splat: Cloudflare stops reading after 100 rules that follow one. */
export function withPreviewRedirects(redirects: string): string {
  const marker = /^# ─── Dynamic rules \(splats\)/m;
  if (!marker.test(redirects)) throw new Error('mountRoot: the splat section of _redirects was not found');
  return redirects.replace(marker, (m) => `# ─── The preview became the site (src/lib/mountRoot.ts) ───\n${previewRedirects().join('\n')}\n\n${m}`);
}

/* ---------------------------------------------------------------- share cards */

const H = 'public/revolution/h';
const LOGOS: Record<string, string> = {
  'work/codilime.html': 'codilime', 'work/webwave.html': 'webwave', 'work/tekhuset.html': 'iviskin', 'work/sentione.html': 'sentione',
  'work/gi-group.html': 'gigroup', 'work/getresponse.html': 'getresponse', 'work/city-of-lodz.html': 'lodz', 'work/mbank.html': 'mbank',
};
const PORTRAITS: Record<string, string> = { 'index.html': 'me-point.webp', 'about.html': 'me-about.webp', 'contact.html': 'me-about.webp' };
const ART = 'src/assets/og-art';

/** The picture of a page: the portrait, or the scene that stands for its subject. A page without either fails the build. */
async function artOf(page: string): Promise<OgArt> {
  if (PORTRAITS[page]) return ogArt(join(H, PORTRAITS[page]), 'person');
  const scene = PAGE_SCENES[page];
  if (!scene) throw new Error(`mountRoot: no share scene for ${page}, add it to src/data/ogScenes.ts`);
  return ogScene([scene]);
}
const clientOf = async (page: string) => (LOGOS[page] ? ogArt(join(ART, `logo-${LOGOS[page]}.webp`), 'logo') : undefined);

/** Runs the jobs a few at a time, as many as the machine has cores: drawing a card is most of the work of a page. */
async function together(jobs: readonly (() => Promise<void>)[]): Promise<void> {
  const queue = jobs.values();
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), 8) }, async () => { for (const job of queue) await job(); }));
}

/** Writes a card and returns its address, with a version: /og/* is cached for a year. */
async function writeCard(dist: string, lang: string, name: string, input: Parameters<typeof renderOgImage>[0]): Promise<string> {
  const jpg = await sharp(await renderOgImage(input)).jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
  const card = `/og/site/${lang}/${name}.jpg`;
  mkdirSync(dirname(join(dist, card)), { recursive: true });
  writeFileSync(join(dist, card), jpg);
  return `${card}?v=${createHash('sha256').update(jpg).digest('hex').slice(0, 10)}`;
}

/**
 * The card drawn for one product stays. The four drawn charts four comparisons had under /images/insights/share/
 * go (audit of 17.12.2026): no title on them, and two bars for two values, which DESIGN.md rules out.
 */
const OWN_CARD = /\/apps\/notchcue\//;

/** A share card in the new design for every page Astro still builds: articles, comparisons, terms. */
export async function cardsForAstroPages(dist: string): Promise<number> {
  const taken = new Set(MOUNTED_PAGES.map((p) => rootPath(p).slice(1)));
  const jobs: (() => Promise<void>)[] = [];
  for (const l of PREVIEW_LOCALES) {
    const root = join(dist, l.key === 'en' ? '' : l.key);
    const skip = new Set(['revolution', 'og', 'decks', 'search', '_astro', ...PREVIEW_LOCALES.map((x) => x.key)]);
    const pages: string[] = [];
    const walk = (dir: string, at: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory() && !(at === '' && skip.has(e.name))) walk(join(dir, e.name), `${at}${e.name}/`);
        else if (e.name === 'index.html' && !taken.has(at)) pages.push(at);
      }
    };
    if (existsSync(root)) walk(root, '');
    for (const at of pages) {
      const path = join(root, at, 'index.html');
      const html = readFileSync(path, 'utf8');
      const was = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
      const title = unesc(/<meta property="og:title" content="([^"]*)"/.exec(html)?.[1] ?? '').replace(/\s*·\s*wojciech\.io$/, '');
      if (!was || !title || OWN_CARD.test(was)) continue;
      jobs.push(async () => {
        const art = await ogScene(astroScenes(at));
        const card = await writeCard(dist, l.key, at.replace(/\/$/, '').replaceAll('/', '-') || 'home', { title, lang: l.key, art });
        // og:image, twitter:image and the image of the structured data are the same address
        writeFileSync(path, readFileSync(path, 'utf8').replaceAll(was, SITE + card));
      });
    }
  }
  await together(jobs);
  return jobs.length;
}

/** The build step. Returns the number of pages written. */
/** Astro puts the small script that loads Sentry after `load` into every page it renders; the new pages need the same one. */
function errorReporting(dist: string): string {
  const page = readFileSync(join(dist, 'insights/index.html'), 'utf8');
  const script = [...page.matchAll(/<script type="module" src="(\/_astro\/page\.[^"]+\.js)"/g)].map((m) => m[1]).find((src) => /sentry/.test(readFileSync(join(dist, src), 'utf8')));
  if (!script) throw new Error('mountRoot: the script that loads Sentry was not found on /insights/');
  return script;
}

export async function mountNewSite(dist: string): Promise<number> {
  const errorScript = errorReporting(dist);
  const own = new Map(PREVIEW_LOCALES.map((l) => [l.key, l.key === 'en' ? [] : astroPages(dist, l.key)]));
  const jobs: (() => Promise<void>)[] = [];
  for (const page of MOUNTED_PAGES) {
    for (const l of mountedLocales(page)) jobs.push(async () => {
      const client = await clientOf(page);
      const from = join(dist, 'revolution', l.key === 'en' ? '' : l.key, page);
      if (!existsSync(from)) throw new Error(`mountRoot: ${from} is missing`);
      const source = readFileSync(from, 'utf8');
      const card = await writeCard(dist, l.key, page.replace(/\.html$/, '').replace('/', '-'), { title: pageText(source, page, l).heading, lang: l.key, art: await artOf(page), client, note: page === 'newsletter.html' ? ESPRESSO_NOTE[l.key] : undefined });

      const to = file(dist, page, l.key);
      mkdirSync(dirname(to), { recursive: true });
      const up = parentOf(page);
      const upSource = up && join(dist, 'revolution', l.key === 'en' ? '' : l.key, up);
      const parent = up && upSource && existsSync(upSource) ? { name: pageText(readFileSync(upSource, 'utf8'), up, l).heading, url: SITE + rootPath(up, l.key) } : undefined;
      writeFileSync(to, mountPage(source, page, l, own.get(l.key) ?? [], card, errorScript, parent));
    });
  }
  await together(jobs);
  await cardForMaintenance(dist);
  const redirects = join(dist, '_redirects');
  writeFileSync(redirects, withPreviewRedirects(readFileSync(redirects, 'utf8')));
  return jobs.length;
}

/** The page shown while the site is down stands alone, in English only; its share card is the scene of its subject too. */
async function cardForMaintenance(dist: string): Promise<void> {
  const path = join(dist, 'revolution', 'maintenance.html');
  let html: string;
  try { html = readFileSync(path, 'utf8'); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return; throw e; }
  const was = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
  const title = plain(/<h1>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '');
  if (!was || !title) throw new Error('mountRoot: maintenance.html has no og:image or no heading');
  const card = await writeCard(dist, 'en', 'maintenance', { title, lang: 'en', art: await artOf('maintenance.html') });
  writeFileSync(path, html.replaceAll(was, SITE + card));
}
