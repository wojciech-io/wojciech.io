import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHROME_INVARIANT, CHROME_OWN, FOOT, chromeHref, chromeText } from '../data/chrome';
import { MENU_WORDS } from '../lib/menu/data';

const LANGS = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'] as const;
const src = resolve(process.cwd(), 'src');
const table = (l: string): Record<string, string> => JSON.parse(readFileSync(resolve(src, `data/revolution-i18n/${l}.json`), 'utf8'));

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)]));
/** Every word a template asks for with t('…'), in files that use chromeText. */
const asked = new Set(
  walk(src)
    .filter((f) => f.endsWith('.astro'))
    .map((f) => readFileSync(f, 'utf8'))
    .filter((s) => s.includes('chromeText('))
    .flatMap((s) => [...s.matchAll(/\bt\('((?:[^'\\]|\\.)+)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"))),
);
const inData = [...MENU_WORDS, ...FOOT.flatMap((f) => [f.h, ...f.links.map((l) => l.t)])];
/** Names and quotes, the same in every language. */
const invariant = new Set<string>(JSON.parse(readFileSync(resolve(src, 'data/revolution-i18n/_invariant.json'), 'utf8')));

describe('menu and footer of the Astro pages', () => {
  it.each(LANGS)('has every word in %s', (l) => {
    const t = table(l);
    const missing = [...new Set([...asked, ...inData])].filter(
      (w) => !(w in t) && !CHROME_OWN[w]?.[l] && !CHROME_INVARIANT.has(w) && !invariant.has(w),
    );
    expect(missing).toEqual([]);
  });

  it('gives every own word all eight languages', () => {
    for (const [w, t] of Object.entries(CHROME_OWN)) expect(Object.keys(t).sort(), w).toEqual([...LANGS].sort());
  });

  it('links to the page in the same language, and to English where there is only one', () => {
    expect(chromeHref('/work/', 'pl')).toBe('/pl/work/');
    expect(chromeHref('/work/', 'en')).toBe('/work/');
    expect(chromeHref('/solutions/funnel-drops/', 'de')).toBe('/de/solutions/funnel-drops/');
    expect(chromeHref('/apps/lekto/', 'de')).toBe('/de/apps/lekto/');
    expect(chromeHref('/insights/', 'jp')).toBe('/jp/insights/');
    expect(chromeHref('https://open.spotify.com/', 'pl')).toBe('https://open.spotify.com/');
  });

  it('links AI Wrapped in a language only once that page exists', () => {
    const own = readdirSync(resolve('src/pages'), { withFileTypes: true }).some(
      (d) => d.isDirectory() && readdirSync(resolve('src/pages', d.name)).includes('wrapped.astro'),
    );
    expect(chromeHref('/wrapped/', 'pl')).toBe(own ? '/pl/wrapped/' : '/wrapped/');
    expect(chromeHref('/wrapped/', 'en')).toBe('/wrapped/');
  });

  it('keeps Tools and Now in the last row of the footer, their only link from every page', () => {
    const foot = readFileSync(resolve(src, 'components/layout/Footer.astro'), 'utf8');
    for (const href of ["'/resources/'", '/${locale}/resources/', "'/now/'"]) expect(foot).toContain(href);
    expect(foot).not.toContain('pf__more');
  });

  it('translates', () => expect(chromeText('pl')('Read')).not.toBe('Read'));
});

// Light is the default everywhere; only a choice made on the site (`ws-theme`) changes it, never the system setting.
describe('theme of the Astro pages', () => {
  const layout = readFileSync('src/layouts/Layout.astro', 'utf8');
  const script = layout.match(/<script is:inline>\s*(\(function\(\) \{\s*var d = document\.documentElement, t = null;[\s\S]*?\}\)\(\);)/)?.[1] ?? '';
  const run = (stored: Record<string, string>) => {
    const d = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
    const metas = [{ content: '' }, { content: '' }];
    new Function('document', 'localStorage', 'matchMedia', 'window', script)(
      { documentElement: d, querySelectorAll: () => metas },
      { getItem: (k: string) => stored[k] ?? null },
      () => ({ matches: true }),
      { matchMedia: () => ({ matches: true }) },
    );
    return [d.dataset.theme, d.style.colorScheme, ...metas.map((m) => m.content)];
  };

  it.each([
    [{}, 'light', '#FFFFFF'],
    [{ theme: 'dark' }, 'light', '#FFFFFF'],
    [{ 'ws-theme': 'system' }, 'light', '#FFFFFF'],
    [{ 'ws-theme': 'light' }, 'light', '#FFFFFF'],
    [{ 'ws-theme': 'dark' }, 'dark', '#0A0A0A'],
  ])('%j gives %s', (stored, theme, bar) => {
    expect(run(stored as Record<string, string>)).toEqual([theme, theme === 'dark' ? 'dark' : 'only light', bar, bar]);
  });

  it('never reads the system setting', () => {
    for (const f of ['src/layouts/Layout.astro', 'src/components/layout/Header.astro']) expect(readFileSync(f, 'utf8')).not.toContain('prefers-color-scheme');
  });
});
