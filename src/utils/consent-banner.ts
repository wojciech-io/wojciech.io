/**
 * Behaviour of the analytics consent banner, shared by every skin of it:
 * components/ui/CookieBanner.astro (site layout),
 * components/revolution/ConsentBar.astro (standalone home page) and
 * apps/revolution-home/src/consent.ts (the React pages).
 *
 * Markup contract: #cookie-banner (its data-state flips between "hidden" and
 * "shown"), #cookie-accept, #cookie-decline, and any number of
 * [data-consent-open] controls that bring the banner back. The choice lives in
 * localStorage under `cookie-consent` as "accepted" or "declined". Without
 * "accepted" GA4 and PostHog run cookieless (no cookies, no identifier in the
 * browser); with it they store what they need. ConsentAnalytics.astro reads the
 * same state through measurementMode().
 *
 * Clicks are delegated from the document, because Astro's ClientRouter replaces
 * the banner on every client-side navigation and a listener on the old element
 * would go with it.
 */

import { setAnalyticsStorage } from './gtag';
import { GA_DISABLE_FLAG as GA_DISABLE, measurementAllowed } from './measurement';

const COOKIE_KEY = 'cookie-consent';

export type Choice = 'accepted' | 'declined' | null;

// Storage can be blocked by the browser. Reading or writing it then throws, and
// the page must still work: no stored choice means no analytics.
export function readConsent(): Choice {
  try {
    const v = localStorage.getItem(COOKIE_KEY);
    return v === 'accepted' || v === 'declined' ? v : null;
  } catch {
    return null;
  }
}

function storeConsent(choice: Choice): void {
  try {
    if (choice) localStorage.setItem(COOKIE_KEY, choice);
    else localStorage.removeItem(COOKIE_KEY);
  } catch {
    /* storage blocked: the choice holds for this page only */
  }
}

/** Do Not Track or Global Privacy Control. */
function asksNotToBeTracked(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack === '1' || n.globalPrivacyControl === true;
}

export type Mode = 'full' | 'cookieless' | 'off';

/**
 * The one question every analytics caller asks. 'off': the visit does not count (utils/measurement.ts), or the
 * browser asks not to be tracked and the visitor has not accepted. 'full': the visitor accepted. 'cookieless':
 * everybody else, undecided or declined: counted, with nothing stored in the browser.
 */
export function measurementMode(): Mode {
  if (!measurementAllowed()) return 'off';
  if (readConsent() === 'accepted') return 'full';
  return asksNotToBeTracked() ? 'off' : 'cookieless';
}

async function initAnalytics() {
  if (measurementMode() !== 'full') return;
  (window as unknown as Record<string, unknown>)[GA_DISABLE] = false;
  setAnalyticsStorage(true);
  const { start } = await import('./analytics');
  start(true);
}

/** Google Analytics sets its cookies on the registrable domain, so each parent domain is tried. */
function clearAnalyticsStorage(): void {
  const parts = location.hostname.split('.');
  const domains = ['', ...parts.slice(0, -1).map((_, i) => `; domain=.${parts.slice(i).join('.')}`)];
  for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim())) {
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
  try {
    for (const store of [localStorage, sessionStorage]) {
      for (const key of Object.keys(store)) if (/^ph_/.test(key)) store.removeItem(key);
    }
  } catch {
    /* storage blocked: nothing was stored */
  }
}

/**
 * Takes an earlier yes back: both tools return to cookieless on this page and
 * what they stored in this browser is removed. `choice` is what is remembered afterwards; null
 * makes the banner ask again on the next visit.
 */
export async function withdrawConsent(choice: 'declined' | null = 'declined'): Promise<void> {
  const had = readConsent() === 'accepted';
  storeConsent(choice);
  if (!had) return;
  setAnalyticsStorage(false);
  (window as unknown as Record<string, unknown>)[GA_DISABLE] = measurementMode() === 'off';
  window.dispatchEvent(new Event('analytics-consent-withdrawn'));
  try {
    const { optOut } = await import('./analytics');
    optOut();
  } finally {
    clearAnalyticsStorage();
  }
}

const getBanner = () => document.getElementById('cookie-banner');

function setState(state: 'shown' | 'hidden'): void {
  const banner = getBanner();
  if (banner) banner.dataset.state = state;
}

/**
 * True while the card would sit on something the visitor came for. The card keeps its box while hidden.
 * - `.ask__box`, the Home prompt: while it is on screen and not yet well above the card.
 * - `[data-keep-clear]`: until it is well above the card, also when the visitor has yet to scroll down to it.
 */
function inTheWay(): boolean {
  const bar = getBanner()?.getBoundingClientRect();
  if (!bar) return false;
  return [...document.querySelectorAll('.ask__box, [data-keep-clear]')].some((el) => {
    const box = el.getBoundingClientRect();
    if (box.height === 0) return false;
    return box.bottom + CLEAR > bar.top && (el.hasAttribute('data-keep-clear') || box.top < bar.bottom);
  });
}

/**
 * Asks once the visitor has had a look: on the first scroll, or after a few seconds without one, and
 * never on top of what the page is for (inTheWay). Until the answer the visit is counted cookieless.
 */
const ASK_AFTER = 3500;
const CLEAR = 24;
let askTimer = 0;
let stopAsking = () => {};

function askIfNeeded(): void {
  stopAsking();
  if (readConsent()) return;
  const ask = () => {
    if (!readConsent()) {
      if (inTheWay()) return;
      setState('shown');
    }
    stopAsking();
  };
  stopAsking = () => {
    clearTimeout(askTimer);
    window.removeEventListener('scroll', ask);
  };
  askTimer = window.setTimeout(ask, ASK_AFTER);
  window.addEventListener('scroll', ask, { passive: true });
}

let wired = false;
let openedFrom: HTMLElement | null = null;

export function initConsentBanner(): void {
  if (wired || !getBanner()) return;
  wired = true;

  if (readConsent() === 'accepted') initAnalytics();
  else askIfNeeded();
  document.addEventListener('astro:after-swap', askIfNeeded);

  const close = () => {
    setState('hidden');
    openedFrom?.focus();
    openedFrom = null;
  };

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    if (target?.closest('#cookie-accept')) {
      const had = readConsent() === 'accepted';
      storeConsent('accepted');
      close();
      if (had) return;
      initAnalytics();
      window.dispatchEvent(new Event('analytics-consent-accepted'));
    } else if (target?.closest('#cookie-decline')) {
      close();
      withdrawConsent('declined');
    } else {
      const opener = target?.closest<HTMLElement>('[data-consent-open]');
      if (!opener) return;
      openedFrom = opener;
      setState('shown');
      document.getElementById('cookie-decline')?.focus();
    }
  });
}
