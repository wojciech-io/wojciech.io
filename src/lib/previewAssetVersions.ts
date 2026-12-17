import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

/**
 * The static preview at /revolution/ links its stylesheets and scripts by bare relative path.
 * Cloudflare's zone setting "Browser Cache TTL" (default 4 hours) raises any smaller `max-age` of a
 * cacheable file type to 14400 s, whatever `_headers` says (measured on production: a rule of
 * `max-age=0, s-maxage=300` on /search/pagefind.js comes out as `max-age=14400, s-maxage=300`). So
 * after a deploy a repeat visitor got the new HTML with up to four hours of the old stylesheet. The page
 * itself is always revalidated, so the fix is in the page: at build time every local `<link>` and
 * `<script>` URL gets `?v=<first 10 hex chars of the sha256 of the file>`. A changed file is a
 * different URL and the cache is never asked for the old one.
 *
 * Files a script loads at run time from its own directory (`ui.js` loads `motion.css`, `carousel.js`
 * ...) are not in the HTML. They are part of that script's version, and the script hands its own
 * `?v=` on to them (see assets/motion/ui.js), so changing one changes the script's URL too.
 */

// An existing `?v=...` is a hand-kept cache-buster that nobody bumps: it is replaced by the content hash.
const LOCAL_ASSET = /(<(?:link|script)\b[^>]*?\b(?:href|src)=")([^"#?]+\.(?:css|js))(\?[^"#]*)?(")/g;

/** Where the preview root is served: a link that starts here points into it, from any page. */
const PREVIEW_PATH = '/revolution/';

/** `path` + the query it had (if any) with `v=<version>` set; other parameters stay. */
export function withVersion(path: string, query: string | undefined, version: string): string {
  const rest = (query ?? '').replace(/^\?/, '').split('&').filter((part) => part !== '' && !/^v(?:=|$)/.test(part));
  return `${path}?${[...rest, `v=${version}`].join('&')}`;
}

/** `css('motion.css')` / `js('carousel.js')` calls of the shared UI loader: the files it pulls in. */
const LOADED_BY_SCRIPT = /\b(?:css|js)\(\s*'([\w.-]+\.(?:css|js))'\s*\)/g;

function digest(parts: Buffer[]): string {
  const h = createHash('sha256');
  for (const part of parts) h.update(part);
  return h.digest('hex').slice(0, 10);
}

/** Version of one file of the preview: its own bytes, plus those of the files it loads at run time. */
export function versionOfFile(root: string, rel: string): string {
  const file = join(root, rel);
  if (!existsSync(file)) {
    throw new Error(`previewAssetVersions: ${rel} is linked from a preview page but ${file} does not exist`);
  }
  const own = readFileSync(file);
  const parts = [own];
  if (rel.endsWith('.js')) {
    const dir = posix.dirname(rel);
    const loaded = [...own.toString('utf8').matchAll(LOADED_BY_SCRIPT)].map((m) => m[1]);
    for (const name of [...new Set(loaded)].sort()) {
      const sibling = join(root, dir, name);
      if (!existsSync(sibling)) {
        throw new Error(`previewAssetVersions: ${rel} loads ${name} but ${sibling} does not exist`);
      }
      parts.push(Buffer.from(`\n/* ${name} */\n`), readFileSync(sibling));
    }
  }
  return digest(parts);
}

/**
 * Add `?v=` to every local stylesheet and script URL of one preview page.
 * @param html the page
 * @param pageDir the page's directory inside the preview root, '' for index.html, 'apps' for apps/x.html
 * @param root the preview root on disk (dist/revolution)
 */
export function versionPreviewHtml(html: string, pageDir: string, root: string): string {
  return html.replace(LOCAL_ASSET, (whole, open: string, url: string, query: string | undefined, close: string) => {
    // The React pages link their bundle by site path (/revolution/assets/home/home.js). Vite names the entry and
    // its stylesheet without a hash, so they need the same ?v= as the relative links of the static pages.
    if (url.startsWith(PREVIEW_PATH)) {
      // Not the module entry: its chunks import it by its plain address, and a second address loads a second copy
      // (two Reacts, and every page that loads a chunk breaks). It is served with no-cache (public/_headers).
      const version = versionOfFile(root, url.slice(PREVIEW_PATH.length)); // a missing file still fails the build
      if (/\btype="module"/.test(open)) return `${open}${url}${close}`;
      return `${open}${withVersion(url, query, version)}${close}`;
    }
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(url)) return whole; // absolute, external or data:
    const rel = posix.normalize(posix.join(pageDir, url));
    if (rel.startsWith('..')) return whole; // outside the preview
    return `${open}${withVersion(url, query, versionOfFile(root, rel))}${close}`;
  });
}

/** Rewrite every .html under the preview root in place. Returns the number of pages changed. */
export function versionPreviewTree(root: string): number {
  let changed = 0;
  const walk = (dir: string, pageDir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        walk(join(dir, entry.name), posix.join(pageDir, entry.name));
      } else if (entry.name.endsWith('.html')) {
        const file = join(dir, entry.name);
        const before = readFileSync(file, 'utf8');
        const after = versionPreviewHtml(before, pageDir, root);
        if (after !== before) {
          writeFileSync(file, after);
          changed += 1;
        }
      }
    }
  };
  walk(root, '');
  return changed;
}
