// Which environment a page view belongs to, and whether it may report to Sentry at all.
//
// `import.meta.env.MODE` cannot say. `astro build` is always "production", and the same build is what
// `astro preview` serves on 127.0.0.1 for the Playwright suite, what a Cloudflare Pages preview serves, and what
// the live site serves. On 2026-12-20 twenty of the 25 events in the project came from localhost or 127.0.0.1
// and were filed under environment=production. The address of the page is the only thing that tells these
// apart, so it is read here, in the browser, from `location.hostname`.
//
// No dependency: sentry.client.config.js imports this before it decides to download the SDK, so a local run or
// a test never pays for the 53 KB it would not use.

/** The live site. Anything else that is not a preview is not a visitor of the site. */
const PRODUCTION_HOSTS = ['wojciech.io', 'www.wojciech.io'];

/** Cloudflare Pages previews: `wojciech-io.pages.dev` and `<hash>.wojciech-io.pages.dev`. */
const PREVIEW_SUFFIX = '.pages.dev';

const isPrivateIPv4 = (host) => {
  const m = /^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(host);
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return a === 10 || a === 127 || a === 0 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254);
};

/** localhost, loopback in both families, `*.localhost`, `*.local`, and the private ranges a phone on the same Wi-Fi uses. */
export function isLocalHost(hostname) {
  const host = String(hostname ?? '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  return host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host === '::1' || host === '::' || isPrivateIPv4(host);
}

/**
 * @param {{ hostname?: string | null, webdriver?: boolean | null }} page
 * @returns {{ report: boolean, environment: 'production' | 'preview' | 'development' | 'automation' | 'other' }}
 *   `report` is false for everything that is not a real visitor, so nothing is sent and the SDK is not downloaded.
 */
export function sentryContext({ hostname, webdriver } = {}) {
  const host = String(hostname ?? '').trim().toLowerCase();
  if (isLocalHost(host)) return { report: false, environment: 'development' };
  // A browser driven by Playwright, Lighthouse or another tool says so in navigator.webdriver. The suites assert
  // on uncaught exceptions themselves (tests/e2e/smoke-surfaces.spec.ts), so their pages need no report.
  if (webdriver === true) return { report: false, environment: 'automation' };
  if (PRODUCTION_HOSTS.includes(host)) return { report: true, environment: 'production' };
  if (host.endsWith(PREVIEW_SUFFIX)) return { report: true, environment: 'preview' };
  // A cache, a translation proxy or a mirror: the script runs there but the visitor is not on the site.
  return { report: false, environment: 'other' };
}
