import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  APPS, CHROME_INVARIANT, CHROME_OWN, ESPRESSO, FOOT, GROUPS, LENSES, ME, PROBLEMS, PROOF, QUOTES, READ, ROLES, STAGES,
  chromeHref, chromeText,
} from '../data/chrome';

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
const inData = [
  ...GROUPS.map((g) => g.label),
  ...[...PROOF, ...APPS, ...PROBLEMS, ...ROLES, ...STAGES, ...READ, ESPRESSO, ...ME, ...LENSES].flatMap((l) => [l.t, l.d]),
  ...QUOTES.map((q) => q.role),
  ...FOOT.flatMap((f) => [f.h, ...f.links.map((l) => l.t)]),
];
const APP_NAMES = new Set<string>([...APPS.map((a) => a.t), ...QUOTES.map((q) => q.role)]);

describe('menu and footer of the Astro pages', () => {
  it.each(LANGS)('has every word in %s', (l) => {
    const t = table(l);
    const missing = [...new Set([...asked, ...inData])].filter(
      (w) => !(w in t) && !CHROME_OWN[w]?.[l] && !CHROME_INVARIANT.has(w) && !APP_NAMES.has(w),
    );
    expect(missing).toEqual([]);
  });

  it('gives every own word all eight languages', () => {
    for (const [w, t] of Object.entries(CHROME_OWN)) expect(Object.keys(t).sort(), w).toEqual([...LANGS].sort());
  });

  it('links to the page in the same language, and to English where there is only one', () => {
    expect(chromeHref('/work/', 'pl')).toBe('/pl/work/');
    expect(chromeHref('/work/', 'en')).toBe('/work/');
    expect(chromeHref('/solutions/funnel-drops/', 'de')).toBe('/solutions/funnel-drops/');
    expect(chromeHref('/insights/', 'jp')).toBe('/insights/');
    expect(chromeHref('https://open.spotify.com/', 'pl')).toBe('https://open.spotify.com/');
  });

  it('translates', () => expect(chromeText('pl')('Read')).not.toBe('Read'));
});
