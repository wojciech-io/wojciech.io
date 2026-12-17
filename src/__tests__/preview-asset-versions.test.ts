import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { versionOfFile, versionPreviewHtml, versionPreviewTree } from '../lib/previewAssetVersions';

/**
 * The static /revolution/ preview links CSS and JS by bare relative path (the React pages by site path), and the zone keeps those files
 * in browsers for four hours whatever `_headers` says. The build adds `?v=<content hash>` to them.
 */

let root = '';
const put = (rel: string, body: string) => {
  const file = join(root, rel);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, body);
};

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'preview-versions-'));
  put('assets/g22/g22.css', 'a{color:red}');
  put('assets/crs/crs.js', 'console.log(1)');
  put('assets/motion/ui.js', "css('motion.css'); css('ui.css'); if (x) { css('carousel.css'); js('carousel.js'); }");
  put('assets/motion/motion.css', 'm{}');
  put('assets/motion/ui.css', 'u{}');
  put('assets/motion/carousel.css', 'c{}');
  put('assets/motion/carousel.js', 'car()');
  put('vendor/gsap.min.js', 'gsap');
  put('assets/icons/favicon.svg', '<svg/>');
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('versionOfFile', () => {
  it('is 10 hex chars and changes with the bytes', () => {
    const before = versionOfFile(root, 'assets/g22/g22.css');
    expect(before).toMatch(/^[0-9a-f]{10}$/);
    put('assets/g22/g22.css', 'a{color:blue}');
    expect(versionOfFile(root, 'assets/g22/g22.css')).not.toBe(before);
    put('assets/g22/g22.css', 'a{color:red}');
    expect(versionOfFile(root, 'assets/g22/g22.css')).toBe(before);
  });

  it('counts the files a script loads at run time: changing one changes the script version', () => {
    const before = versionOfFile(root, 'assets/motion/ui.js');
    put('assets/motion/carousel.css', 'c{color:red}');
    expect(versionOfFile(root, 'assets/motion/ui.js')).not.toBe(before);
    put('assets/motion/carousel.css', 'c{}');
    expect(versionOfFile(root, 'assets/motion/ui.js')).toBe(before);
    // A script that loads nothing is not affected by its neighbours.
    const crs = versionOfFile(root, 'assets/crs/crs.js');
    put('assets/motion/carousel.js', 'car(2)');
    expect(versionOfFile(root, 'assets/crs/crs.js')).toBe(crs);
    put('assets/motion/carousel.js', 'car()');
  });

  it('fails when a file, or a file it loads, is missing', () => {
    expect(() => versionOfFile(root, 'assets/g22/nope.css')).toThrow(/nope\.css/);
    put('assets/motion/broken.js', "css('missing.css')");
    expect(() => versionOfFile(root, 'assets/motion/broken.js')).toThrow(/missing\.css/);
  });
});

describe('versionPreviewHtml', () => {
  const v = (rel: string) => versionOfFile(root, rel);

  it('versions relative stylesheet and script URLs of a page in the root and keeps the other attributes', () => {
    const out = versionPreviewHtml(
      '<link rel="stylesheet" href="assets/g22/g22.css" data-g22><script src="vendor/gsap.min.js"></script><script src="assets/crs/crs.js" defer></script>',
      '',
      root,
    );
    expect(out).toBe(
      `<link rel="stylesheet" href="assets/g22/g22.css?v=${v('assets/g22/g22.css')}" data-g22>` +
        `<script src="vendor/gsap.min.js?v=${v('vendor/gsap.min.js')}"></script>` +
        `<script src="assets/crs/crs.js?v=${v('assets/crs/crs.js')}" defer></script>`,
    );
  });

  it('resolves ../ from a page in a sub-folder', () => {
    const out = versionPreviewHtml('<link rel="stylesheet" href="../assets/g22/g22.css">', 'apps', root);
    expect(out).toBe(`<link rel="stylesheet" href="../assets/g22/g22.css?v=${v('assets/g22/g22.css')}">`);
  });

  it('leaves images, external and absolute URLs, URLs outside the preview and already versioned ones', () => {
    const html =
      '<link rel="icon" href="assets/icons/favicon.svg">' +
      '<script src="https://example.com/x.js"></script>' +
      '<script src="//cdn.example.com/x.js"></script>' +
      '<link rel="stylesheet" href="/_astro/site.css">' +
      '<link rel="stylesheet" href="../../elsewhere.css">' +
      '<a href="assets/g22/g22.css">a link, not a stylesheet</a>';
    expect(versionPreviewHtml(html, '', root)).toBe(html);
  });

  it('versions links by site path into /revolution/ from a page in any folder, the module entry too', () => {
    put('assets/home/home.js', 'react();import("./chunks/lib-AbCdEf12.js")');
    put('assets/home/chunks/lib-AbCdEf12.js', 'export const lib=1');
    put('assets/home/home.css', 'r{}');
    const tags = '<link rel="stylesheet" href="/revolution/assets/home/home.css"><script type="module" src="/revolution/assets/home/home.js"></script>';
    const want =
      `<link rel="stylesheet" href="/revolution/assets/home/home.css?v=${v('assets/home/home.css')}">` +
      `<script type="module" src="/revolution/assets/home/home.js?v=${v('assets/home/home.js')}"></script>`;
    expect(versionPreviewHtml(tags, '', root)).toBe(want);
    expect(versionPreviewHtml(tags, 'apps', root)).toBe(want);
    expect(versionPreviewHtml(want, '', root), 'idempotent').toBe(want);
    expect(versionPreviewHtml(want.replace(/home\.js\?v=\w+"/, 'home.js?v=0123456789"'), '', root), 'an old ?v= on the entry is replaced').toBe(want);
    expect(() => versionPreviewHtml('<script type="module" src="/revolution/assets/home/gone.js"></script>', '', root)).toThrow(/gone\.js/);
  });

  it('fails the build when a chunk imports the module entry by its plain address (the page would load it twice)', () => {
    put('assets/twice/main.js', 'boot()');
    put('assets/twice/chunks/page-12345678.js', 'import{a as b}from"../main.js";b()');
    expect(() => versionPreviewHtml('<script type="module" src="/revolution/assets/twice/main.js"></script>', '', root))
      .toThrow(/chunks\/page-12345678\.js imports the module entry assets\/twice\/main\.js/);
    // a chunk that imports only other chunks is fine
    put('assets/twice/chunks/page-12345678.js', 'import("./other-12345678.js")');
    expect(versionPreviewHtml('<script type="module" src="/revolution/assets/twice/main.js"></script>', '', root))
      .toBe(`<script type="module" src="/revolution/assets/twice/main.js?v=${v('assets/twice/main.js')}"></script>`);
  });

  it('replaces a hand-kept ?v= by the content hash, keeps other parameters and is idempotent', () => {
    const hash = v('assets/g22/g22.css');
    const once = versionPreviewHtml('<link rel="stylesheet" href="assets/g22/g22.css?v=537fdb68">', '', root);
    expect(once).toBe(`<link rel="stylesheet" href="assets/g22/g22.css?v=${hash}">`);
    expect(versionPreviewHtml(once, '', root)).toBe(once);
    expect(versionPreviewHtml('<script src="assets/crs/crs.js?x=1&v=old"></script>', '', root)).toBe(
      `<script src="assets/crs/crs.js?x=1&v=${v('assets/crs/crs.js')}"></script>`,
    );
  });

  it('fails the build for a linked file that does not exist', () => {
    expect(() => versionPreviewHtml('<link rel="stylesheet" href="assets/g22/gone.css">', '', root)).toThrow(/gone\.css/);
  });
});

describe('versionPreviewTree', () => {
  it('rewrites every page, sub-folders included, and a second run changes nothing', () => {
    put('index.html', '<link rel="stylesheet" href="assets/g22/g22.css">');
    put('apps/a.html', '<script src="../assets/crs/crs.js"></script>');
    put('about.html', '<p>no assets</p>');
    expect(versionPreviewTree(root)).toBe(2);
    expect(readFileSync(join(root, 'index.html'), 'utf8')).toMatch(/g22\.css\?v=[0-9a-f]{10}"/);
    expect(readFileSync(join(root, 'apps/a.html'), 'utf8')).toMatch(/crs\.js\?v=[0-9a-f]{10}"/);
    expect(versionPreviewTree(root)).toBe(0);
  });
});
