import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { PREVIEW_LOCALES, SCRIPT_PATCHES, TRANSLATED_LOCALES, TRANSLATED_PAGES, type PreviewLocale, type PreviewLocaleKey } from '../data/revolution-i18n/locales';
import { cssContentOverrides, keysOf, translateScripts, translateSegments, type CssEntry, type Table } from './revolutionI18n';
import { feedPath } from './feedPaths';
import { versionAssets } from './revolutionHome';
import { homeAlternates } from '../data/locales';

/**
 * Builds /revolution/<lang>/<page> from the English preview page and the string tables in
 * src/data/revolution-i18n. See revolutionI18n.ts for what a table covers.
 *
 * The English page is never edited for translation. Everything language-specific happens here, on the
 * built copy: text, `<html lang dir>`, the language list, hreflang links and the paths that were relative
 * to /revolution/.
 */

const SITE = 'https://wojciech.io';
const BASE = '/revolution';

export interface RevolutionI18n {
  /** Project root the tables were read from. */
  root: string;
  invariant: Set<string>;
  script: string[];
  css: CssEntry[];
  /** Segments the React page draws only after an interaction (menus, panels, the scroll story); written by apps/revolution-home/scripts/prerender.mjs. */
  states: string[];
  tables: Partial<Record<PreviewLocaleKey, Table>>;
}

const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;

/** Tables, invariant strings and script entries from `<root>/src/data/revolution-i18n`. */
export function loadRevolutionI18n(root: string = process.cwd()): RevolutionI18n {
  const dir = join(root, 'src/data/revolution-i18n');
  const tables: RevolutionI18n['tables'] = {};
  for (const l of TRANSLATED_LOCALES) {
    const file = join(dir, `${l.key}.json`);
    if (existsSync(file)) tables[l.key] = readJson<Table>(file);
  }
  return {
    root,
    invariant: new Set(readJson<string[]>(join(dir, '_invariant.json'))),
    script: readJson<string[]>(join(dir, '_script.json')),
    css: readJson<CssEntry[]>(join(dir, '_css.json')),
    states: existsSync(join(dir, '_states.json')) ? readJson<string[]>(join(dir, '_states.json')) : [],
    tables,
  };
}

/** Languages that have a table, in the order of the language list. English is always there. */
export function finishedLocales(i18n: RevolutionI18n): PreviewLocale[] {
  return PREVIEW_LOCALES.filter((l) => l.key === 'en' || i18n.tables[l.key] !== undefined);
}

/** Served for any wrong address, so it has no language versions of its own: its list leads to each Home. */
const NOT_FOUND = '404.html';

/**
 * Where each language of the list points. Finished languages go to the same page in that language (the Home if the page is not translated); the rest
 * keep the link to the existing (old design) home of that language, as `/` has always done, and only a
 * language with no home at all stays a "Soon" mark.
 */
export function languageHrefs(i18n: RevolutionI18n, page = 'index.html'): Map<PreviewLocaleKey, string> {
  const old = new Map(homeAlternates.map((a) => [a.lang, new URL(a.href).pathname]));
  const out = new Map<PreviewLocaleKey, string>();
  const target = TRANSLATED_PAGES.includes(page) && page !== NOT_FOUND ? page : 'index.html';
  for (const l of PREVIEW_LOCALES) {
    if (l.key === 'en' || i18n.tables[l.key] !== undefined) out.set(l.key, previewPath(l.key, target));
    else {
      const home = old.get(l.hreflang);
      if (home) out.set(l.key, home);
    }
  }
  return out;
}

/** URL of a preview page in a language. `index.html` is the directory itself. */
export function previewPath(locale: PreviewLocaleKey, page: string): string {
  const prefix = locale === 'en' ? `${BASE}/` : `${BASE}/${locale}/`;
  return page === 'index.html' ? prefix : `${prefix}${page}`;
}

/* ---------------------------------------------------------------- language list */

const CHECK = /<em>(<svg\b[\s\S]*?<\/svg>)<\/em>/;

/**
 * Rewrite the two language lists of the page (the pill popover and the row in the menu) for `current`.
 * A language with an entry in `hrefs` is a link, the others keep a "Soon" mark.
 * `entries` are read from the markup, so a language added to the page needs no change here.
 */
export function renderLanguageLists(html: string, current: PreviewLocaleKey, hrefs: ReadonlyMap<PreviewLocaleKey, string>): string {
  const byCode = new Map(PREVIEW_LOCALES.map((l) => [l.code, l]));
  let out = html;

  // Pill popover: <ul><li>...</li>...</ul> after class="lang__p"
  const pill = /(<div class="lang__p"[^>]*>[\s\S]*?<ul>)([\s\S]*?)(<\/ul>)/.exec(out);
  if (!pill) throw new Error('revolutionLocalePages: the language pill popover was not found');
  const check = CHECK.exec(pill[2])?.[1];
  if (!check) throw new Error('revolutionLocalePages: the pill popover has no current-language check mark');
  const soonWord = /<span class="soon"[^>]*><b>[A-Z]{2}<\/b><span>[^<]*<\/span><em>([^<]*)<\/em>/.exec(pill[2])?.[1];
  const items = [...pill[2].matchAll(/<li>[\s\S]*?<\/li>/g)].map((m) => {
    const code = /<b>([A-Z]{2})<\/b>/.exec(m[0])?.[1] ?? '';
    const locale = byCode.get(code);
    if (!locale) throw new Error(`revolutionLocalePages: unknown language code "${code}" in the language list`);
    const lang = /\blang="([^"]+)"/.exec(m[0])?.[1] ?? locale.htmlLang;
    return { locale, lang };
  });
  if (items.length !== PREVIEW_LOCALES.length) throw new Error(`revolutionLocalePages: expected ${PREVIEW_LOCALES.length} languages in the pill popover, found ${items.length}`);
  const word = soonWord ?? 'Soon';
  const li = items
    .map(({ locale, lang }) => {
      const head = `<b>${locale.code}</b><span>${locale.name}</span>`;
      const href = hrefs.get(locale.key);
      const link = `href="${href}" hreflang="${lang}" lang="${lang}" data-lang="${locale.key}"`;
      if (locale.key === current) return `<li><a ${link} aria-current="true">${head}<em>${check}</em></a></li>`;
      if (href) return `<li><a ${link}>${head}<em></em></a></li>`;
      return `<li><span class="soon" lang="${lang}" aria-disabled="true">${head}<em>${word}</em></span></li>`;
    })
    .join('');
  out = out.replace(pill[0], `${pill[1]}${li}${pill[3]}`);
  const here = PREVIEW_LOCALES.find((l) => l.key === current);
  if (!here) throw new Error(`revolutionLocalePages: unknown language ${current}`);
  out = out.replace(/(<button class="lang__b"[\s\S]*?<b>)[A-Z]{2}(<\/b>)/, `$1${here.code}$2`);
  const index = PREVIEW_LOCALES.findIndex((l) => l.key === current) + 1;
  out = out.replace(/(<p class="lang__h"><span>[^<]*<\/span><span>)\d+( \/ )\d+(<\/span>)/, `$1${index}$2${PREVIEW_LOCALES.length}$3`);

  // Row in the menu (optional: the React pages have the pill only)
  const row = /(<div class="mn__lang"[^>]*>)([\s\S]*?)(<\/div>)/.exec(out);
  if (!row) return out;
  const cells = [...row[2].matchAll(/<(?:a|span)\b[^>]*>[A-Z]{2}<\/(?:a|span)>/g)].map((m) => m[0]);
  if (cells.length !== PREVIEW_LOCALES.length) throw new Error(`revolutionLocalePages: expected ${PREVIEW_LOCALES.length} languages in the menu row, found ${cells.length}`);
  const cellsOut = cells
    .map((cell) => {
      const code = />([A-Z]{2})</.exec(cell)?.[1] ?? '';
      const locale = byCode.get(code);
      if (!locale) throw new Error(`revolutionLocalePages: unknown language code "${code}" in the menu row`);
      const lang = /\blang="([^"]+)"/.exec(cell)?.[1] ?? locale.htmlLang;
      const href = hrefs.get(locale.key);
      const link = `href="${href}" hreflang="${lang}" lang="${lang}" data-lang="${locale.key}" title="${locale.name}"`;
      if (locale.key === current) return `<a ${link} aria-current="true">${code}</a>`;
      if (href) return `<a ${link}>${code}</a>`;
      return `<span lang="${lang}" title="${locale.name} · ${word}" aria-disabled="true">${code}</span>`;
    })
    .join('');
  out = out.replace(row[0], `${row[1]}${cellsOut}${row[3]}`);
  return out;
}

/* ---------------------------------------------------------------- page */

/** `<link rel="alternate" hreflang>` for every language that has this page, plus x-default. */
function alternateLinks(page: string, locales: readonly PreviewLocale[]): string {
  const link = (hreflang: string, key: PreviewLocaleKey) => `<link rel="alternate" hreflang="${hreflang}" href="${SITE}${previewPath(key, page)}">`;
  return [...locales.map((l) => link(l.hreflang, l.key)), link('x-default', 'en')].join('\n');
}

function setRoot(html: string, locale: PreviewLocale): string {
  const out = html.replace(/<html\b[^>]*>/, `<html lang="${locale.htmlLang}" dir="${locale.dir}">`);
  if (out === html && !html.includes(`<html lang="${locale.htmlLang}"`)) throw new Error('revolutionLocalePages: <html> not found');
  return out;
}

/** Feed discovery, in the page's own language. Feed readers look for these links; people use the icon in the footer. */
function feedLinks(locale: string): string {
  const rss = feedPath(locale);
  return [
    `<link rel="alternate" type="application/rss+xml" title="Wojciech Luszczynski · RSS" href="${rss}">`,
    '<link rel="alternate" type="application/feed+json" title="Wojciech Luszczynski · JSON Feed" href="/feed.json">',
  ].join('\n');
}

/** The prerendered pages are English, so is the feed they link to. */
const localizeFeedLink = (html: string, locale: string): string => html.replaceAll('href="/rss.xml"', `href="${feedPath(locale)}"`);

function addAlternates(html: string, page: string, locales: readonly PreviewLocale[], locale: string): string {
  if (!/<meta name="robots"[^>]*noindex/.test(html)) throw new Error('revolutionLocalePages: the preview page has no noindex robots meta; it must stay');
  if (page === NOT_FOUND) return html;
  // After the charset meta, which has to stay within the first 1024 bytes.
  const marker = /<meta charset="[^"]*">/;
  if (!marker.test(html)) throw new Error('revolutionLocalePages: the preview page has no charset meta');
  return html.replace(marker, (m) => `${m}\n${alternateLinks(page, locales)}\n${feedLinks(locale)}`);
}

/** Preview page links (`gtm.html`, `work/x.html`, `app.html?app=x`) -> absolute. Home points at the same language. */
function absolutizePageLinks(html: string, locale: PreviewLocaleKey, translatedPages: ReadonlySet<string>): string {
  return html.replace(/\bhref="([^"#?:]+\.html)([?#][^"]*)?"/g, (whole, path: string, hash: string | undefined) => {
    const bare = path.replace(/^\.\//, '');
    if (/^(?:\/|[a-z]+:)/i.test(bare)) return whole;
    const target = translatedPages.has(bare) ? previewPath(locale, bare) : `${BASE}/${bare}`;
    return `href="${target}${hash ?? ''}"`;
  });
}

/** `assets/`, `fonts/`, `vendor/` -> `/revolution/…`, in attributes, url() and script strings. */
export function absolutizeAssets(html: string): string {
  // every candidate of a srcset, not only the one that follows the quote
  // (`imagesrcset` is the same list on a preload link)
  const sets = html.replace(/\b((?:image)?)srcset="([^"]*)"/g, (_, image: string, list: string) =>
    `${image}srcset="${list.replace(/(^|,\s*)(assets|fonts|vendor)\//g, `$1${BASE}/$2/`)}"`);
  return sets.replace(/(["'`(])(assets|fonts|vendor)\//g, `$1${BASE}/$2/`);
}

/**
 * The preview's page curtain runs for links that look like `*.html`. Page links are absolute here, so the
 * pattern follows them. Leaves the script alone when the pattern is not found (the curtain is cosmetic).
 */
function keepPageCurtain(html: string): string {
  const old = String.raw`/^(\.\.\/)?([a-z]{2}\/)?[\w-]+\.html(#.*)?$/`;
  return html.split(old).join(String.raw`/^\/revolution\/[\w\/-]*(\.html)?(#.*)?$/`);
}

/** The language stylesheet, last in <head> so it can adjust what the page's own styles set. */
function addLanguageStyles(html: string, overrides: string): string {
  if (!html.includes('</head>')) throw new Error('revolutionLocalePages: no </head>');
  return html.replace('</head>', () => `<link rel="stylesheet" href="${BASE}/assets/i18n/i18n.css">\n${overrides}\n</head>`);
}

/** Point the page at per-language copies of the scripts that need a patch (see SCRIPT_PATCHES). */
function patchScripts(html: string, locale: PreviewLocaleKey, root: string): { html: string; files: Array<{ path: string; content: string }> } {
  const files: Array<{ path: string; content: string }> = [];
  let out = html;
  for (const patch of SCRIPT_PATCHES[locale] ?? []) {
    const source = readFileSync(join(root, 'public/revolution', patch.file), 'utf8');
    // The test keeps `find` in the file; if it is gone anyway the shared script is used as it is.
    if (!source.includes(patch.find)) continue;
    const content = source.split(patch.find).join(patch.replace);
    const path = `assets/i18n/${basename(patch.file, '.js')}.${locale}.js`;
    const version = createHash('sha256').update(content).digest('hex').slice(0, 10);
    out = out.replace(/\/revolution\/([^"?]+)\?v=[0-9a-f]{10}/g, (whole, file: string) => (file === patch.file ? `${BASE}/${path}?v=${version}` : whole));
    files.push({ path, content });
  }
  return { html: out, files };
}

/** The footer "Book a call" link has href="#" and is recognised by its English text; give it the booking hash. */
function markBookingLinks(html: string): string {
  return html.replace(/<a([^>]*?)href="#"([^>]*)>(\s*Book a call\s*)<\/a>/g, '<a$1href="#book"$2>$3</a>');
}

/**
 * What the React app of the page needs to know (apps/revolution-home/src/i18n.ts): the language, where the
 * other languages live, which pages exist in every language, and the string table that translates what
 * React renders. Inserted last, so nothing else rewrites it.
 */
function embedConfig(html: string, page: string, locale: PreviewLocaleKey, i18n: RevolutionI18n, table?: Table): string {
  const hrefs = languageHrefs(i18n, page);
  const config = {
    lang: locale,
    langs: PREVIEW_LOCALES.map((l) => ({ key: l.key, code: l.code, name: l.name, lang: l.htmlLang, href: hrefs.get(l.key) ?? null })),
    pages: TRANSLATED_PAGES,
    ...(table ? { t: table } : {}),
  };
  const json = JSON.stringify(config).replace(/</g, '\\u003c');
  if (!html.includes('</head>')) throw new Error('revolutionLocalePages: no </head>');
  return html.replace('</head>', () => `<script type="application/json" id="rev-i18n">${json}</script>\n</head>`);
}

export interface BuildResult {
  html: string;
  /** Files the page needs besides itself, by path under `revolution/`. */
  files: Array<{ path: string; content: string }>;
  /** Strings with no translation and no invariant entry; they stay English. */
  missing: string[];
}

/**
 * The English preview page, with its language lists linked to the finished languages and the hreflang
 * links in the head. Nothing else changes.
 */
export function buildEnglishPreviewPage(page: string, source: string, i18n: RevolutionI18n): string {
  const finished = finishedLocales(i18n);
  let html = renderLanguageLists(source, 'en', languageHrefs(i18n, page));
  if (TRANSLATED_PAGES.includes(page)) html = embedConfig(addAlternates(html, page, finished, 'en'), page, 'en', i18n);
  return html;
}

/** One translated preview page. */
export function buildLocalePage(page: string, source: string, locale: PreviewLocale, i18n: RevolutionI18n): BuildResult {
  const table = i18n.tables[locale.key];
  if (!table) throw new Error(`revolutionLocalePages: no string table for ${locale.key}`);
  const finished = finishedLocales(i18n);

  const text = translateSegments(markBookingLinks(source), table, i18n.invariant);
  const scripts = translateScripts(text.html, i18n.script, table, i18n.invariant);
  let html = renderLanguageLists(scripts.html, locale.key, languageHrefs(i18n, page));
  html = setRoot(html, locale);
  html = addAlternates(localizeFeedLink(html, locale.key), page, finished, locale.key);
  const css = cssContentOverrides(i18n.css, table, i18n.invariant);
  html = addLanguageStyles(html, css.style);
  html = absolutizePageLinks(html, locale.key, new Set(TRANSLATED_PAGES));
  html = absolutizeAssets(html);
  html = keepPageCurtain(html);
  html = versionAssets(html);
  const patched = patchScripts(html, locale.key, i18n.root);
  return { html: embedConfig(patched.html, page, locale.key, i18n, table), files: patched.files, missing: [...new Set([...text.missing, ...scripts.missing, ...css.missing])] };
}

/** Every key the English page needs a table entry for: segments plus registered script strings. */
export function requiredKeys(source: string): string[] {
  return keysOf(source);
}

/**
 * The build step: writes dist/revolution/<lang>/<page> for every finished language, and links the
 * language lists of the English pages. `dist` is the Astro output directory.
 */
export function buildPreviewLocales(dist: string, root: string = process.cwd()): { pages: number; missing: Record<string, string[]> } {
  const i18n = loadRevolutionI18n(root);
  const missing: Record<string, string[]> = {};
  let pages = 0;
  for (const page of TRANSLATED_PAGES.filter((f) => existsSync(join(root, 'public/revolution', f)))) {
    const source = readFileSync(join(root, 'public/revolution', page), 'utf8');
    // Translated pages first: they read the source, not the built English copy.
    for (const locale of finishedLocales(i18n)) {
      if (locale.key === 'en') continue;
      const built = buildLocalePage(page, source, locale, i18n);
      const out = join(dist, 'revolution', locale.key, page);
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, built.html);
      for (const f of built.files) {
        mkdirSync(join(dist, 'revolution', dirname(f.path)), { recursive: true });
        writeFileSync(join(dist, 'revolution', f.path), f.content);
      }
      pages += 1;
      if (built.missing.length) missing[`${locale.key}/${page}`] = built.missing;
    }
    writeFileSync(join(dist, 'revolution', page), buildEnglishPreviewPage(page, source, i18n));
    pages += 1;
  }
  return { pages, missing };
}
