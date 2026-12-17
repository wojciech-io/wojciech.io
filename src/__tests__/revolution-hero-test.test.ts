import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { HERO_KEY, HERO_PHOTO, HERO_ROOM, HERO_SPLIT, heroScript } from '../../apps/revolution-home/src/hero-test';

/**
 * The A/B/C test of the Home hero (apps/revolution-home/src/hero-test.ts): the script in the head of the shell is the
 * one the source describes, it splits evenly, and it stores nothing. What a visitor sees and what is measured is
 * checked in a browser: tests/e2e/revolution-hero-test.spec.ts.
 */
const shell = readFileSync(join(process.cwd(), 'public/revolution/index.html'), 'utf8');

function pick(search: string, store: Record<string, string> = {}, random = Math.random, theme = 'light') {
  const writes: string[] = [];
  const dataset: Record<string, string> = { theme };
  const preloads: string[] = [];
  runInNewContext(heroScript(), {
    URLSearchParams,
    location: { search },
    localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string) => writes.push(k) },
    Math: { floor: Math.floor, random },
    document: { documentElement: { dataset }, createElement: () => ({}), head: { appendChild: (l: { href: string }) => preloads.push(l.href) } },
  });
  return { hero: dataset.hero, forced: 'heroForced' in dataset, writes, preloads };
}

describe('the pick of the Home hero', () => {
  it('stands in the head of the shell exactly as the source writes it', () => {
    const head = shell.slice(0, shell.indexOf('</head>'));
    expect(head, 'run: node apps/revolution-home/scripts/prerender.mjs index.html').toContain(`<script data-hero-test>${heroScript()}</script>`);
    expect(existsSync(join(process.cwd(), 'public', HERO_PHOTO))).toBe(true);
  });

  it('splits evenly between the versions of HERO_SPLIT', () => {
    const seen: Record<string, number> = {};
    for (let i = 0; i < 300; i += 1) seen[pick('', {}, () => i / 300).hero] = (seen[pick('', {}, () => i / 300).hero] ?? 0) + 1;
    expect(Object.keys(seen).sort().join('')).toBe([...HERO_SPLIT].sort().join(''));
    for (const n of Object.values(seen)) expect(Math.abs(n - 300 / HERO_SPLIT.length)).toBeLessThanOrEqual(1);
  });

  it.each(['a', 'b', 'c'])('?hero=%s forces that version and marks the visit', (h) => {
    expect(pick(`?hero=${h}`, { 'cookie-consent': 'accepted', [HERO_KEY]: 'a' })).toMatchObject({ hero: h, forced: true });
  });

  it('keeps the stored version only with consent, and ignores a value that is not a version', () => {
    const last = () => 0.999;
    expect(pick('', { 'cookie-consent': 'accepted', [HERO_KEY]: 'a' }, last).hero).toBe('a');
    expect(pick('', { 'cookie-consent': 'declined', [HERO_KEY]: 'a' }, last).hero).toBe(HERO_SPLIT.at(-1));
    expect(pick('', { 'cookie-consent': 'accepted', [HERO_KEY]: 'zz' }, last).hero).toBe(HERO_SPLIT.at(-1));
    expect(pick('?hero=d', {}, last)).toMatchObject({ hero: HERO_SPLIT.at(-1), forced: false });
  });

  it('writes nothing, and preloads the portrait only for a version that shows it, and the room of version a in its theme', () => {
    for (const h of ['a', 'b', 'c']) {
      const p = pick(`?hero=${h}`);
      expect(p.writes).toEqual([]);
      expect(p.preloads).toEqual(h === 'b' ? [] : h === 'a' ? [HERO_PHOTO, HERO_ROOM.light] : [HERO_PHOTO]);
    }
    expect(pick('?hero=a', {}, Math.random, 'dark').preloads).toEqual([HERO_PHOTO, HERO_ROOM.dark]);
    for (const f of [...Object.values(HERO_ROOM), '/revolution/h/me-point-560.webp']) expect(existsSync(join(process.cwd(), 'public', f)), f).toBe(true);
  });
});

describe('the prerendered Home', () => {
  it('shows version a without JavaScript and holds b and c as inert templates, for wide screens and phones', () => {
    const body = shell.slice(shell.indexOf('<div id="root">'));
    const outside = body.replace(/<template[\s\S]*?<\/template>/g, '');
    expect(outside).toContain('<section class="hero"');
    expect(outside).not.toMatch(/<section class="h[bc][ "]/);
    expect([...body.matchAll(/<template data-hero="(\w)" data-w="(\w+)"><section class="h([bc])/g)].map((m) => `${m[1]}${m[3]} ${m[2]}`)).toEqual(['bb wide', 'bb phone', 'cc wide', 'cc phone']);
  });
});
