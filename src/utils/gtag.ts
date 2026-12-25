/**
 * Loads GA4 with Consent Mode v2 (advanced): everything is denied before `config`, so without an accept gtag.js
 * sends cookieless pings and writes nothing. Only analytics_storage is ever granted; the ad signals stay denied.
 * Callers ask measurementMode() (utils/consent-banner.ts) first.
 */

export const GA_ID = 'G-4ED804XJLP';

type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

let loaded = false;

export function setAnalyticsStorage(granted: boolean): void {
  (window as GtagWindow).gtag?.('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' });
}

export function startGoogleAnalytics(granted: boolean): void {
  if (loaded) return;
  loaded = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  const w = window as GtagWindow;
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
  w.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  if (granted) setAnalyticsStorage(true);
  w.gtag('js', new Date());
  w.gtag('config', GA_ID);
}
