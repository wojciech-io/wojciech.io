import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { buildRevolutionHome } from '../../src/lib/revolutionHome';
import { homeAlternates } from '../../src/data/locales';
import { html, jsonLd, requireDist, text } from './helpers';

/**
 * The new Home lives at public/revolution/index.html (served, noindex, at /revolution/) and is turned
 * into a public page by src/lib/revolutionHome.ts + layouts/RevolutionLayout.astro. While it is being
 * polished, `/` serves the previous Home (src/pages/index.astro), so these checks run on two things:
 *
 *  - `home`: what the module makes of the preview (head + body markup). Always checked, so the new
 *    Home can be switched back onto `/` without a surprise. The preview is written to live under
 *    /revolution/, so anything it leaves relative would 404 at `/`, and anything it carries for itself
 *    (noindex, "Soon" language pills) must not reach the public page.
 *  - the built `/` page: when `/` is built from the preview (it carries the preview's stylesheet), the
 *    page-level checks below (SEO head, JSON-LD, consent) run on it; otherwise they are skipped and
 *    the previous Home's identity is checked instead. Nothing needs un-parking on the day it switches.
 */

const root = process.cwd();

// Read at import time: which suites run depends on what is on `/`, and that is decided while collecting.
requireDist();
const built = buildRevolutionHome(readFileSync(join(root, 'public/revolution/index.html'), 'utf8'), homeAlternates);
const home = `${built.headHtml}\n${built.bodyHtml}`;
const page = html('/');
const newHomeOnRoot = page.includes('/revolution/assets/g22/g22.css');

describe('new Home: what the module makes of the preview', () => {
  it('leaves no relative URL in src, href, poster, srcset or url()', () => {
    const bad = new Set<string>();
    const absolute = /^(\/|#|https?:|mailto:|tel:|data:|javascript:|blob:|%23)/;

    for (const m of home.matchAll(/\b(?:src|href|poster|data-src|data-poster)="([^"]*)"/g)) {
      const v = m[1];
      // Empty values and template placeholders inside script text.
      if (v === '' || absolute.test(v) || /^['"+\s]/.test(v) || /['"]$/.test(v)) continue;
      bad.add(v);
    }
    for (const m of home.matchAll(/\bsrcset="([^"]*)"/g)) {
      for (const part of m[1].split(',')) {
        const v = part.trim().split(/\s+/)[0];
        if (v && !absolute.test(v)) bad.add(`srcset ${v}`);
      }
    }
    for (const m of home.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g)) {
      if (!absolute.test(m[2])) bad.add(`url(${m[2]})`);
    }

    expect([...bad].slice(0, 10), 'relative URLs would 404 at /').toEqual([]);
  });

  it('serves preview files from /revolution/ and links no page as *.html relative', () => {
    expect(home).toContain('/revolution/assets/');
    expect(home).not.toMatch(/href="(?:\.\/)?(?:gtm|marketing|growth|about|work|insights|newsletter|privacy|index)\.html/);
  });

  it('has exactly one <h1> and no image-less sections of lazy hero art', () => {
    expect(home.match(/<h1\b/g)).toHaveLength(1);
    expect(home).toMatch(/<h1 class="hh"/);
    expect(home).toMatch(/<h2 class="c3h__h">/);
    expect(home).toMatch(/<img[^>]*class="hero__me"[^>]*fetchpriority="high"/);
    expect(home).not.toMatch(/<img[^>]*class="hero__me"[^>]*loading="lazy"/);
    expect(home.match(/<img loading="lazy"/g)?.length ?? 0).toBeGreaterThan(20);
  });

  it('turns the "Soon" languages into links to the existing homes', () => {
    expect(home).not.toMatch(/Soon<\/em>|· Soon"/);
    for (const code of ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar']) {
      expect(home, `language link /${code}/`).toContain(`href="/${code}/"`);
    }
  });

  it('tags the booking and newsletter links for click tracking', () => {
    expect(home).toMatch(/data-mp-cta="Book a call"/);
    expect(home).toMatch(/data-mp-cta="AI Espresso"/);
  });
});

describe('new Home: measurement wiring', () => {
  const anchors = () =>
    [...home.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
      attrs: m[1],
      text: m[2].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
    }));

  it('tags every "Book a call" link, whatever its href', () => {
    const booking = anchors().filter((a) => /\bhref="(?:#book|#)"/.test(a.attrs) && /^book a call/i.test(a.text));
    // Header, footer band (button and text link) and menu.
    expect(booking.length).toBeGreaterThanOrEqual(4);
    for (const a of booking) {
      expect(a.attrs, `untagged booking link: ${a.text}`).toMatch(
        /data-mp-cta="Book a call" data-mp-location="(?:header|cta_band|mobile_nav)"/,
      );
    }
  });

  it('tags every link to the newsletter with the AI Espresso label and a location', () => {
    const news = anchors().filter((a) => /\bhref="\/subscribe\/"/.test(a.attrs) && a.text !== '');
    expect(news.length).toBeGreaterThanOrEqual(4);
    for (const a of news) {
      expect(a.attrs, `untagged newsletter link: ${a.text}`).toMatch(
        /data-mp-cta="AI Espresso" data-mp-location="(?:mobile_nav|footer|newsletter_band|espresso_card)"/,
      );
    }
  });

  it('ships no analytics tag in the HTML: nothing loads before consent', () => {
    // dns-prefetch hints are fine; a script that loads a tag is not. The beacon of Cloudflare is
    // added at the edge and is cookieless, so it is not in the build either.
    expect(home).not.toMatch(
      /<script[^>]+src="https?:\/\/(?:www\.googletagmanager\.com|www\.google-analytics\.com|eu-assets\.i\.posthog\.com|static\.cloudflareinsights\.com)/i,
    );
    expect(home).not.toMatch(/gtag\(\s*['"]config['"]/);
    expect(home).not.toContain('data-cf-beacon');
  });

  it('keeps the /revolution/ preview out of the index and out of analytics', () => {
    const preview = text('/revolution/index.html');
    expect(preview).toMatch(/<meta name="robots" content="noindex, nofollow">/);
    expect(preview).not.toMatch(/<script[^>]+src="https?:\/\/(?:www\.googletagmanager|eu-assets\.i\.posthog)/i);
    expect(preview).not.toContain('cookie-consent');
  });
});

describe('new Home: newsletter form', () => {
  it('has one sign-up form with a real address field, a consent box and a hidden honeypot', () => {
    expect(home.match(/<form\b[^>]*data-nl/g)).toHaveLength(1);
    expect(home).toMatch(/<input type="email" name="email" required[^>]*autocomplete="email"/);
    expect(home).toMatch(/<input type="checkbox" name="consent" required>/);
    expect(home).toMatch(/<input class="nlf__hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">/);
    expect(home).toMatch(/<p class="nlf__s" role="status" aria-live="polite">/);
  });

  it('posts to the endpoint the build ships and sends the keys it validates', () => {
    expect(home).toContain("fetch('/api/subscribe'");
    expect(home).toMatch(/JSON\.stringify\(\{email:v,consent:true,website:f\.website\.value\|\|'',elapsed:Date\.now\(\)-t0\}\)/);
    expect(existsSync(join(process.cwd(), 'functions/api/subscribe.ts'))).toBe(true);
  });
});

describe('Cal.com booking frame', () => {
  it('is allowed by the CSP in public/_headers and in the generated headers', () => {
    const headers = text('/_headers');
    const csp = headers.split('\n').find((l) => l.includes('Content-Security-Policy')) ?? '';
    expect(csp).toMatch(/frame-src[^;]*https:\/\/cal\.com(?:[\s;]|$)/);
  });
});

/**
 * Page-level checks of the new Home as the public `/`: the SEO head, the JSON-LD graph and the consent
 * bar come from RevolutionLayout, SEOHead and index.astro, so they exist only on a build where `/` is
 * made from the preview. They switch on by themselves when it is.
 */
describe('which Home is on `/`', () => {
  it('is exactly one of them, so a skipped suite below is skipped for a reason', () => {
    const previous = page.includes('id="wio-announcement"') && !page.includes('/revolution/assets/');
    expect([newHomeOnRoot, previous].filter(Boolean), 'neither or both Homes recognised on /').toHaveLength(1);
  });
});

describe('previous Home on `/`', () => {
  it.skipIf(newHomeOnRoot)('is the Layout.astro Home: indexable, one canonical, one <h1>, no preview assets', () => {
    expect(page).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/i);
    expect(page.match(/<link rel="canonical"/g)).toHaveLength(1);
    expect(page).toContain('<link rel="canonical" href="https://wojciech.io/">');
    expect(page.match(/<h1\b/g)).toHaveLength(1);
    expect(page).not.toContain('/revolution/assets/');
    expect(page).toContain('id="wio-announcement"');
  });
});

describe('new Home as `/`', () => {
  it.skipIf(!newHomeOnRoot)('is indexable and carries the SEO head SEOHead owns', () => {
    expect(page).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/i);
    expect(page.match(/<link rel="canonical"/g)).toHaveLength(1);
    expect(page).toContain('<link rel="canonical" href="https://wojciech.io/">');
    expect(page.match(/<title>[^<]*<\/title>/)?.[0]).toBe(
      '<title>Wojciech Luszczynski · AI-native GTM operator · wojciech.io</title>',
    );
    expect(page.match(/<link[^>]+rel="alternate"[^>]+hreflang=/g)).toHaveLength(10);
    expect(page).toMatch(/<meta property="og:image" content="https:\/\/wojciech\.io\//);
    // Person, WebSite (SEOHead), ProfessionalService, WebPage, FAQPage, Periodical.
    expect(jsonLd(page)).toHaveLength(6);
  });

  it.skipIf(!newHomeOnRoot)('ties the JSON-LD blocks together by @id and answers FAQs from the page', () => {
    const blocks = jsonLd(page) as Array<Record<string, any>>;
    const byType = (t: string) => blocks.find((b) => b['@type'] === t);
    expect(byType('Person')?.['@id']).toBe('https://wojciech.io/#person');
    expect(byType('WebSite')?.['@id']).toBe('https://wojciech.io/#website');
    expect(byType('ProfessionalService')?.provider?.['@id']).toBe('https://wojciech.io/#person');
    expect(byType('WebPage')?.isPartOf?.['@id']).toBe('https://wojciech.io/#website');
    const faq = byType('FAQPage');
    expect(faq?.mainEntity.length).toBeGreaterThanOrEqual(5);
    expect(faq?.mainEntity.length).toBeLessThanOrEqual(7);
    expect(JSON.stringify(blocks)).not.toContain('SearchAction');
  });

  it.skipIf(!newHomeOnRoot)('wires consent and the same analytics rules', () => {
    expect(page).toContain('id="cookie-banner"');
    expect(page).not.toMatch(
      /<script[^>]+src="https?:\/\/(?:www\.googletagmanager\.com|www\.google-analytics\.com|eu-assets\.i\.posthog\.com|static\.cloudflareinsights\.com)/i,
    );
  });
});

describe('new Home: stylesheet and script addresses (module output)', () => {
  const tagUrls = (): string[] => {
    const urls: string[] = [];
    for (const m of home.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>|<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)) {
      urls.push(m[1] ?? m[2]);
    }
    return urls.filter((u) => u.startsWith('/revolution/'));
  };

  it('links the preview stylesheets and scripts (the check below is not vacuous)', () => {
    const urls = tagUrls();
    expect(urls.filter((u) => /\.css(\?|$)/.test(u)).length).toBeGreaterThanOrEqual(7);
    expect(urls.filter((u) => /\.js(\?|$)/.test(u)).length).toBeGreaterThanOrEqual(10);
  });

  it('gives every one a ?v= that is the first 10 hex chars of the sha256 of the file', () => {
    const wrong: string[] = [];
    for (const url of tagUrls()) {
      const m = /^(\/revolution\/[^?#]+\.(?:css|js))\?v=([0-9a-f]{10})$/.exec(url);
      if (!m) {
        wrong.push(`${url} has no ?v=<10 hex>`);
        continue;
      }
      const file = join(process.cwd(), 'public', m[1]);
      if (!existsSync(file)) {
        wrong.push(`${url} points at a missing file`);
        continue;
      }
      const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
      if (hash !== m[2]) wrong.push(`${url} should be ?v=${hash}`);
    }
    expect(wrong, wrong.join('\n')).toEqual([]);
  });

  it('keeps the data-g22 flag on the g22 stylesheet', () => {
    expect(home).toMatch(/<link rel="stylesheet" href="\/revolution\/assets\/g22\/g22\.css\?v=[0-9a-f]{10}" data-g22>/);
  });

  it('versions nothing but stylesheets and scripts: no ?v= on fonts, images or video', () => {
    const bad = [...home.matchAll(/(?:src|href|poster)="(\/revolution\/[^"?]+\.(?!css|js)[a-z0-9]+)\?v=/g)].map((m) => m[1]);
    expect(bad).toEqual([]);
  });
});
