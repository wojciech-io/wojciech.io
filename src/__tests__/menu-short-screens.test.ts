import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The menu of the Home preview is a fixed full-screen layer. On a short screen (a phone on its side is 874x402 and wider than the
 * 767px phone breakpoint) it must not use the desktop layout and cut the list and the foot off; on a phone in portrait the language and
 * mode switches sit on the left gutter with the rest of the foot. These tests hold those rules.
 */

const css = readFileSync(join(__dirname, '..', '..', 'public', 'revolution', 'assets', 'g22', 'g22.css'), 'utf8');
const start = css.indexOf('/* ==== MENU W /');
const end = css.indexOf('/* ==== /MENU W ==== */');
const block = css.slice(start, end);

describe('menu on short screens and phones', () => {
  it('has its block in g22.css', () => {
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
  });

  it('whatever does not fit scrolls, at every size', () => {
    expect(block).toMatch(/html \.mn\.mn\[data-menu\]\{display:flex;[^}]*overflow-y:auto;[^}]*height:100dvh;/);
  });

  it('short and wide: list left, foot column right, no still life', () => {
    const short = block.slice(block.indexOf('@media (min-width:768px) and (max-height:560px){'));
    expect(short).toMatch(/html \.mn\.mn\[data-menu\]\{display:grid;grid-template-columns:minmax\(0,1fr\) auto;/);
    expect(short).toMatch(/html \[data-menu\] \.mnw__art\{display:none\}/);
    expect(short).toMatch(/html \.mn\.mn\[data-menu\] \.mn__foot\{grid-column:2;grid-row:1;[^}]*flex-direction:column/);
  });

  it('keeps the notch and the home indicator clear', () => {
    expect(block).toContain('max(var(--gut),env(safe-area-inset-right,0px))');
    expect(block).toContain('max(var(--gut),env(safe-area-inset-left,0px))');
    expect(block).toContain('padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))');
  });

  it('phone: shortcuts are 44px targets and the switches sit on the left gutter', () => {
    expect(block).toMatch(/html \[data-menu\] \.mnw__sub a\{flex:none;min-height:44px\}/);
    expect(block).toMatch(/@media \(max-width:767px\)\{\s*html \.mn \.mn__set\{justify-content:flex-start\}/);
    expect(block).toMatch(/html \.mn \.mn__lang\{align-items:center\}/);
  });
});
