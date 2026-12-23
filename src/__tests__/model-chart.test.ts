import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { LEVEL, NEAR, closeCall, columns, entries, inChart, leadOf, offered, picks, pts, speedOf } from '../lib/models';

describe('the chart and the score', () => {
  it.each(JOBS)('$id: the best one has 100, nobody has more, and every pick stands in the chart', (job) => {
    const all = columns(job); const near = all.filter((c) => !c.far); const chosen = picks(job);
    expect(near[0].pts).toBe(100); expect(Math.max(...all.map((c) => c.pts))).toBe(100);
    expect(near.length).toBe(Math.min(8, all.length));
    for (const p of chosen) { expect(near.some((c) => c.name === p.name && c.setting === p.setting)).toBe(true); expect(p.pts).toBe(pts(job, p)); if (p.role !== 'best') expect(p.pts).toBeGreaterThanOrEqual(40); }
  });
  it('one maker only: the score still counts against the best one of all', () => {
    const slides = JOBS.find((j) => j.id === 'slides')!; const mine = leadOf(slides, undefined, ['anthropic'])!;
    expect(mine.maker).toBe('anthropic'); expect(mine.pts).toBeLessThan(100); expect(inChart(columns(slides), [mine]).size).toBe(8);
  });
  it('a lead that is not there falls back to the next cheapest pick', () => { for (const job of JOBS) expect(leadOf(job, 'cheap')!.cost).toBeLessThanOrEqual(leadOf(job, 'best')!.cost); });

  it.each(JOBS)('$id: the value pick is not beaten by more than a gap too small to call, and nobody level with it is clearly cheaper', (job) => {
    const all = picks(job); const best = all[0]; const value = all.find((p) => p.role === 'value'); if (!value) return;
    const cap = value.cost <= best.cost / 2 ? best.cost / 2 : best.cost; const rivals = entries(job.id).filter(offered).filter((e) => e.cost < best.cost && e.cost <= cap && e.name !== best.name);
    for (const e of rivals) {
      expect(pts(job, e), `${e.name} scores too far above ${value.name}`).toBeLessThanOrEqual(value.pts + LEVEL);
      if (pts(job, e) >= value.pts) expect(e.cost * NEAR, `${e.name} is clearly cheaper than ${value.name}`).toBeGreaterThanOrEqual(value.cost);
    }
  });
  it.each(JOBS)('$id: the lowest price is within a tenth of the cheapest one that holds up, and every pick carries its speed', (job) => {
    const all = picks(job); const low = all.find((p) => p.role === 'cheap') ?? all.find((p) => p.role === 'value') ?? all[0];
    expect(low.cost).toBeLessThanOrEqual(Math.min(...all.map((p) => p.cost)) * NEAR);
    for (const p of all) { expect(p.speed).toBe(speedOf(p.name)); if (p.faster) expect(p.speed! / all[0].speed!).toBeGreaterThanOrEqual(1.95); }
    for (const c of columns(job)) expect(c.speed).toBe(speedOf(c.name));
  });
  it('a gap too small to call: the cheaper one is the pick', () => {
    const cases = JOBS.flatMap((job) => { const c = closeCall(job); return c ? [{ job, ...c }] : []; });
    /* no job has such a gap in some weeks; the method page then leaves the example out */
    for (const c of cases) {
      expect(c.pts[1] - c.pts[0]).toBeLessThanOrEqual(LEVEL); expect(c.pts[1]).toBeGreaterThanOrEqual(c.pts[0]);
      expect(c.take.cost).toBeLessThanOrEqual(c.over.cost * NEAR); expect(picks(c.job).find((p) => p.role === 'value')!.name).toBe(c.take.name);
      if (c.take.cost > c.over.cost) expect(speedOf(c.take.name) ?? 0).toBeGreaterThan(speedOf(c.over.name) ?? 0);
    }
  });
});
