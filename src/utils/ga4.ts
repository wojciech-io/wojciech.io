/**
 * The GA4 side of every tracked action.
 *
 * PostHog gets its events through utils/analytics.ts. GA4 used to get only the page view (from gtag 'config') and
 * three events of the Home, so a click on Book a call or on the AI Espresso card never reached it. Each function
 * here is one event with one name and fixed parameters, called next to its PostHog twin from both consent
 * modules (components/layout/ConsentAnalytics.astro and apps/revolution-home/src/consent-analytics.ts), so the
 * Astro pages and the React pages send the same thing.
 *
 * gtag exists only on a measured visit (utils/consent-banner.ts, measurementMode), cookieless until an accept
 * (utils/gtag.ts). Elsewhere every function is a no-op.
 *
 * Event names and what to mark as a key event: docs/analytics.md.
 */

import { measurementAllowed } from './measurement';

type Gtag = (...args: unknown[]) => void;
type Params = Record<string, unknown>;

export function ga4Event(name: string, params: Params = {}): void {
  if (!measurementAllowed()) return;
  const gtag = (window as typeof window & { gtag?: Gtag }).gtag;
  if (typeof gtag !== 'function') return;
  gtag('event', name, params);
}

const heroOf = (p: { hero_variant?: string }): Params => (p.hero_variant ? { hero_variant: p.hero_variant } : {});

export const ga4 = {
  /** A tagged link (data-mp-cta) other than the newsletter: Book a call, Case. */
  cta: (p: { label: string; location: string; hero_variant?: string }) =>
    ga4Event('cta_clicked', { cta_label: p.label, cta_location: p.location, ...heroOf(p) }),

  /** The AI Espresso card or link. */
  newsletterCta: (p: { location: string; hero_variant?: string }) =>
    ga4Event('newsletter_cta_clicked', { cta_location: p.location, ...heroOf(p) }),

  /** A click on a link to another site. */
  outbound: (p: { destination_host?: string; label?: string }) =>
    ga4Event('outbound_clicked', {
      ...(p.destination_host ? { link_domain: p.destination_host } : {}),
      ...(p.label ? { link_label: p.label } : {}),
    }),

  /** The Book a call dialog: the form sent, or the booking confirmed by Cal.com. Choices only, no personal data. */
  book: (name: 'book_step1_submitted' | 'book_booked', props: Params) => ga4Event(name, props),

  /** The form accepted an address (the confirmation click of the double opt-in comes later). */
  newsletterSignup: (p: { location: string; hero_variant?: string }) =>
    ga4Event('newsletter_signup', { signup_location: p.location, ...heroOf(p) }),

  /** Which version of the Home hero was shown. */
  hero: (p: { hero_variant: string }) => ga4Event('hero_viewed', { hero_variant: p.hero_variant }),
};
