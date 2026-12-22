// The words on a pair page are written by hand and the scores move, so each claim is checked against models.json.
import { describe, expect, it } from 'vitest';
import { PAIRS } from '../data/pairs';
import { numbersOf } from '../lib/pair';

describe.each(PAIRS)('pair page $slug', (pair) => {
  const { a, b, list, wonA, wonB } = numbersOf(pair);
  const lead = (id: string) => list.find((d) => d.job.id === id)!.lead;

  it('has its slug from the two models', () => expect(pair.slug).toBe(`${a.slug}-vs-${b.slug}`));
  it('puts the model that wins more jobs first', () => { expect(wonA).toBeGreaterThan(wonB); expect(wonB).toBeGreaterThan(0); });
  it('recommends each model only for jobs it leads', () => {
    for (const j of pair.a.jobs) expect(lead(j.id), j.id).toBeGreaterThan(0);
    for (const j of pair.b.jobs) expect(lead(j.id), j.id).toBeLessThan(0);
  });
  it('has the numbers behind its headings', () => {
    expect(b.speed!).toBeGreaterThan(a.speed!); expect(a.minutes!).toBeLessThan(b.minutes!);
    expect(a.priceIn!).toBeGreaterThan(b.priceIn!); expect(a.priceIn! / b.priceIn!).toBeCloseTo(a.priceOut! / b.priceOut!, 1);
    expect(a.task!).toBeGreaterThan(b.task!);
  });
});

it('GPT-6.3 Astra against Gemini 4 Neon: the widest gap is the front end, articles are close', () => {
  const { list } = numbersOf(PAIRS.find((p) => p.slug === 'gpt-6-3-astra-vs-gemini-4-neon')!);
  expect(list[0].job.id).toBe('frontend'); expect(list.find((d) => d.job.id === 'articles')!.close).toBe(true); expect(list).toHaveLength(11);
});
