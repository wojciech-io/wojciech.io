import { join } from 'node:path';
import { assertEntryNotImported, modulePreloads, versionOfFile, withVersion } from './previewAssetVersions';

/**
 * Asset versioning for HTML that links the /revolution/ preview by site path (the translated preview
 * pages of src/lib/revolutionLocalePages.ts).
 *
 * This module used to turn the static preview Home (public/revolution/index.html) into the public `/`
 * (buildRevolutionHome, for layouts/RevolutionLayout.astro): it dropped the preview's SEO head, made its
 * links absolute, linked the "Soon" languages, demoted the second <h1> and tagged the booking and
 * newsletter CTAs with data-mp-*. Every step read the static markup (#c3h, #book, #bk, #mn, the language
 * pills, the page-curtain pattern). The Home is a React page now (apps/revolution-home) and its shell
 * has none of that markup, so the transform was removed rather than left to fail. `/` is still the
 * Astro Home (src/pages/index.astro) and keeps its CTA tracking from the Astro components. When the
 * React Home moves to `/`, it needs its own mounting step. Its CTAs already carry the data-mp-* attributes
 * (apps/revolution-home/src/track.ts) and the bundle brings the consent bar and the consent-gated
 * analytics (consent.ts, consent-analytics.ts), so no markup transform is needed for measurement.
 */

/**
 * Every stylesheet and script of the preview is served from a stable address and
 * Cloudflare Pages gives static files `max-age=14400, must-revalidate`. After a
 * deploy a repeat visitor got the new HTML with the old CSS for up to four hours
 * (the new countdown bar's screen-reader text drawn over the logo). So each
 * `<link rel="stylesheet">` and `<script src>` that points into /revolution/
 * carries `?v=<first 10 hex chars of the file's sha256>`: a changed file is a
 * different URL and can never be paired with HTML that expects another version.
 * Fonts and images are not touched. A missing file fails the build.
 */
/** Where the preview's own files are served from. */
const BASE = '/revolution';

const VERSIONED_ASSET = /(<(?:link|script)\b[^>]*?\b(?:href|src)=")(\/revolution\/(?:assets|vendor)\/[^"?#]+\.(?:css|js))(\?[^"#]*)?(")/g;

const hashes = new Map<string, string>();

function versionOf(urlPath: string): string {
  const hit = hashes.get(urlPath);
  if (hit) return hit;
  // A missing file throws, which fails the build.
  const hash = versionOfFile(join(process.cwd(), 'public', BASE), urlPath.slice(BASE.length + 1));
  hashes.set(urlPath, hash);
  return hash;
}

/** `/revolution/assets/x.css` -> `/revolution/assets/x.css?v=<hash>` in <link> and <script> tags. */
export function versionAssets(html: string): string {
  return html.replace(VERSIONED_ASSET, (whole, open: string, url: string, query: string | undefined, close: string, offset: number) => {
    if (/\brel="modulepreload"/.test(open)) return whole; // a hashed chunk is linked by its plain address
    const version = versionOf(url); // a missing file still fails the build
    // A module entry too: see assertEntryNotImported in previewAssetVersions.ts. The chunks it imports are preloaded.
    let preloads = '';
    if (/\btype="module"/.test(open)) {
      const root = join(process.cwd(), 'public', BASE);
      assertEntryNotImported(root, url.slice(BASE.length + 1));
      preloads = modulePreloads(root, url.slice(BASE.length + 1), html.slice(0, offset));
    }
    return `${preloads}${open}${withVersion(url, query, version)}${close}`;
  });
}
