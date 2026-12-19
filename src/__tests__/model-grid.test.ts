import { describe, expect, it } from 'vitest';
import { MODELS } from '../data/models';
import { GRADES, TEXT_JOBS, gradeOf, grid, spotOf, strongIn } from '../lib/grid';
import { sheet, html } from '../lib/versus';

// The table of marks on /models/jobs/ and on the comparison: every mark comes from the points, none is typed.
describe('the marks', () => {
  it('follow the points: 98 is level with the top, 90 is strong, 75 is fair', () => {
    expect([100, 98, 97, 90, 89, 75, 74, 0].map(gradeOf)).toEqual(['best', 'best', 'strong', 'strong', 'fair', 'fair', 'weak', 'weak']);
    expect(GRADES.map((g) => g.id)).toEqual(['best', 'strong', 'fair', 'weak']);
  });
  it('give every list a best model and count the strong jobs from the same rule', () => {
    for (const j of TEXT_JOBS) expect(MODELS.some((m) => spotOf(j, m.name)?.grade === 'best'), j.name).toBe(true);
    for (const m of MODELS) { const { strong, listed } = strongIn(m.name); expect(strong.length).toBeLessThanOrEqual(listed.length); expect(strong.every((j) => spotOf(j, m.name)!.pts >= 90)).toBe(true); }
  });
});

describe('the table', () => {
  const opts = { icon: () => '', key: () => '' };
  it('has a line for every model and a cell for every job', () => {
    const t = grid(MODELS, { ...opts, tick: true, sort: true });
    expect(t.match(/<tr data-m=/g)).toHaveLength(MODELS.length); expect(t.match(/<td data-g=/g)).toHaveLength(MODELS.length * TEXT_JOBS.length);
    expect(t.match(/data-tick/g)).toHaveLength(MODELS.length); expect(t).not.toMatch(/undefined|NaN/);
  });
  it('puts lime on the best of the list, and leaves a cell empty where a model is not listed', () => {
    const t = grid(MODELS, opts); const spots = MODELS.flatMap((m) => TEXT_JOBS.map((j) => spotOf(j, m.name)));
    expect(t.match(/is-on/g)).toHaveLength(spots.filter((s) => s?.grade === 'best').length);
    expect(t.match(/class="is-none"/g) ?? []).toHaveLength(spots.filter((s) => !s).length);
  });
  it('puts lime on the best of the compared models instead, as many times as jobs were won', () => {
    const pair = [MODELS[0], MODELS[4]]; const s = sheet(pair); const r = html(s, () => '');
    expect(r.jobs.match(/is-on/g) ?? []).toHaveLength(s.sides.reduce((n, x) => n + x.won, 0)); expect(r.jobs).toContain('the best of these'); expect(r.jobs).toContain('Jobs won');
  });
});
