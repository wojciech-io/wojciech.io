import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { absolutizeAssets } from '../lib/revolutionLocalePages';
import { HERO_PHOTO } from '../../apps/revolution-home/src/hero-test';
import { HOME_BUNDLE, HOME_STYLES, reactPages } from './revolution-pages';

/**
 * The Home hero photo is the largest contentful paint. The React Home renders it from the bundle, so
 * a small script in the shell's <head> preloads it at high priority to start the download before the bundle
 * runs (only for the versions of the hero test that show it, src/hero-test.ts), and the head preloads the one font the hero heading needs. A preload that names a file the page does not paint
 * is a wasted high-priority download: tests/e2e/revolution-home-lcp.spec.ts checks in a browser that
 * the preloaded photo is the one the hero shows. Here: the static part, read from the shells.
 *
 * Retired with the static Home: the srcset/sizes equality of preload and <img> and the widths read
 * from the files (the React hero has one file per take, no srcset), and the three.js loading check
 * (the React Home does not use three.js).
 */

const root = join(process.cwd(), 'public/revolution');
const shells = reactPages();
const index = shells.find((p) => p.page === 'index.html')?.html ?? '';
const head = (html: string) => html.slice(0, html.indexOf('</head>'));
/** The href of one tag. A fixed pattern, so no regex is built from a variable. */
const hrefOf = (tag: string): string | undefined => tag.match(/\shref="([^"]*)"/)?.[1];

describe('the Home hero photo', () => {
  it('is preloaded by the hero script of the Home shell, at high priority, and by no static link', () => {
    expect(index, 'public/revolution/index.html is a React shell').not.toBe('');
    // A static link would be downloaded for version b of the hero test as well, which shows no photo.
    expect(head(index)).not.toMatch(/<link rel="preload"[^>]*as="image"/);
    const script = head(index).match(/<script data-hero-test>([\s\S]*?)<\/script>/)?.[1] ?? '';
    expect(script).toContain("l.fetchPriority='high'");
    expect(script).toContain(`l.href='${HERO_PHOTO}'`);
    expect(existsSync(join(root, HERO_PHOTO.slice('/revolution/'.length))), HERO_PHOTO).toBe(true);
  });

  it('is the photo of a hero <img> in the bundle source, which the bundle marks high priority', () => {
    const main = readFileSync(join(process.cwd(), 'apps/revolution-home/src/main.tsx'), 'utf8');
    expect(main).toMatch(new RegExp(`<img src="${HERO_PHOTO.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}"[^>]*fetchPriority="high"`));
  });
});

describe('the React shells', () => {
  it.each(shells.map((p) => [p.page, p.html] as const))('%s preloads the hero font with crossorigin, from a file that exists', (_page, html) => {
    const font = head(html).match(/<link rel="preload"[^>]*as="font"[^>]*>/)?.[0] ?? '';
    expect(font, 'font preload').not.toBe('');
    expect(font).toContain('crossorigin');
    expect(font).toContain('type="font/woff2"');
    const href = hrefOf(font) ?? '';
    expect(existsSync(join(root, href.replace(/^\/revolution\//, ''))), href).toBe(true);
  });

  it.each(shells.map((p) => [p.page, p.html] as const))('%s blocks the parser with no script: one module entry and one stylesheet', (_page, html) => {
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)];
    expect(scripts.map((m) => m[1].split('?')[0])).toEqual([HOME_BUNDLE]);
    expect(scripts[0][0]).toContain('type="module"');
    expect(html.match(/<link rel="stylesheet"[^>]*>/g)?.map((t) => hrefOf(t)?.split('?')[0])).toEqual([HOME_STYLES]);
  });
});

describe('absolutizeAssets', () => {
  it('rewrites every candidate of a srcset and of the imagesrcset of a preload link', () => {
    const out = absolutizeAssets('<link rel="preload" as="image" href="assets/a.webp" imagesrcset="assets/a-1.webp 1w, assets/a-2.webp 2w">');
    expect(out).toBe('<link rel="preload" as="image" href="/revolution/assets/a.webp" imagesrcset="/revolution/assets/a-1.webp 1w, /revolution/assets/a-2.webp 2w">');
  });
});
