import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST = join(process.cwd(), 'dist');
const page = (path: string) => readFileSync(join(DIST, path, 'index.html'), 'utf8');
/** The panel from its opening tag to the end of its pictures. */
const panel = (path: string) => /<div class="(?:ask|q-book) closing[\s\S]*?closing__pic[\s\S]*?<\/div>/.exec(page(path))?.[0] ?? '';
const pictures = (html: string) => [...html.matchAll(/\/revolution\/h\/closing\/([\w-]+)\.webp/g)].map((m) => m[1]);

describe('the closing panel', () => {
  it.each([
    ['now', 'calendar'], ['resources', 'calendar'], ['solutions', 'calendar'], ['growth', 'calendar'],
    ['ai-systems', 'keys'], ['apps/weft', 'keys'], ['ar/ai-systems', 'keys'],
  ])('%s closes with the %s picture', (path, picture) => {
    expect(pictures(panel(path))[0]).toBe(picture);
  });

  it('is on pages of both halves', () => {
    expect(panel('ai-systems')).toContain('class="ask closing closing--keys"');
    expect(panel('solutions')).toContain('class="q-book closing"');
  });

  it('keeps the click tracking and the booking window', () => {
    expect(panel('ai-systems')).toMatch(/data-cal-link="[^"]+"[^>]*data-mp-cta="Book a call"[^>]*data-mp-location="cta_band"/);
    expect(panel('solutions')).toContain('data-mp-location="solutions_index"');
  });

  it('writes the length of the call in the language of the page', () => {
    expect(pictures(panel('ar/now'))).toEqual(['calendar-ar']);
    // one markup in nine languages: the stylesheet shows the right one
    expect(pictures(panel('ar/growth'))).toEqual(['calendar', 'calendar-ar', 'calendar-jp']);
  });

  it('has every picture it names', () => {
    for (const f of ['calendar', 'calendar-ar', 'calendar-jp', 'keys']) expect(existsSync(join(DIST, 'revolution/h/closing', `${f}.webp`)), f).toBe(true);
  });
});
