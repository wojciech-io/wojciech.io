import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The /revolution/ preview is two kinds of page while it moves to React:
 *
 *  - React pages: a short shell (index.html, about.html, ...) that loads the bundle built from
 *    apps/revolution-home. Their markup comes from the bundle (and from the prerender, once it lands).
 *  - Static pages: the hand-written documents of the earlier rounds (gtm.html, work/*.html, ...),
 *    which share one chrome copied by scripts/sync-preview-chrome.mjs.
 *  - One standalone page (maintenance.html, `data-standalone` on <html>): shown while the site is down, so it has no
 *    shared chrome and no bundle.
 *
 * Tests that read preview markup pick the kind they mean from here, so a page that moves to React
 * leaves the static checks and joins the React ones without editing a list.
 */

export const PREVIEW_ROOT = join(process.cwd(), 'public', 'revolution');

/** The entry every React page loads. */
export const HOME_BUNDLE = '/revolution/assets/home/home.js';
export const HOME_STYLES = '/revolution/assets/home/home.css';

export const isReactPage = (html: string): boolean => html.includes(`src="${HOME_BUNDLE}`);

/** A page that only forwards to its replacement (meta refresh): no chrome, no content of its own. */
export const isRedirectPage = (html: string): boolean => /<meta http-equiv="refresh"/i.test(html);

/** A page with neither the bundle nor the shared chrome, on purpose. */
export const isStandalonePage = (html: string): boolean => /<html[^>]* data-standalone/.test(html);

export interface PreviewPage {
  /** Path inside the preview root: `index.html`, `work/website-migration.html`. */
  page: string;
  html: string;
  react: boolean;
}

/** Top-level pages and the detail pages in work/, apps/ and insights/. The demos are separate apps. */
export function previewPages(root = PREVIEW_ROOT): PreviewPage[] {
  const top = readdirSync(root).filter((f) => f.endsWith('.html'));
  const detail = ['work', 'apps', 'insights'].flatMap((d) =>
    readdirSync(join(root, d))
      .filter((f) => f.endsWith('.html'))
      .map((f) => `${d}/${f}`),
  );
  return [...top, ...detail].sort().flatMap((page) => {
    const html = readFileSync(join(root, page), 'utf8');
    return isRedirectPage(html) ? [] : [{ page, html, react: isReactPage(html) }];
  });
}

export const reactPages = (root = PREVIEW_ROOT) => previewPages(root).filter((p) => p.react);
export const staticPages = (root = PREVIEW_ROOT) => previewPages(root).filter((p) => !p.react && !isStandalonePage(p.html));
export const standalonePages = (root = PREVIEW_ROOT) => previewPages(root).filter((p) => isStandalonePage(p.html));
