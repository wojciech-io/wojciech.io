import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The Home takes every colour from the `--pal-*` tokens at the top of
 * `public/revolution/assets/g22/g22.css`. `:root` keeps the values the older
 * /revolution pages use; `html[data-mode="light"]:has(.c3h)` and
 * `html[data-mode="dark"]:has(.c3h)` carry the Home's own set.
 *
 * This test reads those values and holds the text pairs to WCAG AA (4.5:1) and
 * the marks that carry data to 3:1, so a later retune cannot quietly drop below it.
 */

const css = readFileSync(resolve('./public/revolution/assets/g22/g22.css'), 'utf8');

function block(selector: string): Record<string, string> {
  // the palette block is the one whose first declaration is --pal-paper or --pal-d-base
  const open = selector + '{';
  let start = -1;
  for (let at = css.indexOf(open); at !== -1; at = css.indexOf(open, at + 1)) {
    if (css.slice(at + open.length).trimStart().startsWith('--pal-')) {
      start = at;
      break;
    }
  }
  expect(start, `${selector} block`).toBeGreaterThan(-1);
  const body = css.slice(start + open.length, css.indexOf('}', start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/(--pal-[\w-]+):([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

const root = block(':root');
const light = { ...root, ...block('html[data-mode="light"]:has(.c3h)') };
const dark = { ...root, ...block('html[data-mode="dark"]:has(.c3h)') };

function resolveToken(set: Record<string, string>, name: string): string {
  let v = set[name];
  for (let i = 0; i < 4 && v?.startsWith('var('); i++) v = set[v.slice(4, -1)];
  return v;
}

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('Home palette tokens', () => {
  const L = (n: string) => resolveToken(light, n);
  const surfaces = ['--pal-paper', '--pal-tint1', '--pal-tint2', '--pal-card'];

  it.each(surfaces)('light: ink, mute and moss read on %s at 4.5:1 or more', (s) => {
    for (const t of ['--pal-ink', '--pal-mute', '--pal-moss', '--pal-moss-2']) {
      expect(ratio(L(t), L(s)), `${t} on ${s}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('light: ink on lime and lime on ink (buttons) stay above 7:1', () => {
    expect(ratio(L('--pal-ink'), L('--pal-lime'))).toBeGreaterThanOrEqual(7);
  });

  it('light: the moss bar and its ring read against the card at 3:1 or more', () => {
    expect(ratio(L('--pal-moss'), L('--pal-card'))).toBeGreaterThanOrEqual(3);
    expect(ratio(L('--pal-moss'), L('--pal-lime'))).toBeGreaterThanOrEqual(3);
  });

  it('dark: text, mute and lime read on both surfaces at 4.5:1 or more', () => {
    const D = (n: string) => resolveToken(dark, n);
    for (const s of ['--pal-d-base', '--pal-d-raise']) {
      expect(ratio('#F4F4ED', D(s))).toBeGreaterThanOrEqual(4.5);
      expect(ratio('#C9CDBE', D(s))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(D('--pal-lime'), D(s))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('the Home set differs from the :root set, so the older pages keep their colours', () => {
    expect(light['--pal-paper']).not.toBe(root['--pal-paper']);
    expect(root['--pal-paper']).toBe('#F5F6EE');
    expect(root['--pal-moss']).toBe('#4D5C00');
  });
});
