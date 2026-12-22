import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { staticImportsOf, versionOfFile } from '../../src/lib/previewAssetVersions';
import { HOME_BUNDLE, HOME_STYLES, reactPages } from '../../src/__tests__/revolution-pages';
import { DIST, html, jsonLd, requireDist, text } from './helpers';

/**
 * The new Home is `/` since 16.12.2026: src/lib/mountRoot.ts takes the React pages built at /revolution/ and writes
 * them to their root addresses with a head of their own. The files at /revolution/ stay in the build as the source
 * and answer with a 301 (tests/built/new-site-at-root.test.ts).
 *
 * The suites that used to read the static preview through src/lib/revolutionHome.ts (relative URLs, one
 * <h1>, "Soon" languages, CTA tags, newsletter form, versioned g22 assets of the module output) are
 * retired with the static Home: that markup no longer exists and the transform was removed. The checks of
 * the new Home as `/` stay and switch on by themselves the day `/` loads the React bundle; the CTA tags it
 * will need then are checked in a browser by tests/e2e/home-forms-analytics.spec.ts.
 */

requireDist();
const page = html('/');
const newHomeOnRoot = page.includes(HOME_BUNDLE);
const shells = reactPages().map((p) => p.page);
const builtShell = (p: string) => readFileSync(join(DIST, 'revolution', p), 'utf8');

describe('which Home is on `/`', () => {
  it('is exactly one of them, so a skipped suite below is skipped for a reason', () => {
    const previous = page.includes('id="wio-announcement"') && !page.includes('/revolution/assets/');
    expect([newHomeOnRoot, previous].filter(Boolean), 'neither or both Homes recognised on /').toHaveLength(1);
  });
});

describe('Astro Home on `/`', () => {
  it.skipIf(newHomeOnRoot)('is the Layout.astro Home: indexable, one canonical, one <h1>, no preview assets', () => {
    expect(page).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/i);
    expect(page.match(/<link rel="canonical"/g)).toHaveLength(1);
    expect(page).toContain('<link rel="canonical" href="https://wojciech.io/">');
    expect(page.match(/<h1\b/g)).toHaveLength(1);
    expect(page).not.toContain('/revolution/assets/');
    expect(page).toContain('id="wio-announcement"');
  });

  it.skipIf(newHomeOnRoot)('tags its booking and newsletter CTAs for the click tracker, with a location each', () => {
    const tags = [...page.matchAll(/data-mp-cta="([^"]+)" data-mp-location="([^"]+)"/g)].map((m) => `${m[1]} @ ${m[2]}`);
    for (const tag of ['Book a call @ header', 'Book a call @ cta_band', 'Book a call @ mobile_nav', 'newsletter @ mobile_nav']) {
      expect(tags, tag).toContain(tag);
    }
  });

  it.skipIf(newHomeOnRoot)('has the consent bar and loads no analytics tag before consent', () => {
    expect(page).toContain('id="cookie-banner"');
    expect(page).not.toMatch(
      /<script[^>]+src="https?:\/\/(?:www\.googletagmanager\.com|www\.google-analytics\.com|eu-assets\.i\.posthog\.com|static\.cloudflareinsights\.com)/i,
    );
    expect(page).not.toMatch(/gtag\(\s*['"]config['"]/);
    expect(page).not.toContain('data-cf-beacon');
  });
});

describe('new Home as `/`', () => {
  it.skipIf(!newHomeOnRoot)('is indexable and carries the SEO head SEOHead owns', () => {
    expect(page).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/i);
    expect(page.match(/<link rel="canonical"/g)).toHaveLength(1);
    expect(page).toContain('<link rel="canonical" href="https://wojciech.io/">');
    expect(page.match(/<link[^>]+rel="alternate"[^>]+hreflang=/g)).toHaveLength(10);
    expect(page).toMatch(/<meta property="og:image" content="https:\/\/wojciech\.io\//);
    const blocks = jsonLd(page) as Array<Record<string, any>>;
    expect(blocks.find((b) => b['@type'] === 'Person')?.['@id']).toBe('https://wojciech.io/#person');
    expect(blocks.find((b) => b['@type'] === 'WebSite')?.['@id']).toBe('https://wojciech.io/#website');
  });

  it.skipIf(!newHomeOnRoot)('loads the bundle that asks for consent, and no analytics before it', () => {
    // The banner and the gate are part of the React bundle (apps/revolution-home/src/consent.ts).
    // The entry and the chunks it imports before it runs.
    const root = join(DIST, 'revolution');
    const bundle = [HOME_BUNDLE, ...staticImportsOf(root, HOME_BUNDLE.slice('/revolution/'.length)).map((f) => `/revolution/${f}`)].map((f) => text(f)).join('\n');
    expect(bundle).toContain('cookie-banner');
    expect(bundle).toContain('cookie-consent');
    expect(page).not.toMatch(
      /<script[^>]+src="https?:\/\/(?:www\.googletagmanager\.com|www\.google-analytics\.com|eu-assets\.i\.posthog\.com|static\.cloudflareinsights\.com)/i,
    );
  });
});

describe('React preview pages (/revolution/)', () => {
  it('include the new Home', () => {
    expect(shells).toContain('index.html');
  });

  it.each(shells)('%s stays out of the index and out of analytics', (p) => {
    const doc = builtShell(p);
    expect(doc).toMatch(/<meta name="robots" content="noindex, nofollow">/);
    // A canonical may only name the page itself (the problem pages under solutions/ carry one for when the
    // preview goes live); it must never point a preview page at another URL.
    const canonical = doc.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    if (canonical !== undefined) expect(canonical).toBe(`https://wojciech.io/revolution/${p}`);
    expect(doc).not.toMatch(/<script[^>]+src="https?:\/\/(?:www\.googletagmanager|www\.google-analytics|eu-assets\.i\.posthog|static\.cloudflareinsights)/i);
    expect(doc).not.toMatch(/gtag\(|posthog\.init/);
    /* the site's own consent banner must not be in the page; the hero test script only reads its stored choice */
    expect(doc).not.toMatch(/(?:id|class)="[^"]*cookie-consent/);
  });

  it.each(shells)('%s is a complete document for the bundle: language, title, description, mount point', (p) => {
    const doc = builtShell(p);
    expect(doc).toMatch(/<html lang="en" dir="ltr">/);
    expect(doc.match(/<title>([^<]+)<\/title>/)?.[1].trim()).toBeTruthy();
    expect(doc).toMatch(/<meta name="description" content="[^"]{20,}">/);
    expect(doc).toContain('<div id="root">');
  });

  it.each(shells)('%s loads the stylesheet and the module entry by their bytes (?v=)', (p) => {
    const doc = builtShell(p);
    const root = join(DIST, 'revolution');
    expect(doc).toContain(`<script data-src="${HOME_BUNDLE}?v=`);
    for (const url of [HOME_STYLES, HOME_BUNDLE]) {
      const at = doc.match(new RegExp(`"${url.replace(/[./]/g, '\\$&')}\\?v=([0-9a-f]{10})"`));
      expect(at, `${url} has no ?v=<10 hex>`).not.toBeNull();
      expect(at![1], url).toBe(versionOfFile(root, url.slice('/revolution/'.length)));
    }
  });
});

describe('Cal.com booking frame', () => {
  it('is allowed by the CSP in public/_headers and in the generated headers', () => {
    const headers = text('/_headers');
    const csp = headers.split('\n').find((l) => l.includes('Content-Security-Policy')) ?? '';
    expect(csp).toMatch(/frame-src[^;]*https:\/\/cal\.com(?:[\s;]|$)/);
  });
});
