import { describe, expect, it } from 'vitest';
import { COMPANIES } from '../../apps/revolution-home/src/data/companies';
import { PREVIEW_LOCALES } from '../../src/data/revolution-i18n/locales';
import { MOUNTED_PAGES } from '../../src/lib/mountRoot';
import { rootPath } from '../../src/lib/rootPages';
import { assetExists, html, htmlLang, jsonLd, linkHref, meta, requireDist } from './helpers';

/** Every case study and every app says what it is, in the words of its own page (22.12.2026). */
requireDist();
type Block = Record<string, unknown>;
const SITE = 'https://wojciech.io';
const inAll = (folder: string) => MOUNTED_PAGES.filter((p) => p.startsWith(folder)).flatMap((p) => PREVIEW_LOCALES.map((l) => [rootPath(p, l.key), p] as const));
/** The one block of the page with this id, checked against what the page shows about itself. */
function own(path: string, id: string): Block {
  const doc = html(path);
  const found = (jsonLd(doc) as Block[]).filter((b) => b['@id'] === `${SITE}${path}#${id}`);
  expect(found, path).toHaveLength(1);
  expect(found[0].url, path).toBe(linkHref(doc, 'canonical'));
  expect(found[0].description, path).toBe(meta(doc, 'description')!.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#34;/g, '"').replace(/&amp;/g, '&'));
  // a course names the language it is taught in, everything else the language of its page
  expect(found[0].inLanguage, path).toBe(id === 'course' ? 'pl' : htmlLang(doc));
  if (found[0].image) expect(assetExists(String(found[0].image).replace(SITE, '')), path).toBe(true);
  return found[0];
}

describe('case studies', () => {
  const pages = inAll('work/');
  it('are 20 pages in nine languages', () => expect(pages).toHaveLength(180));
  it('are articles by the person, about the company the page names', () => {
    for (const [path, page] of pages) {
      const b = own(path, 'case');
      expect(b['@type'], path).toBe('Article');
      expect(b.headline, path).toBeTruthy();
      expect((b.author as Block)['@id'], path).toBe(`${SITE}/#person`);
      expect((b.about as Block | undefined)?.name, path).toBe(COMPANIES.find((c) => page === `work/${c.slug}.html`)?.name);
    }
  });
});

const EVERY = ['', '/pl', '/de', '/es', '/it', '/dk', '/no', '/jp', '/ar'];
describe('apps', () => {
  it.each(inAll('apps/').map(([path]) => path))('%s is a web application', (path) => {
    const b = own(path, 'app');
    expect(b['@type']).toBe('WebApplication');
    expect(b.applicationCategory).toBe('BusinessApplication');
  });
  it.each(EVERY.flatMap((l) => [`${l}/apps/kade/`, `${l}/apps/notchcue/`]))('%s is a Mac application', (path) => {
    const b = own(path, 'app');
    expect(b['@type']).toBe('SoftwareApplication');
    expect(b.operatingSystem).toMatch(/^macOS/);
    if (b.downloadUrl) expect(assetExists(String(b.downloadUrl).replace(SITE, ''))).toBe(true);
  });
  it.each(EVERY)('%s/apps/: Weft is a web application and Lekto a course', (prefix) => {
    expect(own(`${prefix}/apps/weft/`, 'app')['@type']).toBe('WebApplication');
    expect(own(`${prefix}/apps/lekto/`, 'course')['@type']).toBe('Course');
  });
});
