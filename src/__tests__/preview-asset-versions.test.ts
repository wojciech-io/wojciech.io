import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pageChunkOf, versionOfFile, versionPreviewHtml, versionPreviewTree } from '../lib/previewAssetVersions';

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

  it('preloads the chunks a module entry imports statically, once, by their plain address', () => {
    put('assets/split/main.js', 'import{a as b}from"./chunks/react-AAAA1111.js";import"./chunks/shared-BBBB2222.js";import("./chunks/lazy-CCCC3333.js");b()');
    put('assets/split/chunks/react-AAAA1111.js', 'import{r as q}from"./runtime-DDDD4444.js";export{q as a}');
    put('assets/split/chunks/runtime-DDDD4444.js', 'export const r=1');
    put('assets/split/chunks/shared-BBBB2222.js', 'export const s=2');
    put('assets/split/chunks/lazy-CCCC3333.js', 'import{a}from"./react-AAAA1111.js";a()');
    const tag = '<script type="module" src="/revolution/assets/split/main.js"></script>';
    const links = ['react-AAAA1111', 'runtime-DDDD4444', 'shared-BBBB2222']
      .map((n) => `<link rel="modulepreload" href="/revolution/assets/split/chunks/${n}.js">`).join('');
    const want = `${links}<script type="module" src="/revolution/assets/split/main.js?v=${v('assets/split/main.js')}"></script>`;
    const once = versionPreviewHtml(tag, '', root);
    expect(once, 'static imports and theirs, not the dynamic one').toBe(want);
    expect(versionPreviewHtml(once, '', root), 'a second pass adds nothing and leaves the links alone').toBe(want);
  });

  it('adds no preload for an entry without static imports', () => {
    put('assets/solo/main.js', 'boot();import("./chunks/x-EEEE5555.js")');
    put('assets/solo/chunks/x-EEEE5555.js', 'export const x=1');
    expect(versionPreviewHtml('<script type="module" src="/revolution/assets/solo/main.js"></script>', '', root))
      .toBe(`<script type="module" src="/revolution/assets/solo/main.js?v=${v('assets/solo/main.js')}"></script>`);
  });

  it('links the chunk of the page family an inner page of the Home bundle needs, and what that chunk imports', () => {
    put('assets/home/home.js', 'import"./chunks/shared-SSSS1111.js";import("./chunks/pages3-PPPP3333.js")');
    put('assets/home/chunks/shared-SSSS1111.js', 'export const s=1');
    put('assets/home/chunks/panel-QQQQ4444.js', 'export const q=1');
    put('assets/home/chunks/pages3-PPPP3333.js', 'import{s}from"./shared-SSSS1111.js";/* empty css               */import{q}from"./panel-QQQQ4444.js";q(s)');
    const page = (attrs: string) => `<body${attrs}><script type="module" src="/revolution/assets/home/home.js"></script></body>`;
    const linked = (html: string) => [...html.matchAll(/<link rel="modulepreload" href="[^"]*\/([\w-]+)\.js">/g)].map((m) => m[1]);
    const note = versionPreviewHtml(page(' class="x" data-page="note"'), '', root);
    expect(linked(note)).toEqual(['shared-SSSS1111', 'pages3-PPPP3333', 'panel-QQQQ4444']);
    expect(versionPreviewHtml(note, '', root), 'idempotent').toBe(note);
    expect(linked(versionPreviewHtml(page(''), '', root)), 'the Home has no page chunk').toEqual(['shared-SSSS1111']);
    expect(() => versionPreviewHtml(page(' data-page="brand-new"'), '', root)).toThrow(/brand-new.*PAGE_CHUNKS/);
    expect(() => versionPreviewHtml(page(' data-page="contact"'), '', root), 'the chunk is gone').toThrow(/contact-\*\.js/);
  });

  it('knows the chunk of every page main.tsx loads on demand', () => {
    const main = readFileSync('apps/revolution-home/src/main.tsx', 'utf8');
    const inner = [...main.matchAll(/^ {2}'?([\w-]+)'?: async \(\) => \{ const \{ \w+ \} = await import\('\.\/([\w-]+)'\)/gm)];
    expect(inner.length).toBeGreaterThan(15);
    for (const [, page, module] of inner) {
      put(`assets/home/chunks/${module}-ZZZZ9999.js`, '');
      expect(pageChunkOf(root, 'assets/home/home.js', `<body data-page="${page}">`), page).toContain(`/chunks/${module}-`);
    }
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
