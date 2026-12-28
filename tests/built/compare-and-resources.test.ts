import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEAD_MAGNETS } from '../../src/data/leadMagnets';
import { MAGNETS_BY_LANG } from '../../src/data/leadMagnetsByLang';

const DIST = join(process.cwd(), 'dist');
const read = (path: string) => readFileSync(join(DIST, path, 'index.html'), 'utf8');
type Node = Record<string, any>;
const data = (html: string): Node[] =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const x = JSON.parse(m[1]);
    return x['@graph'] ?? (Array.isArray(x) ? x : [x]);
  });
const DAY = /^\d{4}-\d{2}-\d{2}$/;

describe('the model comparison index', () => {
  it.each(['', 'pl/', 'de/', 'es/', 'it/', 'dk/', 'no/', 'jp/', 'ar/'])('/%scompare/ is dated, names its sources and links only to pages that exist', (l) => {
    const html = read(`${l}compare`);
    const page = data(html).find((n) => n['@type'] === 'CollectionPage' && n.mainEntity)!;
    expect(page.dateModified).toMatch(DAY);
    expect(html).toContain(`datetime="${page.dateModified}"`);
    expect(page.citation.length).toBeGreaterThanOrEqual(2);
    for (const c of page.citation) expect(html).toContain(`href="${c.url}"`);
    expect(page.mainEntity.itemListElement.length).toBeGreaterThan(0);
    for (const item of page.mainEntity.itemListElement) {
      expect(existsSync(join(DIST, new URL(item.url).pathname, 'index.html')), item.url).toBe(true);
    }
  });

  it.each(Object.keys(MAGNETS_BY_LANG))('/%s/compare/ links the articles in its own language', (l) => {
    const main = /<main[\s\S]*<\/main>/.exec(read(`${l}/compare`))?.[0] ?? '';
    expect(main).toContain(`href="/${l}/insights/claude-`);
    expect(main).not.toContain('href="/insights/');
    // As many as in English: a translated title does not drop an article from the list.
    const count = (html: string) => data(html).find((n) => n['@type'] === 'CollectionPage' && n.mainEntity)!.mainEntity.itemListElement.length;
    expect(count(read(`${l}/compare`))).toBe(count(read('compare')));
  });
});

describe('the download pages', () => {
  const pages = [['', LEAD_MAGNETS] as const, ...Object.entries(MAGNETS_BY_LANG).map(([l, list]) => [`${l}/`, list] as const)].flatMap(([base, list]) =>
    list.map((m) => [`${base}resources/${m.slug}`, base, m] as const),
  );

  it.each(pages)('%s says what it is, when it changed and where to read on', (path, base, magnet) => {
    const html = read(path);
    const node = data(html).find((n) => n['@type'] === 'LearningResource')!;
    expect(node.dateModified).toBe(magnet.updated);
    expect(node.datePublished).toBe(magnet.published);
    expect(node.hasPart).toHaveLength(magnet.files.length);
    // A gated file is named, never addressed.
    expect(node.hasPart.some((f: Node) => f.url)).toBe(!magnet.gated);
    expect(html).toContain(`href="/${base}solutions/"`);
    for (const lang of Object.keys(MAGNETS_BY_LANG)) expect(html).toContain(`href="https://wojciech.io/${lang}/resources/${magnet.slug}/"`);
    for (const f of magnet.files) expect(html).toContain(`href="${f.href}"`);
    for (const r of magnet.related) expect(existsSync(join(DIST, r.href, 'index.html')), r.href).toBe(true);
  });
});
