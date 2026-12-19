import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { GUIDES } from '../data/model-takes';
import { leadOf, picks } from '../lib/models';
import { PLANS, STOP, stops, tradeoff, why } from '../lib/guide';

const ways = JOBS.flatMap((job) => [undefined, ...PLANS.map((id) => [id])].map((makers) => ({ job, makers, name: `${job.id} ${makers ?? 'any'}` })));

describe('the steps of the prompt on /models/', () => {
  it('the slider runs from the cheapest model to the best one', () => {
    for (const { job, makers, name } of ways) {
      const all = stops(job, makers); if (!all.length) continue;
      expect(all.at(-1)!.role, name).toBe('best');
      for (let i = 1; i < all.length; i++) { expect(all[i].cost, name).toBeGreaterThan(all[i - 1].cost); expect(all[i].pts, name).toBeGreaterThanOrEqual(all[i - 1].pts); }
    }
  });
  it('every stop and every answer says something true in one or two sentences', () => {
    for (const { job, makers, name } of ways) {
      const all = picks(job, makers);
      for (const p of all) for (const text of [tradeoff(p, all, makers), why(job, p, makers)]) {
        expect(text, name).not.toMatch(/undefined|null|NaN|\u2014|\.\.| -\d|\b0 points/); expect(text, name).toMatch(/^[A-Z0-9].*\.$/); expect(text.length, name).toBeLessThan(190);
      }
    }
  });
  it('names what a plan costs only when it changes the model', () => {
    for (const { job, makers } of ways) {
      if (!makers) continue;
      for (const role of Object.keys(STOP) as (keyof typeof STOP)[]) {
        const p = leadOf(job, role, makers); if (!p) continue;
        expect(why(job, p, makers).includes('Without that plan')).toBe(leadOf(job, p.role)!.name !== p.name);
      }
    }
  });
  it('every guide belongs to a job and is a published article', () => {
    for (const [job, [about, slug]] of Object.entries(GUIDES)) {
      expect(JOBS.some((j) => j.id === job), job).toBe(true); expect(about.length).toBeGreaterThan(5);
      const file = `src/content/insights/${slug}.mdx`; expect(existsSync(file), file).toBe(true); expect(readFileSync(file, 'utf8')).toMatch(/^draft: false$/m);
    }
  });
});
