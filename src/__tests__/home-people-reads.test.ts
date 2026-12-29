import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { homeReads } from '../../apps/revolution-home/scripts/home-reads';
import { homeSections } from '../../apps/revolution-home/scripts/home-sections.mjs';
import { references } from '../../apps/revolution-home/src/data/about';
import { ON_HOME, quotes } from '../../apps/revolution-home/src/data/home-quotes';
import { TRANSLATED_LOCALES } from '../data/revolution-i18n/locales';
import { lookup } from '../lib/revolutionI18n';
import { mountPage } from '../lib/mountRoot';
import { buildLocalePage, loadRevolutionI18n } from '../lib/revolutionLocalePages';
import { rootHref } from '../lib/rootPages';

describe('Newest reads', () => {
  it('orders published MDX by date then slug, skips incomplete covers and falls back per article', () => {
    const root = mkdtempSync(join(tmpdir(), 'home-reads-'));
    const articles = join(root, 'src/content/insights');
    const covers = join(root, 'public/revolution/h/covers');
    mkdirSync(join(articles, 'pl'), { recursive: true });
    mkdirSync(covers, { recursive: true });
    function post(slug: string, day: number, draft = false) {
      writeFileSync(join(articles, slug + '.mdx'), [
        '---', `title: "Title: ${slug}"`, 'description: >-', '  Cost: $2.50 per task. Second sentence.',
        `publishedAt: 2026-01-${day}`, 'category: Products', `draft: ${draft}`, '---', 'word '.repeat(900),
      ].join('\n'));
      if (slug.includes('/') || slug === 'missing') return;
      for (const suffix of ['', '-s', '-d', '-d-s']) {
        if (slug !== 'partial' || suffix !== '-d-s') writeFileSync(join(covers, slug + suffix + '.webp'), '');
      }
    }
    try {
      post('future', 22);
      post('draft', 21, true);
      post('missing', 20);
      post('partial', 19);
      post('older', 14);
      post('z', 18);
      post('b', 15);
      post('a', 15);
      post('pl/a', 15);
      post('pl/b', 15, true);
      const posts = homeReads(root, new Date('2026-01-21T12:00Z'));
      expect(posts.map((p) => p.slug)).toEqual(['z', 'a', 'b']);
      expect(posts[0]).toMatchObject({ category: 'Products', date: '2026-01-18' });
      expect(posts[1].copy.pl).toEqual({ title: 'Title: pl/a', summary: 'Cost: $2.50 per task.', minutes: 5 });
      const html = homeSections('<section aria-labelledby="reads-h"></section>', 'pl', posts);
      expect(html).toContain('Title: pl/a');
      expect(html).toContain('lang="en" dir="ltr">Title: b');
      expect(html).not.toContain('Title: pl/b');
      expect(html.match(/<h3 /g)).toHaveLength(3);
      expect(html.match(/<p /g)).toHaveLength(1);
      expect(html).toContain('href="https://wojciech.io/insights/a/"');
      const ctx = { lang: 'pl', here: '/pl/', own: ['insights/a/'], pages: [] };
      expect(rootHref('https://wojciech.io/insights/a/', ctx)).toBe('/pl/insights/a/');
      expect(rootHref('https://wojciech.io/insights/b/', ctx)).toBe('/insights/b/');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('Prerendered voices and reading list', () => {
  const i18n = loadRevolutionI18n();
  const { tables, reads } = i18n;
  const shell = readFileSync('public/revolution/index.html', 'utf8');
  // The shell is prerendered by React, so React itself says how a piece of text is written in it.
  const escaped = (value: string) => renderToStaticMarkup(createElement(Fragment, null, value));
  const sections = shell.match(/<section [^>]*(?:id="people"|aria-labelledby="reads-h")[^>]*>[\s\S]*?<\/section>/g)!.join('');

  // Keep the language menu required by the preview builder and only the sections under test.
  const menu = shell.match(/<div class="lang__p"[^>]*>[\s\S]*?<\/ul><\/div>/)![0];
  const meta = shell.match(/<title>[^<]+<\/title>|<meta name="description"[^>]+>/g)!.join('');
  const fixture = `<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow">${meta}</head><body>${menu}${sections}</body></html>`;

  it('renders the English originals without translation controls and one active selector', () => {
    const html = homeSections(sections, 'en', reads);
    expect(html.match(/<blockquote [^>]*lang="en" dir="ltr"/g)).toHaveLength(ON_HOME.length);
    for (const name of ON_HOME) {
      const person = references.find((r) => r.name === name)!;
      expect(html).toContain(escaped(`“${person.text}”`));
    }
    expect(html).not.toContain('Translated from English');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/aria-controls="voice-/g)).toHaveLength(ON_HOME.length);
    expect(html).toContain(`${references.length - ON_HOME.length} more people I worked with`);
    expect(reads).toHaveLength(3);
    for (const post of reads) expect(html).toContain(`href="https://wojciech.io/insights/${post.slug}/"`);
  });

  it.each(TRANSLATED_LOCALES)('renders every ON_HOME translation and article in $key', (locale) => {
    const { key } = locale;
    if (key === 'en') throw new Error('Expected a translated locale');
    const table = tables[key]!;
    const preview = buildLocalePage('index.html', fixture, locale, i18n);
    expect(preview.missing).toEqual([]);
    const own = reads.filter((p) => p.copy[key]).map((p) => `insights/${p.slug}/`);
    const html = mountPage(preview.html, 'index.html', locale, own);
    expect(html).toContain(`href="/${key}/about/#references"`);
    for (const person of ON_HOME) {
      expect(quotes[person][key].trim()).toBeTruthy();
      expect(html).toContain(quotes[person][key]);
    }
    expect(html).toContain(table['Translated from English']);
    expect(html).toContain(table['Show original']);
    expect(table['Show translation']).toBeTruthy();
    for (const [i, post] of reads.entries()) {
      const copy = post.copy[key] ?? post.copy.en;
      expect(html).toContain(`href="${post.copy[key] ? '/' + key : ''}/insights/${post.slug}/"`);
      expect(html).toContain(escaped(copy.title));
      expect(html).toContain(lookup(table, `${copy.minutes} min read`, key));
      if (i === 0) expect(html).toContain(escaped(copy.summary));
    }
  });
});
