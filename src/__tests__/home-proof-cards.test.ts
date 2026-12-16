import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The figures of the new About and Cases (apps/revolution-home/src/data/about.ts). A percentage stands only next to
 * what brought it and where it comes from. The confirmed ones are SentiOne (+80%, +50%, +20%) and Tekhuset (+25%),
 * both with a line from the CV, and CodiLime's own ">90% of clients". Symfonia's +30% stays in Insights only.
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

  it.each([['about.html', ['+20%', '+25%', '+50%', '+80%', '>90%']], ['cases.html', []]])('%s shows no percentage beyond the confirmed ones', (page, confirmed) => {
    const html = readFileSync(join(pages, page as string), 'utf8');
    const text = html.slice(html.indexOf('<main'), html.indexOf('</main>')).split('<').map((part) => part.slice(part.indexOf('>') + 1)).join(' ').replaceAll('&gt;', '>');
    expect([...new Set(text.match(/[+>]?\d+\s?%/g) ?? [])].sort()).toEqual(confirmed);
  });

  it('shows no chart index as a figure (100 start, 125 / 130 / 180 end)', () => {
    expect(figures.filter((f) => /^(100|125|130|180)$/.test(f))).toEqual([]);
  });
});
