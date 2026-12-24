import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEAD_MAGNETS } from '../../src/data/leadMagnets';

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

  it.each(['dk', 'no', 'jp', 'ar'])('/%s/compare/ marks the English articles as English', (l) => {
    const html = read(`${l}/compare`);
    expect(html).toContain('lang="en"');
    // The menu above may link a translated article; the list on the page stays English.
    const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
    expect(main).toContain('href="/insights/claude-');
    expect(main).not.toContain(`href="/${l}/insights/claude-`);
  });
});

describe('the download pages', () => {
  it.each(LEAD_MAGNETS.map((m) => [m.slug, m] as const))('%s says what it is, when it changed and where to read on', (slug, magnet) => {
    const html = read(`resources/${slug}`);
    const node = data(html).find((n) => n['@type'] === 'LearningResource')!;
    expect(node.dateModified).toBe(magnet.updated);
    expect(node.datePublished).toBe(magnet.published);
    expect(node.hasPart).toHaveLength(magnet.files.length);
    // A gated file is named, never addressed.
    expect(node.hasPart.some((f: Node) => f.url)).toBe(!magnet.gated);
    expect(html).toContain('href="/solutions/"');
    for (const r of magnet.related) expect(existsSync(join(DIST, r.href, 'index.html')), r.href).toBe(true);
  });
});
