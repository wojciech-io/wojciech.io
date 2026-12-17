import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PREVIEW_LOCALES } from '../../src/data/revolution-i18n/locales';
import { MOUNTED_PAGES, NOT_FOUND, RETIRED, ROOT_NOINDEX, mountedLocales } from '../../src/lib/mountRoot';
import { rootHref, rootPath } from '../../src/lib/rootPages';
import { DIST, html, requireDist, text } from './helpers';

/**
 * Every page of the new site at its address on the main domain, in every language it has: head, share card, links,
 * sitemap and the redirects from the preview. What a visitor, Google and LinkedIn get.
 */

requireDist();
const pages = MOUNTED_PAGES.filter((p) => p !== NOT_FOUND).flatMap((page) => mountedLocales(page).map((l) => ({ page, lang: l.key, path: rootPath(page, l.key) })));
const one = (doc: string, re: RegExp) => doc.match(re)?.[1];
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const sitemap = ['sitemap-index.xml', 'sitemap-0.xml', 'sitemap-1.xml'].filter((f) => existsSync(join(DIST, f))).map((f) => text(`/${f}`)).join('\n');
const rules = new Map(text('/_redirects').split('\n').filter((l) => /^\//.test(l)).map((l) => { const [from, to, code] = l.trim().split(/\s+/); return [from, { to, code }]; }));

describe('links of the preview, read on the main domain', () => {
  const ctx = { lang: 'pl', here: '/pl/about/', pages: ['index.html', 'about.html', 'cases.html', 'work/mbank.html'], own: ['insights/', 'insights/a/'] };
  it.each([
    ['cases.html', '/pl/work/'], ['./about.html#now', '/pl/about/#now'], ['/revolution/pl/', '/pl/'], ['/revolution/pl/#work', '/pl/#work'], ['/revolution/', '/pl/'],
    ['work/mbank.html', '/pl/work/mbank/'], ['insights.html', '/pl/insights/'], ['solutions.html', '/solutions/'], ['#main', '/pl/about/#main'],
    ['https://wojciech.io/insights/a/', '/pl/insights/a/'], ['https://wojciech.io/compare/', '/compare/'],
    ['https://cal.com/x', null], ['mailto:a@b.c', null], ['/revolution/demos/relora/index.html', null],
  ])('%s -> %s', (from, to) => expect(rootHref(from, ctx)).toBe(to));
});

describe.each(pages)('$path', ({ page, lang, path }) => {
  const doc = html(path);
  const url = `https://wojciech.io${path}`;

  it('says who it is: one title, one description, its own canonical and og:url', () => {
    expect(doc.match(/<title>/g)).toHaveLength(1);
    expect(doc.match(/<meta name="description"/g)).toHaveLength(1);
    expect(decode(one(doc, /<title>([^<]+)<\/title>/)).length).toBeGreaterThan(10);
    expect(decode(one(doc, /<meta name="description" content="([^"]*)"/)).length).toBeGreaterThan(lang === 'jp' ? 20 : 40);
    expect(one(doc, /<meta property="og:url" content="([^"]+)"/)).toBe(url);
    if (ROOT_NOINDEX.includes(page)) expect(doc).toMatch(/<meta name="robots" content="noindex, follow">/);
    else {
      expect(doc).not.toMatch(/<meta name="robots"[^>]*noindex/);
      expect(one(doc, /<link rel="canonical" href="([^"]+)"/)).toBe(url);
      expect(sitemap).toContain(`<loc>${url}</loc>`);
    }
  });

  it('describes itself to search engines: the questions it answers, the service it offers, where it sits', () => {
    if (ROOT_NOINDEX.includes(page)) return;
    const graph = [...doc.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Record<string, unknown>);
    const types = graph.map((o) => o['@type']);
    expect(types).toContain('Person');
    // FAQPage only with the questions on the page, in its language.
    const asked = (doc.match(/class="x-faq/g) ?? []).length;
    const faq = graph.find((o) => o['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> } | undefined;
    expect(faq?.mainEntity.length ?? 0).toBe(asked);
    for (const q of faq?.mainEntity ?? []) expect(q.name.length * q.acceptedAnswer.text.length).toBeGreaterThan(0);
    if (/data-page="(?:solution|lens)"/.test(doc)) expect(types).toContain('Service');
    if (page !== 'index.html') {
      const crumbs = graph.find((o) => o['@type'] === 'BreadcrumbList') as { itemListElement: Array<{ item: string }> } | undefined;
      expect(crumbs?.itemListElement.at(-1)?.item).toBe(url);
    }
    if (page === 'contact.html') expect(types).toContain('ContactPage');
    if (page === 'cases.html') expect(types).toContain('CollectionPage');
  });

  it('has a share card of its own', () => {
    const image = one(doc, /<meta property="og:image" content="https:\/\/wojciech\.io([^"?]+)/) ?? '';
    expect(image).toMatch(new RegExp(`^/og/site/${lang}/`));
    expect(existsSync(join(DIST, image))).toBe(true);
    expect(one(doc, /<meta name="twitter:image" content="https:\/\/wojciech\.io([^"?]+)/)).toBe(image);
  });

  it('links to pages that exist, none of them in the preview', () => {
    const links = [...doc.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g)].map((m) => m[1]);
    expect(links.filter((l) => /^\/revolution\/(?!demos\/)/.test(l))).toEqual([]);
    const missing = [...new Set(links)].filter((l) => !existsSync(join(DIST, l.endsWith('/') ? `${l}index.html` : l)) && !rules.has(l));
    expect(missing).toEqual([]);
  });
});

describe('the preview addresses', () => {
  it('answer with one 301 to the page they became', () => {
    for (const { page, lang, path } of pages) {
      const base = `/revolution/${lang === 'en' ? '' : `${lang}/`}`;
      for (const from of page === 'index.html' ? [base, base + page] : [base + page, base + page.replace('.html', '')]) expect(rules.get(from), from).toEqual({ to: path, code: '301' });
    }
  });

  it('of pages that became no page lead to the nearest one, with or without .html', () => {
    for (const [page, to] of Object.entries(RETIRED)) {
      for (const from of [`/revolution/${page}`, `/revolution/${page.replace('.html', '')}`]) expect(rules.get(from), from).toEqual({ to, code: '301' });
      expect(existsSync(join(DIST, `${to}index.html`)), to).toBe(true);
    }
  });

  it('stay under the limits of Cloudflare: 2000 static rules, 100 from the first splat on', () => {
    const lines = text('/_redirects').split('\n').filter((l) => /^\//.test(l));
    const first = lines.findIndex((l) => /[*:]/.test(l.split(/\s+/)[0]));
    expect(lines.length).toBeLessThan(2000);
    expect(lines.length - first).toBeLessThanOrEqual(100);
  });

  it('are in no sitemap', () => expect(sitemap).not.toContain('/revolution/'));
});

it('covers all nine languages', () => {
  expect(new Set(pages.map((p) => p.lang))).toEqual(new Set(PREVIEW_LOCALES.map((l) => l.key)));
  expect(readFileSync(join(DIST, 'robots.txt'), 'utf8')).toContain('sitemap-index.xml');
});
