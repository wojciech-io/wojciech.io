import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { versionAssets } from '../lib/revolutionHome';
import { versionOfFile } from '../lib/previewAssetVersions';

/**
 * The home page links its stylesheets and scripts by content hash, so a deploy
 * can never pair new HTML with an old cached stylesheet (see versionAssets).
 */

// The version of a file: its sha256, plus the files it loads at run time (none for these).
const hashOf = (urlPath: string) => versionOfFile(join(process.cwd(), 'public/revolution'), urlPath.slice('/revolution/'.length));
const sha = (urlPath: string) =>
  createHash('sha256').update(readFileSync(join(process.cwd(), 'public', urlPath))).digest('hex').slice(0, 10);

describe('versionAssets', () => {
  it('adds the first 10 hex chars of the file sha256 to a stylesheet link and keeps its other attributes', () => {
    const out = versionAssets('<link rel="stylesheet" href="/revolution/assets/g22/g22.css" data-g22>');
    expect(out).toBe(`<link rel="stylesheet" href="/revolution/assets/g22/g22.css?v=${hashOf('/revolution/assets/g22/g22.css')}" data-g22>`);
    expect(hashOf('/revolution/assets/g22/g22.css')).toMatch(/^[0-9a-f]{10}$/);
    expect(hashOf('/revolution/assets/g22/g22.css'), 'a file with no companions is versioned by its own sha256').toBe(sha('/revolution/assets/g22/g22.css'));
  });

  it('versions scripts, deferred or not, and the vendor scripts', () => {
    const out = versionAssets(
      '<script src="/revolution/vendor/gsap.min.js"></script><script src="/revolution/assets/g22/home-r7.js" defer></script>',
    );
    expect(out).toContain(`/revolution/vendor/gsap.min.js?v=${hashOf('/revolution/vendor/gsap.min.js')}"`);
    expect(out).toContain(`/revolution/assets/g22/home-r7.js?v=${hashOf('/revolution/assets/g22/home-r7.js')}" defer`);
  });

  it('changes the address when the bytes change: different files give different versions', () => {
    expect(hashOf('/revolution/assets/g22/g22.css')).not.toBe(hashOf('/revolution/assets/g22/home-r4.css'));
  });

  it('leaves fonts, images, other pages and external URLs alone', () => {
    const html =
      '<link rel="preload" href="/revolution/fonts/x.woff2" as="font">' +
      '<img src="/revolution/assets/icons/favicon-32.png">' +
      '<a href="/revolution/assets/g22/g22.css">not a link or script tag</a>' +
      '<script src="https://example.com/x.js"></script>';
    expect(versionAssets(html)).toBe(html);
  });

  it('replaces a hand-kept ?v= with the content hash instead of stacking a second one, and keeps other parameters', () => {
    const hash = hashOf('/revolution/assets/g22/g22.css');
    expect(versionAssets('<link rel="stylesheet" href="/revolution/assets/g22/g22.css?v=abc">')).toBe(
      `<link rel="stylesheet" href="/revolution/assets/g22/g22.css?v=${hash}">`,
    );
    expect(versionAssets('<link rel="stylesheet" href="/revolution/assets/g22/g22.css?x=1&v=abc">')).toBe(
      `<link rel="stylesheet" href="/revolution/assets/g22/g22.css?x=1&v=${hash}">`,
    );
  });

  it('fails the build when a linked file does not exist', () => {
    expect(() => versionAssets('<link rel="stylesheet" href="/revolution/assets/g22/does-not-exist.css">')).toThrow(
      /does-not-exist\.css/,
    );
  });
});
