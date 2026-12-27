import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nowCopy } from '../data/now';

const page = readFileSync('src/components/pages/NowContent.astro', 'utf8');

describe('/now/', () => {
  it.each(Object.entries(nowCopy))('has short titles and no dashes or arrows in %s', (_, t) => {
    expect(t.metaTitle.length).toBeLessThanOrEqual(60);
    expect(t.metaDescription.length).toBeLessThanOrEqual(160);
    for (const line of Object.values(t)) expect(line).toMatch(/^[^—–→!]+$/);
  });

  it('is written in nine languages, each in its own words', () => {
    expect(Object.keys(nowCopy)).toHaveLength(9);
    expect(new Set(Object.values(nowCopy).map((t) => t.h1)).size).toBe(9);
  });

  it('has every part of the rail in both themes', () => {
    for (const [, file] of page.matchAll(/url\((\/images\/now\/[\w-]+\.webp)\)/g)) expect(existsSync(`public${file}`), file).toBe(true);
  });

  it('reads the log from the site, so no date is typed into the page', () => {
    expect(page).toContain('models.checked');
    expect(page).not.toMatch(/20\d\d-\d\d-\d\d/);
  });
});
