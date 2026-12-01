import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect, beforeAll } from 'vitest';
import { html, jsonLd, requireDist, text } from './helpers';

/**
 * `/` is built from the static preview at public/revolution/index.html (see
 * src/lib/revolutionHome.ts). The preview is written to live under
 * /revolution/, so anything it leaves relative would 404 at `/`, and anything
 * it carries for itself (noindex, "Soon" language pills) must not reach the
 * public page. This reads the built home and fails on either.
 */

let home = '';

beforeAll(() => {
  requireDist();
  home = html('/');
});

describe('home page built from the preview', () => {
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

  it('is indexable and carries the SEO head SEOHead owns', () => {
    expect(home).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/i);
    expect(home.match(/<link rel="canonical"/g)).toHaveLength(1);
    expect(home).toContain('<link rel="canonical" href="https://wojciech.io/">');
    expect(home.match(/<title>[^<]*<\/title>/)?.[0]).toBe(
      '<title>Wojciech Luszczynski · AI-native GTM operator · wojciech.io</title>',
    );
    expect(home.match(/<link[^>]+rel="alternate"[^>]+hreflang=/g)).toHaveLength(10);
    expect(home).toMatch(/<meta property="og:image" content="https:\/\/wojciech\.io\//);
    // Person, WebSite (SEOHead), ProfessionalService, WebPage, FAQPage, Periodical.
    expect(jsonLd(home)).toHaveLength(6);
  });

  it('has exactly one <h1> and no image-less sections of lazy hero art', () => {
    expect(home.match(/<h1\b/g)).toHaveLength(1);
    expect(home).toMatch(/<h1 class="hh"/);
    expect(home).toMatch(/<h2 class="c3h__h">/);
    expect(home).toMatch(/<img[^>]*class="hero__me"[^>]*fetchpriority="high"/);
    expect(home).not.toMatch(/<img[^>]*class="hero__me"[^>]*loading="lazy"/);
    expect(home.match(/<img loading="lazy"/g)?.length ?? 0).toBeGreaterThan(20);
  });

  it('ties the JSON-LD blocks together by @id and answers FAQs from the page', () => {
    const blocks = jsonLd(home) as Array<Record<string, any>>;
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

  it('turns the "Soon" languages into links to the existing homes', () => {
    expect(home).not.toMatch(/Soon<\/em>|· Soon"/);
    for (const code of ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar']) {
      expect(home, `language link /${code}/`).toContain(`href="/${code}/"`);
    }
  });

  it('wires consent and click tracking', () => {
    expect(home).toContain('id="cookie-banner"');
    expect(home).toMatch(/data-mp-cta="Book a call"/);
    expect(home).toMatch(/data-mp-cta="AI Espresso"/);
  });
});

describe('home measurement wiring', () => {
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

describe('home newsletter form', () => {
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
