import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * The new Home sections take every value from `public/revolution/assets/ds/tokens.css`.
 * The set is scoped to `.ds` so it cannot leak into the older /revolution layers, which
 * already use some of the same names (--ink, --lime, --line, --dark, --r-pill) with other values.
 * Names follow the prototype's canonical token names (nowa-strona KONTRAKT.md).
 *
 * These checks keep the set small and closed: five radii, three weights, text pairs at
 * WCAG AA in both themes, no monospace, nothing on :root, and the Home loads the file last.
 */

const css = readFileSync(resolve('./public/revolution/assets/ds/tokens.css'), 'utf8');
const home = readFileSync(resolve('./public/revolution/index.html'), 'utf8');
const body = (sel: string) => {
  const at = css.indexOf(`${sel} {`);
  expect(at, `${sel} block`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('\n}', at));
};
const vars = (block: string) =>
  Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const lum = (c: Rgb) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: Rgb, b: Rgb) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** `rgb(var(--ink-rgb) / .58)` over a background, as the browser composites it. */
const over = (ink: Rgb, alpha: number, bg: Rgb): Rgb => ink.map((v, i) => v * alpha + bg[i] * (1 - alpha)) as Rgb;
const alphaOf = (v: string) => Number(/\/\s*([\d.]+)\)/.exec(v)?.[1] ?? 1);

const light = vars(body('.ds'));
const darkOnly = vars(body('html[data-mode="dark"] .ds'));
const dark = { ...light, ...darkOnly };

describe('ds tokens', () => {
  it('defines nothing on :root or html, so the older layers keep their values', () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules).not.toMatch(/(^|[\s,}]):root\b/);
    expect(rules).not.toMatch(/(^|})\s*html\s*\{/);
  });

  it('has exactly five radii and three weights', () => {
    expect(Object.keys(light).filter((k) => /^--r(-|$)/.test(k)).sort()).toEqual(['--r', '--r-l', '--r-pill', '--r-s', '--r-xs']);
    expect([light['--w-text'], light['--w-ui'], light['--dp-weight']]).toEqual(['400', '600', '850']);
  });

  it('dark mode only changes values the light set defines', () => {
    for (const k of Object.keys(darkOnly)) expect(light, k).toHaveProperty(k);
  });

  for (const [theme, set] of [['light', light], ['dark', dark]] as const) {
    it(`holds every text pair to 4.5:1 on paper and tint (${theme})`, () => {
      const ink = set['--ink-rgb'].split(/\s+/).map(Number) as Rgb;
      for (const bgName of ['--paper', '--tint']) {
        const bg = hex(set[bgName]);
        for (const t of ['--ink', '--ink-2', '--muted']) {
          const c = ratio(over(ink, alphaOf(set[t]), bg), bg);
          expect(c, `${t} on ${bgName}: ${c.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
        }
        for (const t of ['--accent-ink', '--danger', '--ok', '--warn']) {
          const c = ratio(hex(set[t]), bg);
          expect(c, `${t} on ${bgName}: ${c.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }

  it('uses the font the page already loads: no monospace, no serif', () => {
    expect(light['--font']).toMatch(/^"Mona Sans"/);
    expect(home).toContain('font-family:"Mona Sans"');
    expect(css).not.toMatch(/monospace|Menlo|Courier|SF Mono/);
    expect(css).not.toMatch(/(?<!sans-)serif|Playfair|Georgia|Times/);
  });

  it('has no muted cream, olive or moss surface: neutral greys, near black, lime', () => {
    for (const set of [light, dark]) {
      for (const k of ['--paper', '--tint', '--card', '--card-2', '--shade', '--shade-2']) {
        const [r, g, b] = hex(set[k]);
        expect(Math.max(r, g, b) - Math.min(r, g, b), `${k} ${set[k]} is tinted`).toBeLessThanOrEqual(2);
      }
    }
  });

  /* The kit and every section file take values from the tokens only: no colour, family, weight,
     radius or duration of their own. Pixel sizes of a part (a 44 px avatar, a 148 px strip column) are allowed. */
  const dsDir = resolve('./public/revolution/assets/ds');
  const parts = readdirSync(dsDir).filter((f) => f.endsWith('.css') && f !== 'tokens.css');
  it('has a kit and at least one section file', () => {
    expect(parts).toContain('kit.css');
    expect(parts.length).toBeGreaterThan(1);
  });
  for (const f of parts) {
    it(`${f} uses only token values`, () => {
      const src = readFileSync(join(dsDir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      const bad: string[] = [];
      const check = (re: RegExp, why: string) => { for (const m of src.matchAll(re)) bad.push(`${why}: ${m[0]}`); };
      check(/:[^;{}]*#[0-9a-f]{3,8}\b/gi, 'hex colour');
      check(/\brgba?\((?!var\()[^)]*\)/gi, 'literal rgb');
      check(/\bhsla?\(/gi, 'hsl');
      check(/font-family\s*:/gi, 'font-family');
      check(/font-weight\s*:\s*(?![\s]|var\()[^;]+/gi, 'font-weight');
      check(/border-radius\s*:\s*(?![\s]|var\(|0\b|50%)[^;]+/gi, 'radius');
      check(/\b\d*\.?\d+m?s\b(?![^(]*\))/g, 'duration');
      expect(bad, f).toEqual([]);
    });
  }

  it('loads after every older stylesheet on the Home, and before the ds section files', () => {
    const links = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    const at = links.indexOf('assets/ds/tokens.css');
    expect(at, 'tokens.css linked').toBeGreaterThan(-1);
    expect(links.slice(0, at).filter((l) => l.startsWith('assets/ds/')), 'ds files before the tokens').toEqual([]);
    expect(links.slice(at + 1).filter((l) => !l.startsWith('assets/ds/')), 'older layers after the tokens').toEqual([]);
  });
});
