/**
 * Analytics facade: wojciech.io
 *
 * Product analytics live here: PostHog (EU region, eu.i.posthog.com). This module
 * is the only place that sends them. The site is anonymous: no .identify() here.
 * Autocapture + pageviews come from the PostHog init; the named events below are
 * explicit captures so dashboards keep a stable, structured event vocabulary.
 *
 * Not the only tag on the page, despite the name. The consent modules also boot
 * GA4 (gtag js + config for the page view, the named events through utils/ga4.ts,
 * no send_to, no Ads conversion linking) behind the same consent check, and
 * Sentry ships error reporting via the Astro integration.
 *
 * GA4 and PostHog are consent-gated through one chokepoint shared by
 * CookieBanner, Layout, and the article page. Before consent the page ships no
 * gtag and no PostHog. Keep it that way.
 *
 * Cloudflare Web Analytics is the exception, by design: cookieless, storing
 * nothing on the device, so it sits outside the gate and is the only tag that
 * counts visitors who decline. It is not wired in this repo at all. Cloudflare
 * injects the beacon at the edge, so adding a build-time snippet back here
 * would double-count every visit.
 *
 * Snake_case property names are kept for continuity with existing reports.
 */

import * as posthog from './posthog';

/**
 * Call once the user has given consent. Safe to call multiple times. Callers ask analyticsAllowed()
 * (utils/consent-banner.ts) first: consent and a visit that counts (utils/measurement.ts). This module imports
 * nothing shared on purpose, so the React bundle keeps it in a chunk of its own, apart from the entry
 * (src/lib/previewAssetVersions.ts fails the build otherwise).
 */
export function initAfterConsent() {
  posthog.initAfterConsent();
}

/** Call when the user declines or revokes consent. */
export function optOut() {
  posthog.optOut();
}

// ─── Core events ───────────────────────────────────────────────────────────

export function trackPageViewed(props: {
  path: string;
  title: string;
  referrer?: string;
}) {
  posthog.capture('page_viewed', {
    path: props.path,
    title: props.title,
    referrer: props.referrer || document.referrer || undefined,
  });
}

export function trackArticleViewed(props: {
  slug: string;
  title: string;
  category?: string;
  tags?: string[];
  read_time_min?: number;
}) {
  posthog.capture('article_viewed', props);
}

/**
 * Fires at 25 / 50 / 75 / 100 % scroll depth on article pages.
 * Call once per depth milestone: caller is responsible for deduplication.
 */
export function trackArticleScrollDepth(props: {
  slug: string;
  depth_pct: 25 | 50 | 75 | 100;
}) {
  posthog.capture('article_scroll_depth', props);
}

export function trackCtaClicked(props: {
  label: string;
  href: string;
  location: string; // e.g. 'hero', 'footer', 'cta_band', 'article_end'
  hero_variant?: string;
}) {
  posthog.capture('cta_clicked', props);
}

/** The version of the Home hero a visitor was shown: the exposure of the A/B/C test (apps/revolution-home/src/hero-test.ts). */
export function trackHeroViewed(props: { hero_variant: string }) {
  posthog.capture('hero_viewed', props);
}

/**
 * Book a call, the two-step form on the React Home (apps/revolution-home/src/book.tsx). Choices only:
 * never the name, email or company the visitor typed.
 */
export type BookProps = {
  problem: string | null;
  role: string | null;
  path: string | null;
  team_size: string | null;
  hero_variant?: string;
};

export function trackBookStep1Submitted(props: BookProps) {
  posthog.capture('book_step1_submitted', props);
}

export function trackBookBooked(props: BookProps) {
  posthog.capture('book_booked', props);
}

export function trackNewsletterCtaClicked(props: { location: string; hero_variant?: string }) {
  posthog.capture('newsletter_cta_clicked', props);
}

/**
 * The AI Espresso form was accepted by /api/subscribe. The double opt-in confirmation comes later and is not seen
 * here. `location` is the form's id on the page (nl-foot, nl-top, nl-end, esp-rail) or "resource" for a download gate.
 */
export function trackNewsletterSignup(props: { location: string; hero_variant?: string }) {
  posthog.capture('newsletter_signup', props);
}

export function trackOutboundClicked(props: {
  href: string;
  original_href?: string;
  label?: string;
  destination_host?: string;
  source_host?: string;
  path?: string;
}) {
  posthog.capture('outbound_clicked', props);
}

/** AI Wrapped (/wrapped/): a picture was made from pasted answers. Only how many answers went in: never a word of them. */
export function trackWrappedMade(props: { answers: number }) {
  posthog.capture('wrapped_made', props);
}

/** AI Wrapped gallery: a picture was sent for review. No properties: not its topics, not its code, not its id. */
export function trackWrappedGallerySent() {
  posthog.capture('wrapped_gallery_sent');
}
