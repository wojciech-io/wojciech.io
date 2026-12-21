/**
 * Consent-gated analytics of the React pages: GA4 and PostHog load only after the visitor accepts, plus
 * the delegated click tracking for [data-mp-cta] links and outbound links.
 *
 * This is a copy of the logic in src/components/layout/ConsentAnalytics.astro, kept apart on purpose:
 * `/` still serves the Astro Home and its component is left untouched until the switch. Same key
 * (`cookie-consent`), same GA4 id, same events through src/utils/analytics, so a visitor's choice carries
 * over between the two Homes. When `/` switches, the Astro component can call this module instead (it is
 * idempotent via window.__wioConsentAnalytics) and the copy goes away. Until then a page must load only
 * one of them. The data-mp-* attributes are live: do not remove them.
 */

import { analyticsAllowed } from '../../../src/utils/consent-banner';
import { ga4 } from '../../../src/utils/ga4';
import { silenceGoogleAnalytics } from '../../../src/utils/measurement';
import { countedHero, keepHero } from './hero-test';

const GA_ID = 'G-4ED804XJLP';
/** Consent, and a visit that counts: production host, not an internal browser, not automation (utils/measurement.ts). */
const hasAnalyticsConsent = analyticsAllowed;

type Analytics = typeof import('../../../src/utils/analytics');

/** Adds the version of the Home hero the visitor saw (hero-test.ts); nothing when no test runs or the visit does not count. */
const withHero = <T extends object>(props: T): T & { hero_variant?: string } => {
  const h = countedHero();
  return h ? { ...props, hero_variant: h } : props;
};

export function initConsentAnalytics(): void {
  const w = window as typeof window & {
    __wioConsentAnalytics?: boolean;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  if (w.__wioConsentAnalytics) return;
  w.__wioConsentAnalytics = true;
  silenceGoogleAnalytics();

  let analyticsModule: Promise<Analytics> | null = null;
  let googleAnalyticsLoaded = false;

  const initGoogleAnalytics = () => {
    if (googleAnalyticsLoaded) return;
    googleAnalyticsLoaded = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);

    w.dataLayer = w.dataLayer || [];
    // gtag.js reads each dataLayer entry as an `arguments` object, not an
    // array. An arrow function spreading into push() looks equivalent but
    // leaves GA4 uninitialised: the tag loads, no _ga cookie is written and
    // no hit is ever sent. Google's snippet uses `function` + `arguments`
    // for exactly this reason, so keep it verbatim.
    function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    }
    w.gtag = gtag as unknown as (...args: unknown[]) => void;
    gtag('js', new Date());
    gtag('config', GA_ID);
  };

  const loadAnalytics = async () => {
    if (!hasAnalyticsConsent()) return null;
    initGoogleAnalytics();
    analyticsModule ??= import('../../../src/utils/analytics');
    const analytics = await analyticsModule;
    analytics.initAfterConsent();
    return analytics;
  };

  const trackCurrentPage = () => {
    loadAnalytics().then((analytics) => {
      analytics?.trackPageViewed({
        path: window.location.pathname,
        title: document.title,
      });
      if (analytics) trackHero(analytics);
    });
  };

  // The exposure of the hero test, once per page view and only on the Home. Consent is the gate here as well: the
  // version is stored only now, so a visitor who never accepts leaves nothing behind.
  let heroSent = false;
  const trackHero = (analytics: Analytics) => {
    const hero_variant = countedHero();
    if (!hero_variant) return;
    // GA4: every later event of the visit can be split by the version, the automatic ones too.
    w.gtag?.('set', 'user_properties', { hero_variant });
    if (heroSent || !document.documentElement.dataset.hero) return;
    heroSent = true;
    keepHero();
    analytics.trackHeroViewed({ hero_variant });
    ga4.hero({ hero_variant });
  };

  setTimeout(trackCurrentPage, 300);
  window.addEventListener('analytics-consent-accepted', trackCurrentPage, { once: true });

  window.addEventListener('wio:outbound-clicked', (event) => {
    const detail = (event as CustomEvent<{
      href?: string;
      original_href?: string;
      label?: string;
      destination_host?: string;
      source_host?: string;
      path?: string;
    }>).detail;
    if (!detail.href) return;
    loadAnalytics().then((analytics) => {
      if (!analytics) return;
      analytics.trackOutboundClicked({
        href: detail.href,
        original_href: detail.original_href,
        label: detail.label,
        destination_host: detail.destination_host,
        source_host: detail.source_host,
        path: detail.path,
      });
      ga4.outbound({ destination_host: detail.destination_host, label: detail.label });
    });
  });

  // A newsletter form (SignUp in pages3.tsx) announces an accepted address with wio:newsletter-signup. Only where
  // the form sat goes along, never the address.
  window.addEventListener('wio:newsletter-signup', (event) => {
    const location = String((event as CustomEvent<{ location?: string }>).detail?.location ?? 'unknown');
    loadAnalytics().then((analytics) => {
      if (!analytics) return;
      const props = withHero({ location });
      analytics.trackNewsletterSignup(props);
      ga4.newsletterSignup(props);
    });
  });

  // A CTA that is not a link (the prompt submit) announces itself with wio:cta-clicked (track.ts).
  window.addEventListener('wio:cta-clicked', (event) => {
    const detail = (event as CustomEvent<{ label?: string; location?: string }>).detail;
    if (!detail?.label) return;
    loadAnalytics().then((analytics) => {
      if (!analytics) return;
      const props = withHero({ label: detail.label!, href: '', location: detail.location ?? 'unknown' });
      analytics.trackCtaClicked(props);
      ga4.cta(props);
    });
  });

  // The Book a call form (book.tsx) announces its two steps with wio:book. After consent they go to PostHog
  // and, as GA4 events of the same name, to GA4. The detail holds no personal data; only the known fields
  // are passed on, so nothing the form adds later leaks out by accident.
  window.addEventListener('wio:book', (event) => {
    const d = (event as CustomEvent<{ event?: string; problem?: string | null; role?: string | null; path?: string | null; teamSize?: string | null }>).detail;
    if (d?.event !== 'book_step1_submitted' && d?.event !== 'book_booked') return;
    const name = d.event;
    const props = withHero({ problem: d.problem ?? null, role: d.role ?? null, path: d.path ?? null, team_size: d.teamSize ?? null });
    loadAnalytics().then((analytics) => {
      if (!analytics) return;
      if (name === 'book_step1_submitted') analytics.trackBookStep1Submitted(props);
      else analytics.trackBookBooked(props);
      ga4.book(name, props);
    });
  });

  // Track internal CTAs tagged with data-mp-cta globally via event delegation.
  // Capture phase on purpose, like OutboundTelemetry: the home page's own script
  // handles every "Book a call" click in the capture phase and calls
  // stopPropagation() (it opens the booking window), and its menu links stop
  // immediate propagation too. A bubble-phase listener on document never saw
  // those clicks, so no booking CTA was counted. Capture runs first and still
  // fires when a later handler stops the event.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element)?.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';

    // Internal CTAs tagged with data-mp-cta
    const cta = a.dataset.mpCta;
    if (cta) {
      const location = a.dataset.mpLocation ?? 'unknown';
      if (cta === 'newsletter') {
        loadAnalytics().then((analytics) => {
          if (!analytics) return;
          const props = withHero({ location });
          analytics.trackNewsletterCtaClicked(props);
          ga4.newsletterCta(props);
        });
      } else {
        loadAnalytics().then((analytics) => {
          if (!analytics) return;
          const props = withHero({ label: cta, href, location });
          analytics.trackCtaClicked(props);
          ga4.cta(props);
        });
      }
    }
  }, { capture: true });
}
