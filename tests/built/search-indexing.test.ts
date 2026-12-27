import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, html, requireDist } from './helpers';

/**
 * Pages that Search Console listed as crawled but not indexed on 24.12.2026 had few links to them: "Read next"
 * named the newest three articles on every page, and /apps/weft/ had no link at all.
 */
beforeAll(requireDist);

const slugs = (dir: string) => readdirSync(join(DIST, dir), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(DIST, dir, e.name, 'index.html'))).map((e) => e.name);
const readNext = (page: string) => {
  const from = page.indexOf('id="related-heading"');
  return from < 0 ? '' : page.slice(from, page.indexOf('</section>', from));
};

describe('links between pages', () => {
  it.each(['insights', 'pl/insights'])('every full article in /%s/ is under "Read next" of at least two others', (dir) => {
    const pages = slugs(dir).map((slug) => [slug, readNext(html(`/${dir}/${slug}/`))] as const).filter(([, next]) => next);
    expect(pages.length).toBeGreaterThan(50);
    const alone = pages.filter(([slug]) => pages.filter(([other, next]) => other !== slug && next.includes(`/${dir}/${slug}/"`)).length < 2).map(([slug]) => slug);
    expect(alone).toEqual([]);
  });

  it('the library leads to the page of Weft and NotchCue', () => {
    expect(html('/library/')).toContain('href="/apps/weft/"');
    expect(html('/library/')).toContain('href="/apps/notchcue/"');
    expect(html('/pl/library/')).toContain('href="/pl/apps/weft/"');
    expect(html('/de/library/')).toContain('href="/de/apps/notchcue/"');
  });
});
