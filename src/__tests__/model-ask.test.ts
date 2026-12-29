import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { SAY, TAKES } from '../data/model-takes';
import { suggest, understand } from '../lib/ask';
import { tFor } from '../lib/models-i18n-tables';
import { offered, picks, ranking, winsOf100 } from '../lib/models';

const jobs = (t: string) => understand(t).jobs.map((j) => j.id);

describe('what somebody needs', () => {
  it.each(SAY)('reads its own suggestion: $text', ({ text, jobs: want }) => expect(jobs(text)).toEqual(want));
  it.each([
    ['prezentację dla zarządu', ['slides']], ['grafikę do reklamy', ['images', 'ads']], ['napisać książkę', ['stories']], ['analiza finansowa w excelu', ['finance']],
    ['a booking app', ['frontend']], ['google ads', ['ads']], ['a campaign', ['copy', 'ads', 'video']], ['website copy', ['frontend', 'copy']], ['a sandwich', []], ['', []],
  ])('%s', (text, want) => expect(jobs(text)).toEqual(want));
  it.each([
    ['who writes my landing page', 'en', ['copy', 'frontend']], ['build a landing page', 'en', ['frontend']], ['write a landing page in react', 'en', ['frontend']], ['write code for a landing page', 'en', ['backend', 'frontend']],
    ['napisz landing page', 'pl', ['copy', 'frontend']], ['zbuduj landing page', 'pl', ['frontend']], ['ランディングページを作る', 'jp', ['frontend']],
    ['una foto de producto', 'es', ['images']], ['foto del prodotto', 'it', ['images']], ['fotos til en brochure', 'dk', ['images']], ['pannello fotovoltaico', 'it', []],
  ] as const)('%s (%s)', (text, lang, want) => expect([...understand(text, tFor(lang)).jobs.map((j) => j.id)].sort()).toEqual([...want].sort()));
  it('hears the price and the plan', () => {
    expect(understand('a cheap deck')).toMatchObject({ lead: 'cheap' });
    expect(understand('a video on a tight budget')).toMatchObject({ lead: 'cheap', jobs: [{ id: 'video' }] });
    expect(understand('a deck with claude')).toMatchObject({ makers: ['anthropic'] });
    expect(understand('google ads').makers).toEqual([]);
  });
  it('knows the models by name', () => {
    expect(understand('claude opus 5.5 vs gpt 6.2 sol').models.map((m) => m.name)).toEqual(['Claude Opus 5.5', 'GPT-6.2 Sol']);
    expect(understand('opus 5.5 or gpt-6.3 astra').models.map((m) => m.name)).toEqual(['Claude Opus 5.5', 'GPT-6.3 Astra']);
    expect(understand('Claude Opus 5.5').makers).toEqual([]);
  });
  it('completes a line', () => { expect(suggest('a pit')[0]).toBe('a pitch deck for investors'); expect(suggest('deck')[0]).toBe('a pitch deck for investors'); expect(suggest('')).toHaveLength(5); });
});

describe('the picks', () => {
  it.each(JOBS)('$id: the best one leads, the others cost less and hold up', (job) => {
    const [best, ...rest] = picks(job); const list = ranking(job.id).filter(offered);
    expect(best.name).toBe(list[0].name); expect(TAKES[job.id]).toBeTruthy();
    for (const p of rest) { expect(p.cost).toBeLessThan(best.cost); if (job.kind === 'vote') expect(winsOf100(p.score, best.score)).toBeGreaterThanOrEqual(20); else if (job.kind !== 'index') expect(p.score).toBeGreaterThanOrEqual(best.score / 2); }
  });
});
