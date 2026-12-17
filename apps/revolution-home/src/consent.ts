import './consent.css';
import { getUiStringsForPath } from '../../../src/data/uiStrings';
import { initConsentBanner } from '../../../src/utils/consent-banner';
import { initConsentAnalytics } from './consent-analytics';
import { initOutboundTelemetry } from './outbound';
import { forgetHero } from './hero-test';

/**
 * Analytics consent for the React pages: the same banner contract, the same localStorage key and the
 * same gate as the Astro pages, so GA4 and PostHog stay off until the visitor accepts.
 *
 * - The banner behaviour is shared (utils/consent-banner.ts). The gate, GA4 and the data-mp-* click
 *   delegation are the React app's own module (consent-analytics.ts), because the Astro component is
 *   left untouched while `/` is the Astro Home. Both load the analytics module lazily, so the PostHog
 *   code is a separate chunk that is only fetched after consent.
 * - The /revolution/ preview measures nothing and shows no banner (it is noindex and tested that way).
 *   Everywhere else the React pages are the public site.
 * - Outbound-link telemetry (UTM on external links, `outbound_clicked`) is wired here too (outbound.ts).
 * - A page that already carries the Astro banner (layouts/RevolutionLayout.astro) is left alone:
 *   the banner is not added twice and initConsentAnalytics() is idempotent.
 */
export function initConsent(): void {
  if (location.pathname.startsWith('/revolution/')) return;
  if (!document.getElementById('cookie-banner')) document.body.append(banner());
  initConsentBanner();
  // Outbound first: it gives the link its UTM parameters before the CTA click is counted.
  initOutboundTelemetry();
  initConsentAnalytics();
  window.addEventListener('analytics-consent-withdrawn', forgetHero);
}

function banner(): HTMLElement {
  const t = getUiStringsForPath(location.pathname).cookie;
  const el = document.createElement('div');
  el.id = 'cookie-banner';
  el.className = 'cnb';
  el.dataset.state = 'hidden';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', t.label);
  el.setAttribute('aria-live', 'polite');
  const inner = document.createElement('div');
  inner.className = 'cnb__in';
  const title = document.createElement('p');
  title.className = 'cnb__h';
  title.textContent = t.title;
  const p = document.createElement('p');
  p.className = 'cnb__t';
  const link = document.createElement('a');
  link.href = /^\/(pl|ar)\//.exec(location.pathname)?.[0].concat('privacy/') ?? '/privacy/';
  link.textContent = t.privacyPolicy;
  p.append(`${t.bannerText} `, link);
  const actions = document.createElement('div');
  actions.className = 'cnb__b';
  const no = document.createElement('button');
  no.id = 'cookie-decline';
  no.className = 'cnb__no';
  no.type = 'button';
  no.textContent = t.reject;
  const yes = document.createElement('button');
  yes.id = 'cookie-accept';
  yes.className = 'cnb__yes';
  yes.type = 'button';
  yes.textContent = t.accept;
  actions.append(no, yes);
  inner.append(title, p, actions);
  el.append(inner);
  return el;
}
