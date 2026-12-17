/**
 * Outbound-link telemetry of the React pages: a click on a link that leaves wojciech.io gets UTM
 * parameters and fires `wio:outbound-clicked`, which consent-analytics.ts turns into an
 * `outbound_clicked` event after consent.
 *
 * A copy of packages/ui/components/OutboundTelemetry.astro, kept apart on purpose: `/` still serves the
 * Astro Home and its component is left untouched until the switch. It shares the component's
 * `__wioOutboundTelemetryReady` flag, so a page that loads both wires it once. It has to be registered
 * before consent-analytics.ts: both listen in the capture phase, and the CTA click is counted with the
 * href this one has already given its UTM parameters, as on the Astro pages.
 *
 * A plain click on a Book a call link opens the dialog instead of leaving (book-link.ts), so it is not
 * outbound: no UTM parameters, no event. A modifier click or a page without the dialog still is.
 */
import { bookClick } from './book-link';

const INTERNAL_ROOT = 'wojciech.io';
const MAX_LABEL_LENGTH = 72;

const isInternalHost = (hostname: string): boolean => {
  const host = hostname.toLowerCase();
  return host === INTERNAL_ROOT || host.endsWith(`.${INTERNAL_ROOT}`);
};

const cleanLabel = (value: string | null | undefined): string | undefined => {
  const label = (value || '').replace(/\s+/g, ' ').trim();
  return label ? label.slice(0, MAX_LABEL_LENGTH) : undefined;
};

const ensureUtmParams = (url: URL, label: string | undefined): void => {
  const source = window.location.hostname || INTERNAL_ROOT;
  if (!url.searchParams.has('utm_source')) url.searchParams.set('utm_source', source);
  if (!url.searchParams.has('utm_medium')) url.searchParams.set('utm_medium', 'referral');
  if (!url.searchParams.has('utm_campaign')) url.searchParams.set('utm_campaign', 'outbound');
  if (label && !url.searchParams.has('utm_content')) url.searchParams.set('utm_content', label);
};

/** The utm_content of a link: its `data-utm-content` when it has one (a fixed slug, the same in every language,
    such as the company logos of logo-link.tsx), otherwise its label. */
export const utmContent = (anchor: Pick<Element, 'getAttribute'>, label: string | undefined): string | undefined =>
  cleanLabel(anchor.getAttribute('data-utm-content')) || label;

export function initOutboundTelemetry(): void {
  const w = window as typeof window & { __wioOutboundTelemetryReady?: boolean };
  if (w.__wioOutboundTelemetryReady) return;
  w.__wioOutboundTelemetryReady = true;

  document.addEventListener('click', (event) => {
    const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    // A plain click on Book a call opens the dialog on this page: not outbound (book-link.ts).
    if (bookClick(event as MouseEvent)) return;

    let url: URL;
    try {
      url = new URL(anchor.getAttribute('href')!, window.location.href);
    } catch {
      return;
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    if (url.origin === window.location.origin) return;
    if (isInternalHost(url.hostname)) return;

    const originalHref = url.toString();
    const label = cleanLabel(anchor.getAttribute('aria-label') || anchor.textContent || anchor.href);

    ensureUtmParams(url, utmContent(anchor, label));
    const href = url.toString();
    if (anchor.href !== href) anchor.href = href;

    window.dispatchEvent(new CustomEvent('wio:outbound-clicked', {
      detail: {
        href,
        original_href: originalHref,
        label,
        destination_host: url.hostname,
        source_host: window.location.hostname,
        path: window.location.pathname,
      },
    }));
  }, { capture: true });
}
