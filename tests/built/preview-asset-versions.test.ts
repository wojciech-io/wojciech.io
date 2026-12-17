import { readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';
import { versionOfFile } from '../../src/lib/previewAssetVersions';
import { DIST, requireDist } from './helpers';

/**
 * Cloudflare's zone setting "Browser Cache TTL" (4 hours) raises any smaller max-age of a CSS or JS file,
 * whatever `_headers` says, so the pages of the /revolution/ preview carry a content hash in every local
 * stylesheet and script URL (added after the build, src/lib/previewAssetVersions.ts). A file that changes
 * is a new address, and the page that links it is always revalidated.
 */

requireDist();
const root = join(DIST, 'revolution');

function pages(dir = root, pageDir = ''): Array<{ file: string; pageDir: string }> {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? pages(join(dir, e.name), posix.join(pageDir, e.name))
      : e.name.endsWith('.html')
        ? [{ file: join(dir, e.name), pageDir }]
        : [],
  );
}

const LOCAL = /<(?:link|script)\b[^>]*?\b(?:href|src)="([^"#]+\.(?:css|js)(?:\?[^"#]*)?)"/g;

describe('/revolution/ pages version their CSS and JS', () => {
  const all = pages();

  it('has the preview pages to check', () => {
    expect(all.length).toBeGreaterThanOrEqual(25);
  });

  it.each(all.map((p) => [posix.join(p.pageDir, p.file.split('/').pop()!), p] as const))(
    '%s: every local stylesheet and script has ?v= equal to the version of the file in dist',
    (_name, { file, pageDir }) => {
      const html = readFileSync(file, 'utf8');
      const wrong: string[] = [];
      for (const m of html.matchAll(LOCAL)) {
        const url = m[1];
        const [path, query = ''] = url.split('?');
        // Links by site path into the preview (the React bundle) are versioned like relative ones.
        const inPreview = path.startsWith('/revolution/');
        if (!inPreview && /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(url)) continue; // external or absolute elsewhere
        const rel = inPreview ? path.slice('/revolution/'.length) : posix.normalize(posix.join(pageDir, path));
        const want = `v=${versionOfFile(root, rel)}`;
        // The module entry (home.js) keeps its plain address: its chunks import it so (src/lib/previewAssetVersions.ts).
        if (path === '/revolution/assets/home/home.js') { if (query) wrong.push(`${url} should have no query`); continue; }
        if (query !== want) wrong.push(`${url} should end in ?${want}`);
      }
      expect(wrong, wrong.join('\n')).toEqual([]);
    },
  );

  it('versions the Home (index.html, a React page) in the first place: its stylesheet, not its module entry', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    expect(html).toContain('<script type="module" src="/revolution/assets/home/home.js">');
    for (const name of ['/revolution/assets/home/home.css']) {
      const at = html.indexOf(`${name}?v=`);
      expect(at, `${name} has no ?v=`).toBeGreaterThan(-1);
      expect(html.slice(at + name.length + 3, at + name.length + 14), name).toMatch(/^[0-9a-f]{10}"$/);
    }
  });

  it('the shared UI script hands its own version to the files it loads at run time', () => {
    const ui = readFileSync(join(root, 'assets/motion/ui.js'), 'utf8');
    expect(ui).toMatch(/l\.href = base \+ name \+ ver/);
    expect(ui).toMatch(/s\.src = base \+ name \+ ver/);
  });
});
