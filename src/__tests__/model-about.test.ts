import { describe, expect, it } from 'vitest';
import { MODELS } from '../data/models';
import { about, inShort } from '../lib/model-about';
import { jobsOf, makerName } from '../lib/models';

// The descriptions are written from the numbers, so they are read here for every model at once.
describe('what a model is', () => {
  it('says who makes it and ends every sentence', () => {
    for (const m of MODELS) {
      const a = about(m); expect(a.what).toContain(`${m.name} is a language model from ${makerName(m.maker)}`);
      for (const s of [a.what, a.good, a.bad, inShort(m)].filter(Boolean)) { expect(s, m.name).toMatch(/\.$/); expect(s, m.name).not.toMatch(/undefined|NaN|Infinity|—|\.\.|  /); }
    }
  });
  it('offers to run a model yourself only when its weights are open', () => {
    for (const m of MODELS) expect(about(m).what.includes('your own servers'), m.name).toBe(!!m.open);
  });
  it('recommends only the jobs it does best', () => {
    for (const m of MODELS) { const jobs = jobsOf(m.name); const { good } = about(m); const best = jobs[0];
      expect(good.includes('top three'), m.name).toBe(!!best && best.rank <= 3); if (best && best.rank / best.of > 0.5 && best.rank > 3) expect(good, m.name).not.toContain(best.job.name); }
  });
  it('calls the strongest one strong and the cheapest one cheap', () => {
    const best = MODELS.filter((m) => m.index).sort((a, b) => b.index! - a.index!)[0]; const cheap = MODELS.filter((m) => m.task).sort((a, b) => a.task! - b.task!)[0];
    expect(inShort(best)).toContain('One of the strongest'); expect(inShort(cheap)).toContain('cheaper than most');
  });
});
