import { describe, it, expect, beforeAll } from 'vitest';
import { MODELS } from '../../src/data/models';
import { MEDIA } from '../../src/lib/media';
import { html, jsonLd, requireDist } from './helpers';

/**
 * The Dataset on /models/ in every language. Search Console flagged a missing `license` on 2026-12-20.
 *
 * The owner chose CC BY 4.0 for the data of these pages. The scores still come from other people's lists, and the
 * repository's own notes (src/data/model-lists/*.txt, "terms:") record that twenty of them are CC BY 4.0 through their
 * publishers, that seven (Artificial Analysis) have no reuse terms at all, and that one is software under Apache-2.0.
 * So the license is not the bare name of a licence on the whole set: it is the address of the section on
 * /models/method/ that says what may be reused, how to credit it, and that each list keeps its own terms.
 */

const LOCALES = ['', '/pl', '/de', '/es', '/it', '/dk', '/no', '/jp', '/ar'];
const nodes = (doc: string) => jsonLd(doc).flatMap((n) => ((n as { '@graph'?: unknown[] })['@graph'] ?? [n]) as Record<string, unknown>[]);

describe.each(LOCALES)('Dataset on %s/models/', (prefix) => {
  let doc: string;
  let all: Record<string, unknown>[];
  beforeAll(() => {
    requireDist();
    doc = html(`${prefix}/models/`);
    all = nodes(doc);
  });

  it('has exactly one Dataset with the fields Google requires and the ones it recommends that are true', () => {
    const sets = all.filter((n) => n['@type'] === 'Dataset');
    expect(sets).toHaveLength(1);
    const set = sets[0];
    expect(String(set.name).length).toBeGreaterThan(10);
    expect(String(set.description).length).toBeGreaterThan(40);
    expect(set.url).toBe(`https://wojciech.io${prefix}/models/`);
    expect(set['@id']).toBe(`https://wojciech.io${prefix}/models/#data`);
    expect(set.inLanguage).toMatch(/^[a-z]{2}(-[A-Z]{2})?$/);
    expect(set.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(set.isAccessibleForFree).toBe(true);
    expect(set.variableMeasured).toEqual(expect.arrayContaining(['score', 'price per job']));
    const sources = set.isBasedOn as string[];
    expect(sources.length).toBeGreaterThan(5);
    for (const url of sources) expect(url).toMatch(/^https:\/\//);
  });

  it('names a creator that the page defines, so the reference resolves', () => {
    const set = all.find((n) => n['@type'] === 'Dataset')!;
    const ref = (set.creator as { '@id': string })['@id'];
    expect(all.some((n) => n['@id'] === ref && n['@type'] === 'Person'), ref).toBe(true);
  });

  it('points its license at the page that states the terms, in the same language', () => {
    const set = all.find((n) => n['@type'] === 'Dataset')!;
    expect(set.license).toBe(`https://wojciech.io${prefix}/models/method/#use`);
  });

  it('keeps the other structured data of the page whole', () => {
    const types = all.map((n) => n['@type']);
    for (const type of ['BreadcrumbList', 'CollectionPage', 'WebSite', 'Person']) expect(types, type).toContain(type);
    // The answers live in the ItemList and on the page. Questions nobody can read there do not belong in the data.
    expect(types).not.toContain('FAQPage');
    const crumbs = all.find((n) => n['@type'] === 'BreadcrumbList') as { itemListElement: { position: number; item: string }[] };
    expect(crumbs.itemListElement.map((c) => c.position)).toEqual([1, 2]);
    for (const c of crumbs.itemListElement) expect(c.item).toMatch(/^https:\/\/wojciech\.io\//);
  });
});

describe.each(LOCALES)('the terms on %s/models/method/', (prefix) => {
  it('say how to reuse the data and link the CC BY 4.0 deed', () => {
    requireDist();
    const doc = html(`${prefix}/models/method/`);
    expect(doc).toMatch(/<section[^>]*id="use"/);
    expect(doc).toMatch(/<a href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/(deed\.[a-z]{2})?" rel="license noopener">/);
    expect(doc).toContain('wojciech.io/models, CC BY 4.0');
    expect(doc).toContain('href="#lists"');
  });
});

/** The text of a piece of HTML, as a reader sees it. */
const seen = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

describe.each(LOCALES)('questions on the model pages under %s/models/', (prefix) => {
  it('are in the data of every page, word for word as the page shows them', () => {
    requireDist();
    const wrong: string[] = [];
    for (const { slug } of [...MODELS, ...MEDIA]) {
      const path = `${prefix}/models/${slug}/`;
      const doc = html(path);
      const sets = nodes(doc).filter((n) => n['@type'] === 'FAQPage') as { '@id': string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] }[];
      if (sets.length !== 1) { wrong.push(`${path}: ${sets.length} FAQPage`); continue; }
      if (sets[0]['@id'] !== `https://wojciech.io${path}#faq`) wrong.push(`${path}: ${sets[0]['@id']}`);
      const shown = [...doc.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((x) => `${seen(x[1])}|${seen(x[2])}`);
      const asked = sets[0].mainEntity.map((q) => `${q.name}|${q.acceptedAnswer.text}`);
      if (asked.length < 3) wrong.push(`${path}: ${asked.length} questions`);
      for (const q of asked) {
        if (!shown.includes(q)) wrong.push(`${path}: not on the page: ${q.slice(0, 80)}`);
        if (/\{[^}]+\}|\d{4}-\d{2}-\d{2}/.test(q)) wrong.push(`${path}: a raw value: ${q}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
