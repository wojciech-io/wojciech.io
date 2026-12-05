import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { absolutizeAssets } from '../lib/revolutionLocalePages';

/**
 * The Home hero photo is the largest contentful paint. It ships in four widths, and the head
 * preloads it. A preload whose srcset or sizes differs from the <img> by one character makes the
 * browser fetch the photo twice, so the two are held equal here, and the declared widths are
 * read from the files, not trusted.
 */

const root = join(process.cwd(), 'public/revolution');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const attr = (tag: string, name: string): string | undefined => {
  const start = tag.indexOf(` ${name}="`);
  if (start < 0) return undefined;
  const from = start + name.length + 3;
  return tag.slice(from, tag.indexOf('"', from));
};

const hero = /<img class="hero__me"[^>]*>/.exec(html)?.[0] ?? '';
const preload = /<link rel="preload" as="image"[^>]*>/.exec(html)?.[0] ?? '';

describe('the Home hero photo', () => {
  it('is preloaded with the same candidates and sizes as the image, at high priority', () => {
    expect(hero, 'the hero <img>').not.toBe('');
    expect(preload, 'the preload link in <head>').not.toBe('');
    expect(attr(preload, 'imagesrcset')).toBe(attr(hero, 'srcset'));
    expect(attr(preload, 'imagesizes')).toBe(attr(hero, 'sizes'));
    expect(attr(preload, 'href')).toBe(attr(hero, 'src'));
    expect(preload).toContain('fetchpriority="high"');
    expect(hero).toContain('fetchpriority="high"');
    expect(hero, 'the LCP image is never lazy').not.toContain('loading="lazy"');
    expect(html.indexOf(preload), 'the preload sits in the head').toBeLessThan(html.indexOf('</head>'));
  });

  it('declares each candidate with the real width of its file', async () => {
    const candidates = (attr(hero, 'srcset') ?? '').split(',').map((c) => c.trim().split(/\s+/));
    expect(candidates.length).toBeGreaterThanOrEqual(3);
    for (const [url, descriptor] of candidates) {
      const { width } = await sharp(join(root, url)).metadata();
      expect(descriptor, url).toBe(`${width}w`);
    }
  });
});

describe('absolutizeAssets', () => {
  it('rewrites every candidate of a srcset and of the imagesrcset of a preload link', () => {
    const out = absolutizeAssets('<link rel="preload" as="image" href="assets/a.webp" imagesrcset="assets/a-1.webp 1w, assets/a-2.webp 2w">');
    expect(out).toBe('<link rel="preload" as="image" href="/revolution/assets/a.webp" imagesrcset="/revolution/assets/a-1.webp 1w, /revolution/assets/a-2.webp 2w">');
  });
});

describe('three.js on the Home', () => {
  it('is not a parser-blocking tag: only the depth-effect block loads it, after the page', () => {
    expect(html).not.toMatch(/<script[^>]+three\.min\.js/);
    expect(html).toContain("s.src='vendor/three.min.js'");
    expect(html, 'GLTFLoader is not used anywhere').not.toContain('GLTFLoader');
  });
});
