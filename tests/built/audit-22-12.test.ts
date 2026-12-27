import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIST, html, requireDist } from './helpers';

/** What the audit of 2026-12-22 found and fixed, on every built page. */
requireDist();
const pages = readdirSync(DIST, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('index.html') && !f.startsWith('revolution/'));
const bare = (s: string) => s.replace(/&(?:#39|#x27|quot|apos|amp|nbsp);/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

describe('structured data', () => {
  it('has one breadcrumb and one FAQ at most, and every question can be read on the page', () => {
    const wrong: string[] = [];
    for (const page of pages) {
      const doc = readFileSync(join(DIST, page), 'utf8');
      const blocks = [...doc.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as { '@type'?: string; mainEntity?: { name: string }[] });
      for (const type of ['BreadcrumbList', 'FAQPage']) if (blocks.filter((b) => b['@type'] === type).length > 1) wrong.push(`${page}: two ${type}`);
      const faq = blocks.find((b) => b['@type'] === 'FAQPage');
      if (!faq) continue;
      const seen = bare(doc.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ''));
      for (const q of faq.mainEntity ?? []) if (!seen.includes(bare(q.name))) wrong.push(`${page}: "${q.name}" is not on the page`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('sources of an article', () => {
  it.each(['', '/pl', '/de', '/ar'])('%s/ shows the sources its data cites', (prefix) => {
    const doc = html(`${prefix}/insights/claude-code-vs-codex/`);
    const list = /<section class="z-src"[\s\S]*?<\/section>/.exec(doc)?.[0] ?? '';
    const cited = [...doc.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap((m) => [JSON.parse(m[1])].flat()).find((b) => b['@type'] === 'BlogPosting').citation as { url: string }[];
    expect(cited.length).toBeGreaterThan(1);
    for (const { url } of cited) expect(list).toContain(`href="${url}"`);
  });
});

describe('links between the parts of the site', () => {
  it.each(['', '/pl', '/de'])('a comparison in %s/ leads to the pages of its models, in its language', (prefix) => {
    const doc = html(`${prefix}/insights/gpt-6-astra-vs-claude/`);
    expect(doc).toMatch(new RegExp(`class="z-links"[\\s\\S]*?href="${prefix}/models/[a-z0-9-]+/"`));
  });
  it.each(['es', 'it'])('/%s/ai-systems/ leads to the articles in its language', (lang) => {
    expect(html(`/${lang}/ai-systems/`)).toContain(`href="/${lang}/insights/"`);
  });
});
