import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHORT, gaps } from '../site-map/score.js';

/** An article with everything the map asks for, except questions. */
const article = (p: string) => ({
  l: 'en', p, tn: 45, d: 'x'.repeat(120), i: 5, c: 5000, o: 5, ok: 1, hl: 'en', bc: 1,
  k: ['BlogPosting'], s: 2, faq: 0, q: 0, dm: '2026-12-22', hn: 12,
});
const ids = (p: string) => gaps(article(p)).map((g: { id: string }) => g.id);

describe('the FAQ gap on the content map', () => {
  it('does not ask a short note for questions', () => {
    expect(SHORT.length).toBeGreaterThan(0);
    for (const p of SHORT) expect(ids(p), p).toEqual([]);
  });
  it('still asks every other article', () => {
    expect(ids('/insights/claude-code-vs-clay/')).toEqual(['faq']);
  });
  it('exempts only pages that are not MDX articles', () => {
    expect(SHORT.filter((p: string) => existsSync(`src/content/insights/${p.split('/')[2]}.mdx`))).toEqual([]);
  });
});
