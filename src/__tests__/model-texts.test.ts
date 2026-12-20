import { describe, expect, it } from 'vitest';
import DATA from '../data/model-texts.json';
import { JOBS, MODELS } from '../data/models';
import { money } from '../lib/models';
import { holds, jobText, modelText } from '../lib/model-texts';

const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);

describe('the longer texts of the model pages', () => {
  it('speak only about models and jobs the site has', () => {
    const slugs = new Set(MODELS.map((m) => m.slug)); const ids = new Set<string>(JOBS.map((j) => j.id));
    expect(Object.keys(DATA.models).filter((s) => !slugs.has(s))).toEqual([]);
    expect(Object.keys(DATA.jobs).filter((s) => !ids.has(s))).toEqual([]);
  });

  it('have no long dashes', () => {
    expect(strings(DATA).filter((s) => /[–—]/.test(s))).toEqual([]);
  });

  it('are there in English and Polish only', () => {
    const m = MODELS.find((x) => x.slug in DATA.models)!; const job = Object.keys(DATA.jobs)[0];
    expect(modelText(m, 'en')).toBeDefined(); expect(modelText(m, 'pl')).toBeDefined(); expect(modelText(m, 'de')).toBeUndefined();
    expect(jobText(job, 'pl')).toBeDefined(); expect(jobText(job, 'ar')).toBeUndefined();
  });

  it('leave the page when a number in them is no longer true', () => {
    const m = MODELS.find((x) => x.task)!;
    expect(holds(`An average task costs ${money(m.task!)}.`, [m])).toBe(true);
    expect(holds('An average task costs $98765.43.', [m])).toBe(false);
    expect(holds('It is number 97 of 98 for facts.', [m])).toBe(false);
  });
});
