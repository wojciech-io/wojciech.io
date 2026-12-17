/**
 * Click tracking tags for the React pages. The Astro pages tag their CTAs with data-mp-cta and
 * data-mp-location; consent-analytics.ts (and ConsentAnalytics.astro on the Astro pages) read them by event delegation and sends the click to
 * PostHog and GA4 after consent. The React pages use the same attributes and the same labels, so
 * dashboards keep one vocabulary across both Homes. Do not rename the attributes or the labels.
 *
 * Labels in use: "Book a call" (a Cal.com link), "newsletter" (the AI Espresso page or the Substack), "Case" (a
 * page under work/, or a card on the Cases page). "newsletter" is the label the Astro pages use: both delegations
 * send it as newsletter_cta_clicked, every other label as cta_clicked.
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
  // the preview's file names (work/x.html, newsletter.html) and the root addresses they have now (/work/x/, /newsletter/)
  if (/(^|\/)work\/[\w-]+(\.html|\/)([?#]|$)/.test(href)) label = 'Case';
  else if (/(^|\/)newsletter(\.html|\/)([?#]|$)/.test(href)) label = 'newsletter';
  else {
    try {
      const h = new URL(href).hostname;
      if (h === CAL_HOST || h.endsWith(`.${CAL_HOST}`)) label = 'Book a call';
    } catch { /* a relative link is not a booking link */ }
  }
  return label ? { 'data-mp-cta': label, 'data-mp-location': location } : {};
}

/** The same props for a link mp() cannot tell from its address, e.g. the cards that all go to about.html#roles. */
export const tag = (label: string, location: string) => ({ 'data-mp-cta': label, 'data-mp-location': location });
