import { readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';
import { staticImportsOf, versionOfFile } from '../../src/lib/previewAssetVersions';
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
        if (/\brel="modulepreload"/.test(m[0])) continue; // a hashed chunk, linked by the address the entry imports it from
        const url = m[1];
        const [path, query = ''] = url.split('?');
        // Links by site path into the preview (the React bundle) are versioned like relative ones.
        const inPreview = path.startsWith('/revolution/');
        if (!inPreview && /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(url)) continue; // external or absolute elsewhere
        const rel = inPreview ? path.slice('/revolution/'.length) : posix.normalize(posix.join(pageDir, path));
        const want = `v=${versionOfFile(root, rel)}`;
        if (query !== want) wrong.push(`${url} should end in ?${want}`);
      }
      expect(wrong, wrong.join('\n')).toEqual([]);
    },
  );

  it('versions the Home (index.html, a React page) in the first place: its stylesheet and its module entry', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    expect(html).toContain('<script type="module" src="/revolution/assets/home/home.js?v=');
    for (const name of ['/revolution/assets/home/home.css', '/revolution/assets/home/home.js']) {
      const at = html.indexOf(`${name}?v=`);
      expect(at, `${name} has no ?v=`).toBeGreaterThan(-1);
      expect(html.slice(at + name.length + 3, at + name.length + 14), name).toMatch(/^[0-9a-f]{10}"$/);
    }
  });

  it('preloads the chunks the Home entry imports, by their plain hashed address, so the browser reuses them', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    const start = /<script data-home-entry="(\/revolution\/assets\/home\/home\.js\?v=[0-9a-f]{10})">[\s\S]*?\(document,(\[[^\]]*\])\)<\/script>/.exec(html);
    expect(start, 'the scripts start from one inline script (src/lib/startAfterStyles.ts)').not.toBeNull();
    const preloaded = (JSON.parse(start![2]) as string[]).map((f) => f.slice('/revolution/'.length));
    const imported = staticImportsOf(root, 'assets/home/home.js');
    expect(imported.length, 'the entry imports its shared chunks').toBeGreaterThan(0);
    expect(preloaded.sort()).toEqual([...imported].sort());
    expect(start![1]).toBe(`/revolution/assets/home/home.js?v=${versionOfFile(root, 'assets/home/home.js')}`);
    expect(html, 'nothing competes with the stylesheet').not.toMatch(/<script type="module" src="\/revolution\/assets\/home\//);
  });

  it('the shared UI script hands its own version to the files it loads at run time', () => {
    const ui = readFileSync(join(root, 'assets/motion/ui.js'), 'utf8');
    expect(ui).toMatch(/l\.href = base \+ name \+ ver/);
    expect(ui).toMatch(/s\.src = base \+ name \+ ver/);
  });
});
