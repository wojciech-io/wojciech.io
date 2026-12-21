import { describe, expect, it } from 'vitest';
import DATA from '../data/model-texts.json';
import { JOBS, MODELS } from '../data/models';
import { money } from '../lib/models';
import { holds, jobText, leftOut, modelText, numbersIn } from '../lib/model-texts';
import { claimsOf, readable, typed } from '../lib/model-slots';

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

  it('type no number by hand: every number is a slot, so the refresh moves it', () => {
    const texts = (x: { lead: string; meta: string; instead?: { text: string }; use: { text: string }[]; skip: { text: string }[]; faq: { q: string; a: string }[] }) =>
      [x.lead, x.meta, x.instead?.text ?? '', ...x.use.map((p) => p.text), ...x.skip.map((p) => p.text), ...x.faq.flatMap((f) => [f.q, f.a])];
    const typedBy = MODELS.filter((m) => !m.retired && m.slug in DATA.models).flatMap((m) => (['en', 'pl'] as const).flatMap((l) =>
      texts((DATA.models as Record<string, any>)[m.slug][l]).flatMap((t) => numbersIn(typed(t)).map((n) => `${m.slug}/${l}: ${n} in "${t.slice(0, 60)}"`))));
    expect(typedBy).toEqual([]);
  });

  it('write every claim marker so that it can be read', () => {
    const bad = strings(DATA.models).flatMap((s) => claimsOf(s)).filter((c) => !readable(c));
    expect(bad).toEqual([]);
  });

  it('leave out of the page only what a typed number or a claim no longer supports', () => {
    const out = leftOut();
    if (out.length) console.info(`left out today (${out.length}):\n` + out.map((o) => `  ${o.model} ${o.lang} ${o.part}: ${o.why}`).join('\n'));
    expect(out.filter((o) => !/^(claim:|a number typed by hand|\S+ is not offered)/.test(o.why))).toEqual([]);
  });
});
