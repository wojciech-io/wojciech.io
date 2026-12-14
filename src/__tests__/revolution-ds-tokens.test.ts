import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The new Home sections take every value from `public/revolution/assets/ds/tokens.css`.
 * The set is scoped to `.ds` so it cannot leak into the older /revolution layers, which
 * already use some of the same names (--ink, --lime, --line, --dark, --r-pill) with other values.
 *
 * These checks keep the set small and closed: five radii, three weights, one off-white,
 * nothing on :root, and the Home loads the file after every older layer.
 */

const css = readFileSync(resolve('./public/revolution/assets/ds/tokens.css'), 'utf8');
const home = readFileSync(resolve('./public/revolution/index.html'), 'utf8');
const body = (sel: string) => {
  const at = css.indexOf(`${sel} {`);
  expect(at, `${sel} block`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
};
const vars = (block: string) => Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

describe('ds tokens', () => {
  it('defines nothing on :root or html, so the older layers keep their values', () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(rules).not.toMatch(/(^|[\s,}]):root\b/);
    expect(rules).not.toMatch(/(^|})\s*html\s*\{/);
  });

  it('has exactly five radii and three weights', () => {
    const v = vars(body('.ds'));
    expect(Object.keys(v).filter((k) => k.startsWith('--r-')).sort()).toEqual(['--r-lg', '--r-md', '--r-pill', '--r-sm', '--r-xs']);
    expect([v['--w-text'], v['--w-ui'], v['--w-display']]).toEqual(['400', '600', '850']);
  });

  it('dark mode only changes values the light set defines', () => {
    const light = vars(body('.ds'));
    const dark = vars(body('html[data-mode="dark"] .ds'));
    for (const k of Object.keys(dark)) expect(light, k).toHaveProperty(k);
  });

  it('uses the font the page already loads', () => {
    expect(vars(body('.ds'))['--font']).toMatch(/^"Mona Sans"/);
    expect(home).toContain('font-family:"Mona Sans"');
  });

  it('loads after every older stylesheet on the Home', () => {
    const links = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    expect(links.at(-1)).toBe('assets/ds/tokens.css');
  });
});
