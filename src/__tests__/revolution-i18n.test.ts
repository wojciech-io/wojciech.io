import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { quoteLabels } from '../../apps/revolution-home/src/data/home-quotes';
import { homeSections } from '../../apps/revolution-home/scripts/home-sections.mjs';
import { describe, expect, it } from 'vitest';
import { PREVIEW_LOCALES, SCRIPT_PATCHES, TRANSLATED_LOCALES, TRANSLATED_PAGES } from '../data/revolution-i18n/locales';
import {
  keysOf,
  localBareNumbers,
  localNumber,
  lookup,
  normalise,
  numbersOf,
  parse,
  parseScriptEntry,
  scriptHasEntry,
  scriptTextOf,
  segmentsOf,
  shapeOf,
  tagSkeleton,
  translateScripts,
  translateSegments,
} from '../lib/revolutionI18n';
import { absolutizeAssets, buildEnglishPreviewPage, buildLocalePage, finishedLocales, languageHrefs, loadRevolutionI18n, previewPath, renderLanguageLists } from '../lib/revolutionLocalePages';

/**
 * The translations of the /revolution/ preview are string tables keyed by the English text. They only
 * stay true to the page while a test says so: every English string must have an entry, no entry may
 * outlive its English string, and the numbers must not move. A failing test here means the English page
 * changed: add or update the entry in src/data/revolution-i18n/<lang>.json (or _invariant.json for text
 * that is never translated, such as a name).
 */

const root = process.cwd();
const i18n = loadRevolutionI18n(root);
const sources = new Map(TRANSLATED_PAGES.map((p) => [p, readFileSync(join(root, 'public/revolution', p), 'utf8')]));

/** Every string a table has to cover, with the page it comes from. */
function requiredKeys(): Set<string> {
  const keys = new Set<string>();
  for (const [page, html] of sources) {
    const source = page === 'index.html' ? homeSections(html, 'en', i18n.reads) : html;
    for (const k of keysOf(source)) keys.add(k);
  }
  for (const label of Object.values(quoteLabels)) keys.add(label);
  // Any MDX category can appear in the next three reads.
  for (const category of ['AI Systems', 'AI Marketing', 'GTM Architecture', 'Operator Playbooks', 'Products']) keys.add(category);
  for (const entry of i18n.script) keys.add(scriptTextOf(entry));
  for (const entry of i18n.css) keys.add(entry.text);
  // what React draws only after an interaction, collected by apps/revolution-home/scripts/prerender.mjs
  for (const k of i18n.states) keys.add(k);
  return keys;
}

const required = requiredKeys();
/** Shapes of the required keys: an entry for "€113 today" also serves "€127 today" (see lookup). */
const requiredShapes = new Set([...required].map(shapeOf));
const show = (list: string[]) => list.slice(0, 12).map((s) => `  ${JSON.stringify(s.length > 110 ? `${s.slice(0, 110)}...` : s)}`).join('\n') + (list.length > 12 ? `\n  ... and ${list.length - 12} more` : '');

describe('revolution i18n: segments', () => {
  it('finds text, inline segments and attributes, and skips strings without a letter', () => {
    const html = '<html><head><title>Hi</title><meta name="description" content="Desc"><meta name="robots" content="noindex"></head><body><h2>Is there a <em>system</em><br>worth <em>fixing</em>?</h2><a href="#" aria-label="Menu">+25%</a><p>one</p><button><svg></svg>Dark</button><script>var a="Hello world"</script></body></html>';
    expect(segmentsOf(html).map((s) => [s.kind, s.key])).toEqual([
      ['title', 'Hi'],
      ['attr', 'Desc'],
      ['inline', 'Is there a <em>system</em><br>worth <em>fixing</em>?'],
      ['attr', 'Menu'],
      ['inline', 'one'],
      ['text', 'Dark'],
    ]);
  });

  it('replaces only the trimmed segment and leaves the markup around it alone', () => {
    const html = '<p class="x">\n  Open the repo\n</p><img alt="A photo" src="a.png">';
    const out = translateSegments(html, { 'Open the repo': 'Otwórz repo', 'A photo': 'Zdjęcie' }, new Set());
    expect(out.html).toBe('<p class="x">\n  Otwórz repo\n</p><img alt="Zdjęcie" src="a.png">');
    expect(out.missing).toEqual([]);
  });

  it('reports strings with no entry and leaves them English; invariant strings stay silently', () => {
    const out = translateSegments('<p>Tekhuset</p><p>Unknown words</p>', {}, new Set(['Tekhuset']));
    expect(out.html).toBe('<p>Tekhuset</p><p>Unknown words</p>');
    expect(out.missing).toEqual(['Unknown words']);
  });

  it('fails on unbalanced markup instead of guessing', () => {
    expect(() => parse('<div><p>one</div>')).toThrow(/unbalanced|never closed/);
  });

  it('collapses whitespace in keys', () => {
    expect(normalise('  a \n  b\t c ')).toBe('a b c');
  });

  it('serves a string whose numbers change from the entry of the same shape', () => {
    const t = { '€113 today': '€113 dziś', '<b>4</b> of 10': '<b>4</b> z 10', 'Up 51 since 1 Dec': 'W górę o 51 od 1 gru' };
    expect(lookup(t, '€127 today')).toBe('€127 dziś');
    expect(lookup(t, '<b>7</b> of 12')).toBe('<b>7</b> z 12');
    expect(lookup(t, 'Up 9 since 3 Dec')).toBe('W górę o 9 od 3 gru');
    expect(lookup(t, '€127 tomorrow')).toBeUndefined();
    expect(lookup({ '1 of 1': '1 z 1' }, '2 of 3')).toBeUndefined();
    expect(shapeOf('a&#8203;b 12')).toBe('a&#8203;b #');
  });

  it('compares numbers and tags', () => {
    expect(numbersOf('10 December, 12:00 CET')).toEqual(numbersOf('10 grudnia, 12:00 CET'));
    expect(numbersOf('Index 100, to 180')).not.toEqual(numbersOf('Indeks 100, do 108'));
    expect(tagSkeleton('a<br><b>b</b>c<br>')).toEqual(tagSkeleton('<b>b</b><br>'));
  });
});

describe('revolution i18n: numbers', () => {
  it('writes a number the way the language does', () => {
    expect(['2.70', '2,683', '12,400', '1,284.5', '142', '2024'].map((n) => localNumber(n, 'pl'))).toEqual(['2,70', '2683', '12\u00a0400', '1284,5', '142', '2024']);
    expect(['2.70', '2,683', '12,400'].map((n) => localNumber(n, 'de'))).toEqual(['2,70', '2.683', '12.400']);
    expect(['2,683', '12,400'].map((n) => localNumber(n, 'es'))).toEqual(['2683', '12.400']);
    expect(['2,683', '6.8'].map((n) => localNumber(n, 'no'))).toEqual(['2\u00a0683', '6,8']);
    for (const lang of ['en', 'jp', 'ar', undefined]) expect(localNumber('12,400.5', lang)).toBe('12,400.5');
  });

  it('rewrites the numbers of a text without a letter and leaves dates, times and versions alone', () => {
    expect(localBareNumbers('18.0%', 'pl')).toBe('18,0%');
    expect(localBareNumbers('€12,400', 'de')).toBe('€12.400');
    expect(localBareNumbers('−6.8', 'it')).toBe('−6,8');
    expect(localBareNumbers('~$0.15', 'dk')).toBe('~$0,15');
    for (const s of ['24.12.2026', '18:00', '1.2.3', '2026', 'Opus 5.6']) expect(localBareNumbers(s, 'pl')).toBe(s);
    expect(localBareNumbers('18.0%', 'jp')).toBe('18.0%');
    expect(['1.18M', '27.8 KB', '5.7M'].map((x) => localBareNumbers(x, 'pl'))).toEqual(['1,18M', '27,8 KB', '5,7M']);
    for (const x of ['Grok 4.7', 'v2.4', 'GPT-6.1 Sol']) expect(localBareNumbers(x, 'pl')).toBe(x);
  });

  it('rewrites them on a translated page, outside segments, scripts and styles', () => {
    const html = '<p>Share</p><b>18.0%</b><i>€12,400</i><script>var a = 18.0;</script><style>a{opacity:0.5}</style>';
    expect(translateSegments(html, { Share: 'Udział' }, new Set(), 'pl').html).toBe('<p>Udział</p><b>18,0%</b><i>€12\u00a0400</i><script>var a = 18.0;</script><style>a{opacity:0.5}</style>');
    expect(translateSegments(html, { Share: 'シェア' }, new Set(), 'jp').html).toContain('<b>18.0%</b>');
    expect(translateSegments('<p>1.18M</p><p>Fable 5.2</p>', {}, new Set(['1.18M', 'Fable 5.2']), 'de').html).toBe('<p>1,18M</p><p>Fable 5.2</p>');
  });

  it('puts a live number into a translation in the form the translation uses', () => {
    const table = { 'Return 2.70×': 'Zwrot 2,70×', 'Opus 5.6 is out': 'Opus 5.6 już jest', '12,400 views': '12\u00a0400 wyświetleń' };
    expect(lookup(table, 'Return 5.90×', 'pl')).toBe('Zwrot 5,90×');
    expect(lookup(table, 'Opus 5.7 is out', 'pl')).toBe('Opus 5.7 już jest');
    expect(lookup(table, '1,200 views', 'pl')).toBe('1200 wyświetleń');
    expect(lookup(table, '31,500 views', 'pl')).toBe('31\u00a0500 wyświetleń');
  });
});

describe('revolution i18n: script strings', () => {
  const html = '<body><script>const a={t:"List built"},b=[\'Score\',\'x\'];btn.setAttribute(\'aria-label\',\'Menu\');</script><script src="x.js"></script></body>';
  it('replaces a registered string only where its context stands', () => {
    const out = translateScripts(html, ['t:"{{List built}}"', "'aria-label','{{Menu}}'"], { 'List built': 'Lista', Menu: 'Menü' }, new Set());
    expect(out.html).toContain('t:"Lista"');
    expect(out.html).toContain("'aria-label','Menü'");
    expect(out.html).toContain("'Score'");
  });
  it('knows whether an entry is still in the page', () => {
    expect(scriptHasEntry(html, 't:"{{List built}}"')).toBe(true);
    expect(scriptHasEntry(html, 't:"{{Gone}}"')).toBe(false);
    expect(parseScriptEntry("a'{{b}}'c")).toEqual({ before: "a'", text: 'b', after: "'c" });
  });
});

describe('revolution i18n: the language list', () => {
  const home = sources.get('index.html') as string;
  const hrefs = (map: Record<string, string>) => new Map(Object.entries(map)) as ReturnType<typeof languageHrefs>;

  it('links every language that has a href, marks the rest soon, keeps the old order', () => {
    const out = renderLanguageLists(home, 'pl', hrefs({ en: '/revolution/', pl: '/revolution/pl/', de: '/revolution/de/', es: '/es/' }));
    expect(out).toContain('<a href="/revolution/de/" hreflang="de-DE" lang="de-DE" data-lang="de"><b>DE</b>');
    expect(out).toContain('<a href="/es/" hreflang="es-ES" lang="es-ES" data-lang="es"><b>ES</b>');
    expect(out).toContain('<a href="/revolution/" hreflang="en" lang="en" data-lang="en"><b>EN</b>');
    expect(out).toMatch(/<a href="\/revolution\/pl\/"[^>]*aria-current="true"><b>PL<\/b>/);
    expect(out).toMatch(/<span class="soon" lang="it-IT" aria-disabled="true"><b>IT<\/b><span>Italiano<\/span><em>Soon<\/em>/);
    expect(out.match(/aria-current="true"><b>/g)).toHaveLength(1);
  });

  it('has no "Soon" left when every language has a href', () => {
    const all = Object.fromEntries(PREVIEW_LOCALES.map((l) => [l.key, `/x/${l.key}/`]));
    const out = renderLanguageLists(home, 'en', hrefs(all));
    expect(out).not.toMatch(/class="soon"/);
  });

  it('points finished languages at their preview home and the rest at the old home of that language', () => {
    const map = languageHrefs(i18n);
    for (const l of finishedLocales(i18n)) expect(map.get(l.key)).toBe(previewPath(l.key, 'index.html'));
    for (const l of PREVIEW_LOCALES.filter((x) => !finishedLocales(i18n).includes(x))) expect(map.get(l.key)).toBe(`/${l.key === 'dk' ? 'dk' : l.key}/`);
  });
});

describe.each(TRANSLATED_LOCALES.filter((l) => i18n.tables[l.key]))('revolution i18n: $key table', (locale) => {
  const table = i18n.tables[locale.key] as Record<string, string>;
  const entries = Object.entries(table);

  it('covers every English string of the page (nothing is left in English by accident)', () => {
    const missing = [...required].filter((k) => lookup(table, k, locale.key) === undefined && !i18n.invariant.has(k));
    expect(missing, `strings without a ${locale.key} translation or an invariant entry:\n${show(missing)}`).toEqual([]);
  });

  it('holds no string that is no longer in the English page', () => {
    const stale = entries.map(([k]) => k).filter((k) => !required.has(k) && !requiredShapes.has(shapeOf(k)));
    expect(stale, `${locale.key} entries whose English string changed or is gone:\n${show(stale)}`).toEqual([]);
  });

  it('does not translate what is declared invariant', () => {
    expect(entries.map(([k]) => k).filter((k) => i18n.invariant.has(k))).toEqual([]);
  });

  it('carries every number over, as English writes it or as the language does', () => {
    // "2.70" may stay (the version of a product) or become "2,70"; no number may be lost or changed.
    // Where the language writes digits for spelled-out numbers, extra digits are fine.
    const same = (k: string, v: string) => {
      const rest = numbersOf(v);
      const kept = numbersOf(k).every((n) => {
        const i = Math.max(rest.indexOf(n), rest.indexOf(localNumber(n, locale.key)));
        if (i < 0) return false;
        rest.splice(i, 1);
        return true;
      });
      return kept && (locale.extraDigits || rest.length === 0);
    };
    const drift = entries.filter(([k, v]) => !same(k, v)).map(([k, v]) => `${k}  =>  ${v}`);
    expect(drift, `numbers differ between English and ${locale.key}:\n${show(drift)}`).toEqual([]);
  });

  it('writes amounts, shares and thousands the way the language does', () => {
    // A number with a currency sign, a percent sign, "×" or "pp", and any number with grouped thousands, is a
    // quantity and never the version of a product, so the English form has no reason to stay.
    const QUANTITY = /[$€£]\d+\.\d+|\d+\.\d+\s?(?:%|×|pp\b)|(?<![\d.,])\d{1,3}(?:,\d{3})+(?:\.\d+)?/g;
    const left = entries.flatMap(([k, v]) => (k.match(QUANTITY) ?? [])
      .map((q) => q.match(/\d[\d.,]*\d/)![0])
      .filter((n) => localNumber(n, locale.key) !== n && numbersOf(v).includes(n))
      .map((n) => `${n} in: ${v}`));
    expect(left, `numbers written the English way in ${locale.key}:\n${show(left)}`).toEqual([]);
  });

  it('keeps the markup of every segment (tags, links and their attributes)', () => {
    const drift = entries.filter(([k, v]) => tagSkeleton(k).join('') !== tagSkeleton(v).join('')).map(([k, v]) => `${k}  =>  ${v}`);
    expect(drift, `tags differ between English and ${locale.key}:\n${show(drift)}`).toEqual([]);
  });

  it('has no empty value, no em dash, no leftover whitespace and no banned word', () => {
    const bad = entries.filter(([, v]) => v.trim() === '' || v !== v.trim() || /\s{2,}/.test(v) || v.includes('—') || /definic/i.test(v)).map(([k]) => k);
    expect(bad).toEqual([]);
  });

  it('writes script strings that are safe inside a JavaScript string', () => {
    const scripty = i18n.script.map(scriptTextOf);
    const bad = [...scripty, ...i18n.css.map((e) => e.text)].filter((k) => /['"`\\<>]|\$\{/.test(table[k] ?? ''));
    expect(bad, `script strings with a quote, backslash, backtick or angle bracket in ${locale.key}:\n${show(bad)}`).toEqual([]);
  });

  it('builds a complete page: no string left English, language and direction set', () => {
    const built = buildLocalePage('index.html', sources.get('index.html') as string, locale, i18n);
    expect(built.missing).toEqual([]);
    expect(built.html).toContain(`<html lang="${locale.htmlLang}" dir="${locale.dir}">`);
    expect(built.html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(built.html).toContain(`<link rel="alternate" hreflang="${locale.hreflang}" href="https://wojciech.io/revolution/${locale.key}/">`);
    expect(built.html).toContain('<link rel="alternate" hreflang="x-default" href="https://wojciech.io/revolution/">');
    expect(built.html).not.toMatch(/\b(?:src|href)="(?:assets|fonts|vendor)\//);
    expect(built.html).toMatch(/<link rel="stylesheet" href="\/revolution\/assets\/home\/home\.css(\?v=[0-9a-f]{10})?"/);
  });

  it('says the structured data of the problem pages in the language too', () => {
    for (const page of TRANSLATED_PAGES.filter((p) => p.startsWith('solutions'))) {
      const said = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .flatMap((m) => [...m[1].matchAll(/"(?:name|text)":("(?:[^"\\]|\\.)*")/g)].map((x) => JSON.parse(x[1]) as string));
      const source = sources.get(page) as string;
      const english = said(source);
      expect(english.length).toBeGreaterThan(0);
      const left = said(buildLocalePage(page, source, locale, i18n).html).filter((v, i) => v === english[i] && !i18n.invariant.has(v) && table[v] !== v);
      expect(left, page).toEqual([]);
    }
  });

  it('hands the React app its language, the language links and the table', () => {
    const built = buildLocalePage('index.html', sources.get('index.html') as string, locale, i18n);
    const json = /<script type="application\/json" id="rev-i18n">([^<]*)<\/script>/.exec(built.html)?.[1];
    expect(json, 'no #rev-i18n config in the page').toBeTruthy();
    const config = JSON.parse(json as string) as { lang: string; langs: Array<{ key: string; href: string | null }>; t?: Record<string, string>; ts: string; pages: string[] };
    expect(config.lang).toBe(locale.key);
    // The table is a file of its own, shared by every page of the language and preloaded by the head.
    expect(config.t).toBeUndefined();
    const file = built.files.find((f) => `/revolution/${f.path}` === config.ts);
    expect(file, `the page ships ${config.ts}`).toBeTruthy();
    expect(JSON.parse(file!.content)).toEqual(table);
    expect(built.html).toContain(`<link rel="preload" href="${config.ts}" as="fetch" type="application/json" crossorigin>`);
    expect(config.pages).toEqual([...TRANSLATED_PAGES]);
    expect(config.langs.find((l) => l.key === locale.key)?.href).toBe(previewPath(locale.key, 'index.html'));
  });

  it('sends the language list of the 404 page to each Home, with no hreflang links', () => {
    const built = buildLocalePage('404.html', sources.get('404.html') as string, locale, i18n);
    const json = /<script type="application\/json" id="rev-i18n">([^<]*)<\/script>/.exec(built.html)?.[1];
    const config = JSON.parse(json as string) as { langs: Array<{ key: string; href: string | null }> };
    expect(config.langs.map((l) => l.href).filter((h) => h?.endsWith('404.html'))).toEqual([]);
    expect(built.html).not.toContain('rel="alternate"');
  });
});

if (locales().includes('de')) {
  describe('revolution i18n: German register', () => {
    it('addresses the reader as Sie, never du', () => {
      const table = i18n.tables.de as Record<string, string>;
      const du = Object.values(table).filter((v) => /\b(du|dich|dir|dein|deine|deinen|deinem|deiner|euch)\b/.test(v));
      expect(du).toEqual([]);
    });
  });
}

function cssFiles(dir = join(root, 'public/revolution/assets')): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? cssFiles(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : []));
}

function locales(): string[] {
  return Object.keys(i18n.tables);
}

describe('revolution i18n: registry', () => {
  it('has a table file only for a registered language and none for English', () => {
    const files = readdirSync(join(root, 'src/data/revolution-i18n')).filter((f) => f.endsWith('.json') && !f.startsWith('_'));
    const known = new Set(TRANSLATED_LOCALES.map((l) => `${l.key}.json`));
    expect(files.filter((f) => !known.has(f))).toEqual([]);
  });

  it('keeps every invariant string and every script entry in the page', () => {
    const goneInvariant = [...i18n.invariant].filter((k) => !required.has(k));
    expect(goneInvariant, `invariant entries no longer in the English page:\n${show(goneInvariant)}`).toEqual([]);
    const html = sources.get('index.html') as string;
    const goneScript = i18n.script.filter((e) => !scriptHasEntry(html, e));
    expect(goneScript, `script entries whose code changed or is gone:\n${show(goneScript)}`).toEqual([]);
    const css = cssFiles().map((f) => readFileSync(f, 'utf8')).join('\n') + html;
    const goneCss = i18n.css.filter((e) => !css.includes(`content:"${e.text}"`)).map((e) => e.text);
    expect(goneCss, `css strings no longer in a stylesheet of the preview:\n${show(goneCss)}`).toEqual([]);
  }, 30000);

  it('keeps the list of languages in step with the language list of the page', () => {
    const home = sources.get('index.html') as string;
    const codes = [...(/<div class="lang__p"[\s\S]*?<ul>([\s\S]*?)<\/ul>/.exec(home)?.[1] ?? '').matchAll(/<b>([A-Z]{2})<\/b>/g)].map((m) => m[1]);
    expect(codes).toEqual(PREVIEW_LOCALES.map((l) => l.code));
  });

  it('links the English page to the translated previews and no unfinished language into /revolution/', () => {
    const out = buildEnglishPreviewPage('index.html', sources.get('index.html') as string, i18n);
    for (const l of finishedLocales(i18n)) expect(out).toContain(`href="${previewPath(l.key, 'index.html')}"`);
    for (const l of PREVIEW_LOCALES.filter((x) => !finishedLocales(i18n).includes(x))) expect(out).not.toContain(`href="${previewPath(l.key, 'index.html')}"`);
  });

  it('holds the prerendered page, not an empty shell (run apps/revolution-home/scripts/prerender.mjs)', () => {
    const html = sources.get('index.html') as string;
    expect(html).not.toContain('<div id="root"></div>');
    expect(html).toMatch(/<div id="root">[\s\S]*<main id="main">[\s\S]*<section class="hero"/);
    expect(html).toContain('<section class="mhero"');
    expect(html).toContain('class="lang__p"');
  });

  it('keeps the interaction strings apart from the page strings, sorted and unique', () => {
    const page = new Set(keysOf(sources.get('index.html') as string));
    expect(i18n.states.filter((k) => page.has(k))).toEqual([]);
    expect(new Set(i18n.states).size).toBe(i18n.states.length);
  });

  it('keeps the code that each script patch changes, and builds the patched copy', () => {
    for (const [key, patches] of Object.entries(SCRIPT_PATCHES)) {
      for (const p of patches ?? []) {
        expect(readFileSync(join(root, 'public/revolution', p.file), 'utf8').includes(p.find), `${p.file} no longer has ${p.find}`).toBe(true);
      }
      const locale = PREVIEW_LOCALES.find((l) => l.key === key);
      if (!locale || !i18n.tables[locale.key]) continue;
      const built = buildLocalePage('index.html', sources.get('index.html') as string, locale, i18n);
      expect(built.files.length).toBe(patches?.length);
      for (const p of patches ?? []) expect(built.html).not.toContain(`/revolution/${p.file}`);
    }
  });

  it('only registers translated pages that exist', () => {
    for (const p of TRANSLATED_PAGES) expect(existsSync(join(root, 'public/revolution', p))).toBe(true);
  });
});

describe('asset paths on translated pages', () => {
  it('makes every candidate of a srcset absolute, not only the first', () => {
    const img = '<img src="assets/a.webp" srcset="assets/a-m.webp 600w, assets/a-1200.webp 1200w,assets/a.webp 1800w" alt="">';
    expect(absolutizeAssets(img)).toBe(
      '<img src="/revolution/assets/a.webp" srcset="/revolution/assets/a-m.webp 600w, /revolution/assets/a-1200.webp 1200w,/revolution/assets/a.webp 1800w" alt="">',
    );
  });
});
