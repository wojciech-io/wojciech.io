/**
 * Click tracking tags for the React pages. The Astro pages tag their CTAs with data-mp-cta and
 * data-mp-location; consent-analytics.ts (and ConsentAnalytics.astro on the Astro pages) read them by event delegation and sends the click to
 * PostHog and GA4 after consent. The React pages use the same attributes and the same labels, so
 * dashboards keep one vocabulary across both Homes. Do not rename the attributes or the labels.
 *
 * Labels in use: "Book a call" (a Cal.com link), "AI Espresso" (the newsletter page).
 * Locations: header, mobile_nav, hero, cta_band, footer, or the page the link sits on.
 */
const CAL_HOST = 'cal.com';

/**
 * A click that is not on a link, e.g. the prompt submit. The delegation only sees <a>, so such a click
 * is announced as an event; consent-analytics.ts counts it after consent, like a tagged link. Send no
 * free text the visitor typed: label and location only.
 */
export function trackCta(label: string, location: string): void {
  window.dispatchEvent(new CustomEvent('wio:cta-clicked', { detail: { label, location } }));
}

/** The data-mp-* props for a link, derived from where it goes; none for every other link. */
export function mp(href: string, location: string): { 'data-mp-cta'?: string; 'data-mp-location'?: string } {
  let label: string | null = null;
  if (/(^|\/)newsletter\.html([?#]|$)/.test(href)) label = 'AI Espresso';
  else {
    try {
      const h = new URL(href).hostname;
      if (h === CAL_HOST || h.endsWith(`.${CAL_HOST}`)) label = 'Book a call';
    } catch { /* a relative link is not a booking link */ }
  }
  return label ? { 'data-mp-cta': label, 'data-mp-location': location } : {};
}
