import { describe, it, expect, beforeAll } from 'vitest';
import { html, jsonLd, requireDist } from './helpers';

/**
 * The Dataset on /models/ in every language. Search Console flagged a missing `license` on 2026-12-20.
 *
 * The page does NOT set one, on purpose. The scores come from other people's lists, and the repository's own notes
 * (src/data/model-lists/*.txt, "terms:") record that twenty of the lists are CC BY 4.0 through their publishers,
 * that seven (Artificial Analysis) have no reuse terms at all, and that one is software under Apache-2.0. A license
 * on the whole set would claim rights the page does not have. Until the owner decides what applies (see the pull
 * request that added this test), a license, if it is ever added, has to be the address of a page that states the
 * terms, never a name picked to make a report go away.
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

  it('claims no license it has not been given', () => {
    const set = all.find((n) => n['@type'] === 'Dataset')!;
    if ('license' in set) expect(String(set.license), 'a license must be the address of a page that states the terms').toMatch(/^https:\/\/wojciech\.io\//);
  });

  it('keeps the other structured data of the page whole', () => {
    const types = all.map((n) => n['@type']);
    for (const type of ['BreadcrumbList', 'CollectionPage', 'FAQPage', 'WebSite', 'Person']) expect(types, type).toContain(type);
    const faq = all.find((n) => n['@type'] === 'FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.length).toBeGreaterThan(5);
    for (const q of faq.mainEntity) {
      expect(q.name.length).toBeGreaterThan(10);
      expect(q.acceptedAnswer.text.length).toBeGreaterThan(20);
    }
    const crumbs = all.find((n) => n['@type'] === 'BreadcrumbList') as { itemListElement: { position: number; item: string }[] };
    expect(crumbs.itemListElement.map((c) => c.position)).toEqual([1, 2]);
    for (const c of crumbs.itemListElement) expect(c.item).toMatch(/^https:\/\/wojciech\.io\//);
  });
});
