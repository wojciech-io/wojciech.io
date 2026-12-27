import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { NOTE_PUBLISHED, NOTES_CHANGED } from '../../src/data/rootSeo';
import { TITLE_LIMIT } from '../../src/data/site';
import { PREVIEW_LOCALES } from '../../src/data/revolution-i18n/locales';
import { rootPath } from '../../src/lib/rootPages';
import { DIST, html, jsonLd, linkHref, meta, requireDist, text } from './helpers';

/**
 * The metadata audit of every page in the sitemap, 17.12.2026, held fixed: the sitemap lists only pages that may be
 * indexed and are their own canonical, every hreflang link is returned, the short notes read as dated articles,
 * the site name goes after a title only where both fit, no city in what a search result or a share card shows,
 * one role for the person everywhere, and every share picture is a real 1200 × 630 file.
 */

requireDist();
const SITE = 'https://wojciech.io';
const sitemap = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f)).flatMap((f) => [...text(`/${f}`).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '')));
const page = new Map(sitemap.map((path) => [path, html(path)]));
const hreflangs = (doc: string): Array<[string, string]> =>
  [...doc.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
const blocks = (doc: string) => jsonLd(doc) as Array<Record<string, unknown>>;

describe('sitemap', () => {
  it('lists each page once, every one indexable and its own canonical', () => {
    expect(sitemap.length).toBeGreaterThan(500);
    expect(new Set(sitemap).size).toBe(sitemap.length);
    const bad = sitemap.filter((path) => {
      const doc = page.get(path)!;
      return /<meta name="robots" content="noindex/.test(doc) || linkHref(doc, 'canonical') !== SITE + path;
    });
    expect(bad).toEqual([]);
  });
});

describe('hreflang', () => {
  it('every page a page names in its hreflang set names it back, with x-default and itself', () => {
    const bad: string[] = [];
    for (const [path, doc] of page) {
      const set = hreflangs(doc);
      if (!set.length) continue;
      if (!set.some(([lang]) => lang === 'x-default')) bad.push(`${path}: no x-default`);
      if (!set.some(([, href]) => href === SITE + path)) bad.push(`${path}: not in its own set`);
      for (const [lang, href] of set) {
        if (lang === 'x-default') continue;
        const target = href.replace(SITE, '');
        const other = page.get(target);
        if (!other) bad.push(`${path} -> ${target}: not in the sitemap`);
        else if (!hreflangs(other).some(([, back]) => back === SITE + path)) bad.push(`${path} -> ${target}: not returned`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the model comparison hubs and the English and Arabic pairs carry a set', () => {
    for (const path of ['/compare/', '/de/compare/', '/pl/compare/', '/now/', '/ar/now/', '/resources/', '/apps/notchcue/', '/ai-systems/', '/ar/insights/']) {
      expect(hreflangs(page.get(path)!).length, path).toBeGreaterThan(2);
    }
  });
});

describe('the short notes under /insights/', () => {
  const notes = Object.keys(NOTE_PUBLISHED);
  it('are dated articles in every language', () => {
    for (const note of notes) {
      for (const l of PREVIEW_LOCALES) {
        const path = rootPath(note, l.key);
        const doc = page.get(path);
        expect(doc, path).toBeDefined();
        expect(meta(doc!, 'og:type'), path).toBe('article');
        expect(meta(doc!, 'article:published_time'), path).toBe(`${NOTE_PUBLISHED[note]}T00:00:00.000Z`);
        const article = blocks(doc!).find((b) => b['@type'] === 'BlogPosting');
        expect(article, path).toBeDefined();
        expect(article!.datePublished, path).toBe(NOTE_PUBLISHED[note]);
        expect(article!.dateModified, path).toBe(NOTES_CHANGED);
        expect(article!.headline, path).toBeTruthy();
        expect(String(article!.image), path).toMatch(/^https:\/\/wojciech\.io\/og\/site\//);
        expect((article!.author as Record<string, string>)['@id'], path).toBe(`${SITE}/#person`);
      }
    }
  });
});

describe('AI Espresso', () => {
  it('the newsletter page describes the newsletter and the podcast in every language', () => {
    for (const l of PREVIEW_LOCALES) {
      const types = blocks(page.get(rootPath('newsletter.html', l.key))!).map((b) => b['@type']);
      expect(types, l.key).toEqual(expect.arrayContaining(['Periodical', 'PodcastSeries']));
    }
  });
});

describe('titles', () => {
  it('carry the site name only where title and name fit in the limit', () => {
    const long = sitemap.filter((path) => {
      const title = /<title>([^<]*)<\/title>/.exec(page.get(path)!)?.[1] ?? '';
      return title.endsWith(' · wojciech.io') && title.length > TITLE_LIMIT;
    });
    expect(long).toEqual([]);
  });
});

describe('one person, no place', () => {
  it('the Person on every page has the role the Home states', () => {
    const roles = new Set(sitemap.flatMap((path) => blocks(page.get(path)!).filter((b) => b['@id'] === `${SITE}/#person`).map((b) => b.jobTitle)));
    expect([...roles]).toEqual(['AI-native revenue operator']);
    expect(text('/llms.txt')).toContain('AI-native revenue operator');
  });

  it('no city in a description, a share card text or the structured data, apart from the case page of the City of Łódź', () => {
    const city = /Berlin|Barcelona|Madrid|Łódź|Lodz|Łodzi|Warsaw|Warszaw|الرياض/;
    const bad = sitemap.filter((path) => !path.endsWith('/work/city-of-lodz/')).filter((path) => {
      const doc = page.get(path)!;
      const shown = [meta(doc, 'description'), meta(doc, 'og:description'), meta(doc, 'og:title'), JSON.stringify(blocks(doc))].join(' ');
      return city.test(shown);
    });
    expect(bad).toEqual([]);
  });
});

describe('share pictures', () => {
  it('every page in the sitemap points at a 1200 × 630 picture that is built', async () => {
    const pictures = new Set(sitemap.map((path) => new URL(meta(page.get(path)!, 'og:image') ?? '', SITE).pathname));
    const bad: string[] = [];
    for (const picture of pictures) {
      const file = join(DIST, picture);
      if (!existsSync(file)) { bad.push(`${picture}: missing`); continue; }
      const { width, height } = await sharp(file).metadata();
      if (width !== 1200 || height !== 630) bad.push(`${picture}: ${width}x${height}`);
    }
    expect(bad).toEqual([]);
  }, 60_000);

  it('no article keeps one of the four drawn charts without a title', () => {
    const drawn = sitemap.filter((path) => (meta(page.get(path)!, 'og:image') ?? '').includes('/images/insights/share/'));
    expect(drawn).toEqual([]);
  });
});
