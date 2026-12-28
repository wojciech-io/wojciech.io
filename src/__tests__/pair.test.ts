// The words on a pair page are written by hand and the scores move, so each claim is checked against models.json.
import { describe, expect, it } from 'vitest';
import { PAIRS } from '../data/pairs';
import { closeLine, headings, nextPairs, numbersOf } from '../lib/pair';

describe.each(PAIRS)('pair page $slug', (pair) => {
  const { a, b, list, wonA, wonB } = numbersOf(pair);
  const lead = (id: string) => list.find((d) => d.job.id === id)!.lead;

  it('has its slug from the two models', () => expect(pair.slug).toBe(`${a.slug}-vs-${b.slug}`));
  it('never puts the model that wins fewer jobs first', () => { expect(wonA).toBeGreaterThanOrEqual(wonB); expect(wonB).toBeGreaterThan(0); });
  it('recommends each model only for jobs it leads', () => {
    for (const j of pair.a.jobs) expect(lead(j.id), j.id).toBeGreaterThan(0);
    for (const j of pair.b.jobs) expect(lead(j.id), j.id).toBeLessThan(0);
  });
  it('has speed, time and price for both', () => { for (const m of [a, b]) for (const k of ['speed', 'minutes', 'priceIn', 'priceOut', 'task'] as const) expect(m[k], `${m.name} ${k}`).toBeGreaterThan(0); });
  it('says "the widest gap" only about the widest one', () => {
    const widest = [...list].sort((x, y) => Math.abs(y.lead) - Math.abs(x.lead))[0].job.id;
    for (const j of [...pair.a.jobs, ...pair.b.jobs]) if (/widest gap of all/.test(j.why)) expect(j.id).toBe(widest);
  });
  it('says "a tie" only about a close job', () => { for (const j of [...pair.a.jobs, ...pair.b.jobs]) if (/\btie\b/.test(j.why)) expect(list.find((d) => d.job.id === j.id)!.close, j.id).toBe(true); });
  it('leads on to three other pairs', () => { const next = nextPairs(pair); expect(next).toHaveLength(3); expect(next).not.toContain(pair); });
});

const get = (slug: string) => PAIRS.find((p) => p.slug === slug)!;
const lead = (slug: string, id: string) => numbersOf(get(slug)).list.find((d) => d.job.id === id)!.lead;

it('words the headings from the numbers', () => {
  expect(Object.fromEntries(PAIRS.map((p) => [p.slug, Object.values(headings(p)).join(' | ')]))).toEqual({
    'gpt-6-3-astra-vs-gemini-4-neon': 'Neon writes 2.2× as fast. Astra finishes first. | Astra’s tokens cost 2.7× as much. A finished task still costs 24% more on Neon.',
    'gpt-6-3-astra-vs-claude-fable-5-2': 'Fable writes 2× as fast. Astra finishes first. | The tokens cost the same. A finished task on Fable costs 3.8× as much.',
    'gpt-6-3-astra-vs-gemini-4-carbon': 'Carbon writes 1.3× as fast. Astra finishes first. | Astra’s tokens cost 2× as much. A finished task costs about the same.',
    'gemini-4-neon-vs-claude-fable-5-2': 'Neon writes 1.1× as fast and finishes first. | Fable’s tokens cost 2.7× as much. A finished task costs 3× as much.',
    'claude-fable-5-2-vs-gemini-4-carbon': 'Fable writes 1.5× as fast. Carbon finishes first. | Fable’s tokens cost 2× as much. A finished task costs 3.7× as much.',
    'gemini-4-neon-vs-gemini-4-carbon': 'Neon writes 1.6× as fast and finishes first. | Carbon’s tokens cost 33% more. A finished task still costs 24% more on Neon.',
    'deepseek-v4-1-flash-vs-grok-4-7': 'DeepSeek writes 3.4× as fast and finishes first. | Grok’s tokens cost 5× as much. A finished task costs 14× as much.',
  });
  expect([0, 1, 3].map((n) => closeLine(n, 11))).toEqual(['No job here is close.', 'One of the 11 is 2 points apart or less, so either model will do there.', '3 of the 11 are 2 points apart or less, so either model will do.']);
});
it('has the numbers behind the hand-written lines', () => {
  /* "Its one wide lead" */
  expect(numbersOf(get('gpt-6-3-astra-vs-claude-fable-5-2')).list.filter((d) => d.lead < -10).map((d) => d.job.id)).toEqual(['research']);
  /* "Tokens at half the price" */
  { const n = numbersOf(get('gpt-6-3-astra-vs-gemini-4-carbon')); expect([n.a.priceIn! / n.b.priceIn!, n.a.priceOut! / n.b.priceOut!]).toEqual([2, 2]); expect(n.b.task!).toBeGreaterThanOrEqual(n.a.task!); }
  /* "The second widest" */
  expect(numbersOf(get('gpt-6-3-astra-vs-gemini-4-carbon')).list.slice(0, 2).map((d) => d.job.id)).toEqual(['frontend', 'slides']);
  /* "wins all the writing", and copy is where it leads most */
  for (const id of ['copy', 'articles', 'stories']) expect(lead('claude-fable-5-2-vs-gemini-4-carbon', id), id).toBeLessThan(0);
  expect(numbersOf(get('claude-fable-5-2-vs-gemini-4-carbon')).list.at(-1)!.job.id).toBe('copy');
  /* "One works, the other writes" */
  for (const id of ['copy', 'articles', 'stories']) expect(lead('gemini-4-neon-vs-gemini-4-carbon', id), id).toBeLessThan(0);
  for (const id of ['slides', 'automation', 'reports']) expect(lead('gemini-4-neon-vs-gemini-4-carbon', id), id).toBeGreaterThan(0);
  /* "Six jobs to five", "three times as much" */
  const n = numbersOf(get('gemini-4-neon-vs-claude-fable-5-2')); expect([n.wonA, n.wonB]).toEqual([6, 5]); expect(Math.round(n.b.task! / n.a.task!)).toBe(3);
  /* "About a dollar", "a small lead" */
  expect(Math.round(numbersOf(get('deepseek-v4-1-flash-vs-grok-4-7')).a.task!)).toBe(1); expect(lead('deepseek-v4-1-flash-vs-grok-4-7', 'reports')).toBeGreaterThan(-5);
  /* the number of jobs each description names */
  const WORD: Record<number, string> = { 6: 'Six', 10: 'Ten', 11: 'Eleven' };
  for (const p of PAIRS) if (/(Six|Ten|Eleven) jobs(?! to)/.test(p.description)) expect(p.description).toContain(`${WORD[numbersOf(p).list.length]} jobs`);
});
