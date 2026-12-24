import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FEED_PATHS } from '../../src/lib/feedPaths';
import { MOUNTED_PAGES } from '../../src/lib/mountRoot';

/** The feeds, the text files next to them, and the links that lead there. */
const DIST = join(process.cwd(), 'dist');
const read = (p: string) => readFileSync(join(DIST, p), 'utf8');
/** The short worked notes of the React site live under /insights/ too; they have no date and are in no feed. */
const NOTES = new Set(MOUNTED_PAGES.filter((p) => p.startsWith('insights/')).map((p) => p.slice('insights/'.length).replace('.html', '')));
const articles = (locale: string) =>
  readdirSync(join(DIST, locale === 'en' ? 'insights' : `${locale}/insights`), { withFileTypes: true }).filter((d) => d.isDirectory() && !NOTES.has(d.name)).map((d) => d.name);

describe.each(Object.entries(FEED_PATHS))('RSS feed: %s', (locale, path) => {
  const xml = read(path);
  const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1]);

  it('lists every article of its language and nothing else', () => {
    const base = locale === 'en' ? '/insights/' : `/${locale}/insights/`;
    expect(links.map((l) => new URL(l).pathname).sort()).toEqual(articles(locale).map((a) => `${base}${a}/`).sort());
  });

  it('is newest first', () => {
    const dates = [...xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((m) => Date.parse(m[1]));
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  it('names itself and shows an existing picture for every article', () => {
    expect(xml).toContain(`<atom:link href="https://wojciech.io${path}" rel="self"`);
    const pics = [...xml.matchAll(/<media:content url="https:\/\/wojciech\.io([^"]+)"/g)].map((m) => m[1]);
    expect(pics).toHaveLength(links.length);
    expect(pics.filter((p) => !existsSync(join(DIST, p)))).toEqual([]);
  });
});

describe('text files for people and robots', () => {
  it('humans.txt carries a build date and only live profile links', () => {
    const txt = read('humans.txt');
    expect(txt).toMatch(/Updated:\s+\d{4}-\d{2}-\d{2}/);
    expect(txt).not.toContain('luscinetti');
  });

  it('llms.txt names every feed and leaves the preview addresses out', () => {
    const txt = read('llms.txt');
    for (const path of Object.values(FEED_PATHS)) expect(txt).toContain(`https://wojciech.io${path}`);
    expect(txt).not.toContain('/revolution');
    expect(txt).not.toContain('luscinetti');
  });
});

describe('new pages announce the feed of their language', () => {
  it.each([['revolution/index.html', '/rss.xml'], ['revolution/pl/index.html', '/pl/rss.xml'], ['revolution/de/about.html', '/de/rss.xml'], ['revolution/jp/insights.html', '/jp/rss.xml']])('%s -> %s', (page, feed) => {
    const rss = [...read(page).matchAll(/<link rel="alternate" type="application\/rss\+xml"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    expect(rss).toEqual([feed]);
    const visible = [...read(page).matchAll(/<a [^>]*href="([^"]*rss\.xml)"/g)].map((m) => m[1]);
    expect(new Set(visible)).toEqual(new Set([feed]));
  });
});
