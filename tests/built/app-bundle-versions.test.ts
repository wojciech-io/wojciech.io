import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { versionOfFile } from '../../src/lib/previewAssetVersions';
import { DIST, requireDist } from './helpers';

/**
 * Every page of the built site, the root addresses (dist/index.html, dist/pl/about/index.html ...) as well as the
 * /revolution/ copies, must ask for the app bundles under /revolution/ by content. Pages are always revalidated, but
 * the zone keeps CSS and JS in browsers for four hours: on 17.12 (PR #969) a returning visitor got the new HTML with
 * the old home.js, and hero A stayed 891 px tall instead of 808 until the cached file expired.
 */

requireDist();
const ROOT = join(DIST, 'revolution');
const HOME = '/revolution/assets/home/home.js';

const htmlFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);

/** `<script src>` and `<link href>` that point at a stylesheet or script of /revolution/ by site path. A modulepreload link
 *  names a hashed chunk by the address its importer resolves to, which has no ?v=: tests/built/preview-asset-versions.test.ts. */
const BY_SITE_PATH = /<(?:link|script)\b(?![^>]*\brel="modulepreload")[^>]*?\b(?:href|src)="(\/revolution\/[^"#?]+\.(?:css|js))(\?[^"#]*)?"/g;

const pages = htmlFiles(DIST).map((file) => [relative(DIST, file), file] as const);
const linking = pages.filter(([, file]) => readFileSync(file, 'utf8').includes('/revolution/assets/'));

describe('app bundles are linked by content on every built page', () => {
  it('has the React pages on the root addresses to check', () => {
    const react = linking.filter(([, file]) => readFileSync(file, 'utf8').includes(`src="${HOME}`)).map(([name]) => name);
    expect(react).toContain('index.html');
    expect(react).toContain('pl/about/index.html');
    expect(react.length).toBeGreaterThanOrEqual(50);
  });

  it.each(linking)('%s: no /revolution/ stylesheet or script, home.js included, without ?v=<its content hash>', (_name, file) => {
    const html = readFileSync(file, 'utf8');
    const wrong: string[] = [];
    for (const [, path, query = ''] of html.matchAll(BY_SITE_PATH)) {
      const want = `v=${versionOfFile(ROOT, path.slice('/revolution/'.length))}`;
      if (!query.slice(1).split('&').includes(want)) wrong.push(`${path}${query} should carry ?${want}`);
    }
    expect(wrong, wrong.join('\n')).toEqual([]);
  });

  it('the Home bundle loads each demo by ?v=<its content hash>, so a deploy never pairs it with an old demo', () => {
    // The loader sits in one of the chunks. Their names carry a hash of what is in them, so a new demo renames the chunk.
    const chunks = readdirSync(join(ROOT, 'assets/home/chunks')).map((f) => `assets/home/chunks/${f}`);
    const bundle = ['assets/home/home.js', ...chunks].map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n');
    const demos = readdirSync(join(ROOT, 'assets/demos')).filter((f) => f.endsWith('.js'));
    expect(demos.length).toBeGreaterThanOrEqual(6);
    for (const demo of demos) {
      // the minifier may write the map's keys and strings in any quotes; the 10 hex chars are what has to be there
      expect(bundle, `${demo}: the bundle has no version of it, or an old one`).toContain(versionOfFile(ROOT, `assets/demos/${demo}`));
    }
    expect(bundle, 'the demo loader must append the version').toMatch(/\/revolution\/assets\/demos\/\$\{[^}]+\}\.js/);
  });
});
