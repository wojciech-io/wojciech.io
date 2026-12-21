import { describe, expect, it } from 'vitest';
import { MODELS } from '../data/models';
import { GRADES, TEXT_JOBS, gradeOf, grid, narrow, spotOf, strongIn } from '../lib/grid';
import { MODEL_LANGS, type Table } from '../lib/models-i18n';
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
  it('lets every long job name break: a column has room for about ten letters, six in Japanese', async () => {
    for (const lang of MODEL_LANGS) {
      const table = (await import(`../data/models-i18n/${lang}.json`)).default as Table;
      for (const j of TEXT_JOBS) {
        const name = String(table[j.name] ?? j.name);
        expect(narrow(name).replace(/[\u00AD\u200B]/g, '')).toBe(name);
        const longest = Math.max(...narrow(name).split(/[\s\u00AD\u200B-]/).map((w) => w.length));
        expect(longest, `${lang}: ${name}`).toBeLessThanOrEqual(lang === 'jp' ? 6 : 11);
      }
    }
  });
});
