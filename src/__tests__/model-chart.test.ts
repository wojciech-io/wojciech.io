import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { columns, inChart, leadOf, picks, pts } from '../lib/models';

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
});
