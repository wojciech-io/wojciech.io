import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The figures of the new About and Cases (apps/revolution-home/src/data/about.ts). A percentage needs a definition, a
 * period and a source before it goes on a card, and none has all three yet: Wojciech took +80% (SentiOne) and +25%
 * (Tekhuset) off both pages on 16.12.2026, and Symfonia's +30% left the site outside Insights a day earlier.
 * The old static Home drew a chart with an index (100 to 180) that is in no source; that one must not come back either.
 */

const data = join(__dirname, '..', '..', 'apps', 'revolution-home', 'src', 'data');
const about = readFileSync(join(data, 'about.ts'), 'utf8');
const pages = join(__dirname, '..', '..', 'public', 'revolution');

const figures = [...about.matchAll(/\bbig: '([^']+)'/g)].map((m) => m[1]);

describe('result figures of the new pages', () => {
  it('carry no percentage', () => {
    expect(figures.length).toBeGreaterThan(0);
    expect(figures.filter((f) => /%/.test(f))).toEqual([]);
  });

  it.each(['about.html', 'cases.html'])('%s shows no percentage', (page) => {
    const html = readFileSync(join(pages, page), 'utf8');
    const text = html.slice(html.indexOf('<main'), html.indexOf('</main>')).split('<').map((part) => part.slice(part.indexOf('>') + 1)).join(' ');
    expect(text).not.toMatch(/\d\s?%/);
  });

  it('shows no chart index as a figure (100 start, 125 / 130 / 180 end)', () => {
    expect(figures.filter((f) => /^(100|125|130|180)$/.test(f))).toEqual([]);
  });
});
