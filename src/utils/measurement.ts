/**
 * Which visits are measured at all.
 *
 * Consent (utils/consent-banner.ts) says whether a visitor agreed to analytics. This says whether the visit counts
 * in the first place. A visit is measured only when all of these hold:
 *
 * 1. It is on a production host. GA4 takes a hit from any page that carries the tag, whatever its address, so
 *    our own test runs (the built site on localhost or 127.0.0.1, in CI and on a laptop) landed in the same
 *    property as real visitors. In the first 20 days of December 2026 about 86% of GA4 page views came from
 *    localhost and 127.0.0.1. Previews on *.pages.dev are not production either.
 * 2. It is not an internal visit: `?internal=1` once in a browser, and that browser is silent for GA4 and
 *    PostHog from then on. `?internal=0` undoes it. The flag lives in this browser's localStorage and is never
 *    sent anywhere.
 * 3. It is not an automated browser (navigator.webdriver, HeadlessChrome, Lighthouse), so a smoke test against
 *    production does not count as a reader.
 *
 * Tests that stub the third parties and need tracking on localhost set `wio-measure-anywhere` to "1".
 * Nothing in production sets it, and it can only switch measurement on where consent still has to be given.
 *
 * Stricter than consent, never looser: every caller asks consent first and this second.
 */

export const MEASURED_HOSTS: readonly string[] = ['wojciech.io', 'www.wojciech.io'];
export const INTERNAL_KEY = 'wio-internal';
export const TEST_KEY = 'wio-measure-anywhere';
/** Setting this to true before gtag.js loads stops every hit of that measurement ID on the page. */
export const GA_DISABLE_FLAG = 'ga-disable-G-4ED804XJLP';

export type NotMeasured = 'host' | 'internal' | 'automation';

export interface MeasureEnv {
  hostname: string;
  userAgent: string;
  webdriver: boolean;
  /** null when the browser blocks storage. */
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  /** location.search, with the leading question mark or without. */
  search: string;
}

function storageOf(): MeasureEnv['storage'] {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function liveEnv(): MeasureEnv {
  return {
    hostname: location.hostname.toLowerCase(),
    userAgent: navigator.userAgent,
    webdriver: navigator.webdriver === true,
    storage: storageOf(),
    search: location.search,
  };
}

function flag(storage: MeasureEnv['storage'], key: string): boolean {
  try {
    return storage?.getItem(key) === '1';
  } catch {
    return false;
  }
}

/**
 * Reads `?internal=1` or `?internal=0` from the address and stores the choice. Called whenever the state is read,
 * so the very first page of a visit already obeys it, whichever script gets there first.
 */
export function applyInternalSwitch(env: MeasureEnv = liveEnv()): 'on' | 'off' | null {
  const value = new URLSearchParams(env.search).get('internal');
  if (value !== '1' && value !== '0') return null;
  try {
    if (value === '1') env.storage?.setItem(INTERNAL_KEY, '1');
    else env.storage?.removeItem(INTERNAL_KEY);
  } catch {
    /* storage blocked: the switch holds for this page only, via the address */
  }
  return value === '1' ? 'on' : 'off';
}

/** Why this visit is not measured, or null when it is. */
export function whyNotMeasured(env: MeasureEnv = liveEnv()): NotMeasured | null {
  const switched = applyInternalSwitch(env);
  // The address wins on the page where it is typed, even when storage is blocked.
  if (switched === 'on' || (switched === null && flag(env.storage, INTERNAL_KEY))) return 'internal';
  if (flag(env.storage, TEST_KEY)) return null;
  if (!MEASURED_HOSTS.includes(env.hostname)) return 'host';
  if (env.webdriver || /HeadlessChrome|Lighthouse|PhantomJS/i.test(env.userAgent)) return 'automation';
  return null;
}

export const measurementAllowed = (env?: MeasureEnv): boolean => whyNotMeasured(env) === null;

/** Tells gtag.js to stay silent on a visit that is not measured. Safe to call before the script exists. */
export function silenceGoogleAnalytics(): void {
  if (measurementAllowed()) return;
  (window as unknown as Record<string, unknown>)[GA_DISABLE_FLAG] = true;
}
