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
 * The module entries of the React bundles (assets/home/home.js) are versioned the same way. Their chunks have
 * hashed names written into the entry, so the entry's bytes, and so its `?v=`, change whenever a chunk does. The
 * demos that home.js mounts at run time get their `?v=` from the home build (apps/revolution-home/vite.config.mjs).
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

/** The files a script loads at run time from its own directory, as paths inside the preview root. */
export function siblingsLoadedBy(rel: string, code: string): string[] {
  const names = [...code.matchAll(LOADED_BY_SCRIPT)].map((m) => m[1]);
  return [...new Set(names)].sort().map((name) => posix.join(posix.dirname(rel), name));
}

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
    for (const path of siblingsLoadedBy(rel, own.toString('utf8'))) {
      const name = posix.basename(path);
      const sibling = join(root, path);
      if (!existsSync(sibling)) {
        throw new Error(`previewAssetVersions: ${rel} loads ${name} but ${sibling} does not exist`);
      }
      parts.push(Buffer.from(`\n/* ${name} */\n`), readFileSync(sibling));
    }
  }
  return digest(parts);
}

/** Specifiers of static and dynamic imports in a built module: `from"./x.js"`, `import("./x.js")`, `import"./x.js"`. */
const IMPORTED = /\b(?:from|import)\s*\(?\s*(["'`])(\.{1,2}\/[^"'`]+)\1/g;

/**
 * A module entry linked with `?v=` is a different module record from the same file imported by its plain address.
 * The bundles (apps/revolution-home, apps/revolution-demos) keep shared code in hashed chunks that do not import
 * their entry, so the versioned address is the only one. If a build ever made a chunk import the entry, the page
 * would load the entry twice (two Reacts): fail the build instead, naming the chunk.
 */
export function assertEntryNotImported(root: string, rel: string): void {
  const dir = posix.dirname(rel);
  for (const name of readdirSync(join(root, dir), { recursive: true }) as string[]) {
    const from = posix.join(dir, name.split('\\').join('/'));
    if (!from.endsWith('.js') || from === rel) continue;
    const code = readFileSync(join(root, from), 'utf8');
    for (const m of code.matchAll(IMPORTED)) {
      if (posix.normalize(posix.join(posix.dirname(from), m[2].split('?')[0])) === rel) {
        throw new Error(`previewAssetVersions: ${from} imports the module entry ${rel} by its plain address, so the `
          + `versioned ${rel}?v= would load it twice. Keep shared code out of the entry (a chunk of its own).`);
      }
    }
  }
}

/** Static imports of a built module (`import{a}from"./x.js"`, `import"./x.js"`, `export*from"./x.js"`), not `import("./x.js")`. */
const STATIC_IMPORT = /(?:^|[;}\n]|\*\/)\s*(?:import|export)\b\s*(?:[^;'"`()]*?\bfrom\s*)?(["'])(\.{1,2}\/[^"'`]+)\1/g;

/** The chunks an entry loads before it can run, as paths inside the preview root: its static imports, and theirs. */
export function staticImportsOf(root: string, rel: string): string[] {
  const found: string[] = [];
  const walk = (from: string) => {
    const code = readFileSync(join(root, from), 'utf8');
    for (const m of code.matchAll(STATIC_IMPORT)) {
      const to = posix.normalize(posix.join(posix.dirname(from), m[2].split('?')[0]));
      if (to === rel || found.includes(to) || !existsSync(join(root, to))) continue;
      found.push(to);
      walk(to);
    }
  };
  walk(rel);
  return found;
}

/** The page families main.tsx of apps/revolution-home imports on demand: `data-page` of the page -> the chunk's name. */
const PAGE_CHUNKS: Record<string, string> = {
  insights: 'pages', insight: 'pages', about: 'pages',
  library: 'pages2', cases: 'pages2', stack: 'pages2', app: 'pages2',
  lens: 'pages3', note: 'pages3', privacy: 'pages3', cookies: 'pages3', '404': 'pages3',
  solution: 'solutions', solutions: 'solutions', company: 'company', contact: 'contact', newsletter: 'espresso',
};

/** The chunk an inner page of the Home bundle needs before it can mount, or null (the Home, and other bundles). */
export function pageChunkOf(root: string, rel: string, before: string): string | null {
  if (rel !== 'assets/home/home.js') return null;
  const page = before.match(/<body\b[^>]*\bdata-page="([^"]*)"/)?.[1];
  if (!page) return null;
  const name = PAGE_CHUNKS[page];
  if (!name) throw new Error(`previewAssetVersions: data-page="${page}" has no chunk in PAGE_CHUNKS (see INNER in main.tsx)`);
  const file = readdirSync(join(root, 'assets/home/chunks')).find((f) => f.startsWith(`${name}-`) && f.endsWith('.js') && f.length === name.length + 12);
  if (!file) throw new Error(`previewAssetVersions: no chunk ${name}-*.js for data-page="${page}"`);
  return `assets/home/chunks/${file}`;
}

/**
 * `<link rel="modulepreload">` for the chunks a module entry imports. The browser would find them only after it had
 * fetched and parsed the entry (a second round trip on every page); with these it fetches them beside the entry.
 * They are linked by their plain, hashed address, the one the entry's imports resolve to, so the preload is used.
 * An inner page of the Home bundle also gets the chunk of its own page family.
 * Nothing is added when the page already carries the same tags (the translated pages are versioned twice).
 */
export function modulePreloads(root: string, rel: string, before: string): string {
  const files = staticImportsOf(root, rel);
  const page = pageChunkOf(root, rel, before);
  if (page) for (const f of [page, ...staticImportsOf(root, page)]) if (f !== rel && !files.includes(f)) files.push(f);
  const tags = files.map((f) => `<link rel="modulepreload" href="${PREVIEW_PATH}${f}">`).join('');
  return tags && !before.endsWith(tags) ? tags : '';
}

/**
 * Add `?v=` to every local stylesheet and script URL of one preview page.
 * @param html the page
 * @param pageDir the page's directory inside the preview root, '' for index.html, 'apps' for apps/x.html
 * @param root the preview root on disk (dist/revolution)
 */
export function versionPreviewHtml(html: string, pageDir: string, root: string): string {
  return html.replace(LOCAL_ASSET, (whole, open: string, url: string, query: string | undefined, close: string, offset: number) => {
    // A modulepreload link names a hashed chunk by its plain address: a ?v= would make it a different file.
    if (/\brel="modulepreload"/.test(open)) return whole;
    // The React pages link their bundle by site path (/revolution/assets/home/home.js). Vite names the entry and
    // its stylesheet without a hash, so they need the same ?v= as the relative links of the static pages.
    if (url.startsWith(PREVIEW_PATH)) {
      const rel = url.slice(PREVIEW_PATH.length);
      const version = versionOfFile(root, rel); // a missing file still fails the build
      let preloads = '';
      if (/\btype="module"/.test(open)) {
        assertEntryNotImported(root, rel);
        preloads = modulePreloads(root, rel, html.slice(0, offset));
      }
      return `${preloads}${open}${withVersion(url, query, version)}${close}`;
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
