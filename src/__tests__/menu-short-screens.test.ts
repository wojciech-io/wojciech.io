import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The menu of the Home preview is a fixed full-screen layer. On a short screen (a phone on its side is 874x402 and wider than the
 * 767px phone breakpoint) it used the desktop grid and cut the list and the foot off; on a phone in portrait the language and mode
 * switches were centred while the rest of the foot sits on the left gutter. These tests hold the rules that fix both.
 */

const css = readFileSync(join(__dirname, '..', '..', 'public', 'revolution', 'assets', 'g22', 'g22.css'), 'utf8');
const start = css.indexOf('/* ==== MENU R5 /');
const end = css.indexOf('/* ==== /MENU R5 ==== */');
const block = css.slice(start, end);

describe('menu on short screens and phones', () => {
  it('has its block in g22.css', () => {
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
  });

  it('short and wide: list left, foot column right, no preview, the panel scrolls', () => {
    expect(block).toContain('@media (min-width:768px) and (max-height:560px){');
    expect(block).toMatch(/html \.mn\.mn\{display:grid;grid-template-columns:minmax\(0,1fr\) auto;[^}]*overflow-y:auto;/);
    expect(block).toMatch(/html \.mn \.mn__ph\{display:none!important\}/);
    expect(block).toMatch(/html \.mn \.mn__foot\{grid-column:2;grid-row:1;[^}]*flex-direction:column/);
  });

  it('keeps the notch and the home indicator clear in landscape', () => {
    expect(block).toMatch(/padding:calc\(88px \+ env\(safe-area-inset-top,0px\)\) max\(var\(--gut\),env\(safe-area-inset-right,0px\)\) calc\(16px \+ env\(safe-area-inset-bottom,0px\)\) max\(var\(--gut\),env\(safe-area-inset-left,0px\)\)/);
  });

  it('puts Book a call and the mode switch back into the menu, the header hides them there', () => {
    expect(block).toMatch(/html \.mn \.mn__foot>\.btn,html \.mn \.mn__mode\{display:inline-flex!important\}/);
  });

  it('phone: language and mode switches sit on the left gutter like the rest of the foot', () => {
    expect(block).toMatch(/@media \(max-width:767px\)\{\s*html \.mn \.mn__set\{justify-content:flex-start\}/);
    expect(block).toMatch(/html \.mn \.mn__lang\{align-items:center\}/);
  });
});
