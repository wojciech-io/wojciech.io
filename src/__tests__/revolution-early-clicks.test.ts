import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { EARLY, withEarly } from '../../apps/revolution-home/scripts/early.mjs';
import { PREVIEW_ROOT, isReactPage } from './revolution-pages';

/*
 * Clicks made before React has mounted are held by a small inline script in every shell
 * (apps/revolution-home/src/early-inline.js). After a change to it run
 * `node apps/revolution-home/scripts/early.mjs`, which puts the new version into all of them.
 */
const shells = readdirSync(PREVIEW_ROOT, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.html'))
  .map((f) => [f, readFileSync(join(PREVIEW_ROOT, f), 'utf8')] as const)
  .filter(([, html]) => isReactPage(html));

describe('the early click script of the /revolution/ shells', () => {
  it('is checked on every shell', () => {
    expect(shells.length).toBeGreaterThanOrEqual(40);
  });

  it.each(shells)('%s has the current version once, right before #root', (_file, html) => {
    expect(html.split('<script data-early>')).toHaveLength(2);
    expect(html).toContain(`${EARLY}<div id="root">`);
    expect(withEarly(html)).toBe(html);
  });

  it.each(shells)('%s tags the Book a call link of its header for the click tracking', (_file, html) => {
    const cta = html.match(/<a class="nav__cta"[^>]*>/)?.[0];
    expect(cta).toContain('data-mp-cta="Book a call" data-mp-location="header"');
  });

  it('stays small: every page carries it', () => {
    expect(EARLY.length).toBeLessThan(3500);
  });
});
