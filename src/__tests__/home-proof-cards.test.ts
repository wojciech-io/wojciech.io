import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The result figures of the new Home and About (apps/revolution-home/src/data/about.ts: +80% / +25% / +30%)
 * are source numbers only. The old static Home drew a chart under them with an index (100 to 180) that is in no
 * source; that markup is gone with the static Home, so this now holds the data the React pages render: every
 * percentage they show as a headline figure is one the CV states (data/cv.ts), and no figure is a chart index.
 */

const data = join(__dirname, '..', '..', 'apps', 'revolution-home', 'src', 'data');
const about = readFileSync(join(data, 'about.ts'), 'utf8');
const cv = readFileSync(join(data, 'cv.ts'), 'utf8');

const figures = [...about.matchAll(/\bbig: '([^']+)'/g)].map((m) => m[1]);
const percentages = figures.filter((f) => /%$/.test(f));

describe('result figures of the new pages', () => {
  /* Symfonia's +30% left the site outside Insights (Wojciech, 15.12.2026), so two results remain */
  it('keeps the lens results', () => {
    for (const f of ['+80%', '+25%']) expect(percentages, f).toContain(f);
  });

  it.each([...new Set(percentages)])('%s is stated in the CV, the source of every result figure', (figure) => {
    expect(cv).toContain(figure);
  });

  it('shows no chart index as a figure (100 start, 125 / 130 / 180 end)', () => {
    expect(figures.filter((f) => /^(100|125|130|180)$/.test(f))).toEqual([]);
  });
});
