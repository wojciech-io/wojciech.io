import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { DIST, requireDist, text } from './helpers';

/**
 * The sitemap says a page changed on a day only when we know it did. Before 20.12.2026 every entry that was
 * not an article carried the day of the build (699 of 863), and the Anthropic crawler fetched the index
 * about once an hour against twice for the file it points to. See src/lib/sitemapLastmod.ts.
 */
beforeAll(requireDist);

const entries = (): Array<{ loc: string; lastmod?: string }> => {
  const files = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  return files.flatMap((f) =>
    [...text(`/${f}`).matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
      loc: m[1].match(/<loc>([^<]+)<\/loc>/)![1],
      lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].slice(0, 10),
    })),
  );
};

describe('sitemap lastmod', () => {
  it('is not one date shared by most of the site', () => {
    const all = entries();
    const counts = new Map<string, number>();
    for (const e of all.filter((entry) => entry.lastmod)) counts.set(e.lastmod!, (counts.get(e.lastmod!) ?? 0) + 1);
    expect(counts.size, 'every entry has the same day').toBeGreaterThan(5);
    // The model pages in nine languages share the day the prices were checked, which is honest and about half of the
    // sitemap. A build date would be on the rest of the pages as well, so the share is counted there.
    const rest = all.filter((e) => !e.loc.includes('/models/')); const days = new Map<string, number>();
    for (const e of rest) if (e.lastmod) days.set(e.lastmod, (days.get(e.lastmod) ?? 0) + 1);
    expect(rest.length).toBeGreaterThan(300);
    expect(Math.max(...days.values()) / rest.length, 'one day is on most of the entries, like a build date').toBeLessThan(0.5);
  });

  it('is never in the future', () => {
    const today = new Date().toISOString().slice(0, 10);
    const future = entries().filter((e) => e.lastmod && e.lastmod > today);
    expect(future).toEqual([]);
  });

  it('is left out for the pages the site keeps no change date for', () => {
    const byLoc = new Map(entries().map((e) => [e.loc, e]));
    for (const path of ['/', '/about/', '/gtm/', '/pl/']) {
      const entry = byLoc.get(`https://wojciech.io${path}`);
      expect(entry, `${path} is not in the sitemap`).toBeTruthy();
      expect(entry!.lastmod, `${path} has a lastmod it cannot back up`).toBeUndefined();
    }
  });

  it('gives an updated article the update day, not the publish day', () => {
    const entry = entries().find((e) => e.loc === 'https://wojciech.io/insights/openai-272k-long-context-pricing-vs-claude/');
    // The day comes from the article's own `updatedAt`, so editing the article does not break this test.
    const source = readFileSync('src/content/insights/openai-272k-long-context-pricing-vs-claude.mdx', 'utf8');
    const updated = source.match(/^updatedAt:\s*"?(\d{4}-\d{2}-\d{2})"?\s*$/m)?.[1];
    expect(updated, 'the article has no updatedAt').toBeTruthy();
    expect(entry?.lastmod).toBe(updated);
  });

  it('puts the models check day on the model pages', () => {
    const models = entries().find((e) => e.loc === 'https://wojciech.io/models/');
    expect(models?.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('makes the index as new as the newest page, not as the build', () => {
    const newest = entries().map((e) => e.lastmod ?? '').sort().at(-1);
    const index = text('/sitemap-index.xml').match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].slice(0, 10);
    expect(index).toBe(newest);
  });
});
