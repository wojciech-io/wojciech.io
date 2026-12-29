import { test, expect, type Page } from '@playwright/test';
import { expectCookieless } from './consent-state';

/**
 * Who is measured, and what GA4 receives (src/utils/measurement.ts, src/utils/ga4.ts, docs/analytics.md).
 *
 * - The built site on localhost is not a production host: accepting analytics there must load nothing. Until
 *   December 2026 it did, and about 86% of GA4 page views were our own test runs.
 * - `?internal=1` silences one browser on any host until `?internal=0`.
 * - After consent GA4 gets the same events as PostHog, under fixed names.
 *
 * GA4 and PostHog are stubbed; what is checked is what the page queues for gtag (dataLayer) and what it asks the
 * analytics module to send.
 */

type Call = [string, Record<string, unknown>?];

test.setTimeout(60_000);
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const RECORDER = `
  const c = (window.__calls = window.__calls || []);
  const rec = (n) => (p) => c.push([n, p]);
  export const start = (consented) => c.push(['start', consented]);
  export const optOut = () => c.push(['optOut']);
  export const trackPageViewed = rec('trackPageViewed');
  export const trackCtaClicked = rec('trackCtaClicked');
  export const trackHeroViewed = rec('trackHeroViewed');
  export const trackNewsletterCtaClicked = rec('trackNewsletterCtaClicked');
  export const trackNewsletterSignup = rec('trackNewsletterSignup');
  export const trackOutboundClicked = rec('trackOutboundClicked');
  export const trackArticleViewed = rec('trackArticleViewed');
  export const trackArticleScrollDepth = rec('trackArticleScrollDepth');
  export const trackBookStep1Submitted = rec('trackBookStep1Submitted');
  export const trackBookBooked = rec('trackBookBooked');
  export const trackWrappedMade = rec('trackWrappedMade');
`;

interface Wire {
  gtm: string[];
  thirdParty: string[];
}

/** Every third party answered with a stub, the analytics module replaced by a recorder, the subscribe API faked. */
async function stubWire(page: Page, o: { measureHere: boolean }): Promise<Wire> {
  const wire: Wire = { gtm: [], thirdParty: [] };
  // Without this switch localhost is not measured: that is what the first two tests rely on.
  if (o.measureHere) await page.addInitScript(() => localStorage.setItem('wio-measure-anywhere', '1'));
  await page.route('**/*', (route) =>
    ['image', 'media', 'font'].includes(route.request().resourceType()) ? route.abort() : route.fallback(),
  );
  await page.route(/^https?:\/\/(?!wojciech\.io|localhost|127\.0\.0\.1)/, async (route) => {
    const url = new URL(route.request().url());
    wire.thirdParty.push(url.hostname);
    if (url.hostname === 'www.googletagmanager.com') {
      wire.gtm.push(`${url.pathname}?id=${url.searchParams.get('id')}`);
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* stub */' });
    }
    return route.fulfill({ status: 204 });
  });
  await page.route(/\/(?:_astro\/analytics\.|revolution\/assets\/home\/chunks\/analytics-)[\w-]+\.js$/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: RECORDER }),
  );
  await page.route('**/api/subscribe', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }),
  );
  return wire;
}

const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);
const queue = (page: Page): Promise<unknown[][]> =>
  page.evaluate(() => ((window as any).dataLayer ?? []).map((a: ArrayLike<unknown>) => Array.from(a)));
/** The events gtag was asked to send, as [name, params]. */
const gaEvents = async (page: Page) => (await queue(page)).filter((a) => a[0] === 'event').map((a) => [a[1], a[2]]);
const GTAG = ['/gtag/js?id=G-4ED804XJLP'];

async function acceptOnBanner(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' })); // the bar waits while it would sit on the Home prompt
  await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
  await page.locator('#cookie-accept').click();
  await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'hidden');
}

test.describe('who is measured', () => {
  test('localhost is not a production host: accepting analytics there loads nothing', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: false });
    await page.goto('/');
    await acceptOnBanner(page);
    expect(await page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('accepted');
    await page.waitForTimeout(1500);

    expect(wire.gtm, 'gtag requested on a test host').toEqual([]);
    expect(wire.thirdParty.filter((h) => /google|posthog/.test(h))).toEqual([]);
    expect(await calls(page)).toEqual([]);
    expect(await queue(page)).toEqual([]);
  });

  test('the same visit is measured once the test switch is set', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: true });
    await page.goto('/');
    await acceptOnBanner(page);
    await expect.poll(() => wire.gtm).toEqual(GTAG);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
  });

  test('?internal=1 silences this browser on every page until ?internal=0', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: true });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));

    await page.goto('/?internal=1');
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => localStorage.getItem('wio-internal'))).toBe('1');
    expect(wire.gtm, 'gtag requested by an internal visit').toEqual([]);
    expect(await calls(page)).toEqual([]);

    // no parameter on the next page, still silent
    await page.goto('/about/');
    await page.waitForTimeout(1500);
    expect(wire.gtm).toEqual([]);
    expect(await calls(page)).toEqual([]);

    await page.goto('/?internal=0');
    expect(await page.evaluate(() => localStorage.getItem('wio-internal'))).toBeNull();
    await expect.poll(() => wire.gtm).toEqual(GTAG);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
  });
});

test.describe('what GA4 receives', () => {
  const bookCall = (page: Page) => page.locator('a.pf__btn[href*="cal.com"]');
  const espresso = (page: Page) => page.locator('.pf__cols a', { hasText: 'AI Espresso' });
  const swallowNavigation = (page: Page) => page.evaluate(() => window.addEventListener('click', (e) => e.preventDefault(), true));

  test('the Home: Book a call and AI Espresso reach GA4 by name, with their place', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: true });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(() => wire.gtm).toEqual(GTAG);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    await swallowNavigation(page);

    await bookCall(page).scrollIntoViewIfNeeded();
    await bookCall(page).click();
    await expect.poll(() => gaEvents(page)).toContainEqual(['cta_clicked', { cta_label: 'Book a call', cta_location: 'footer' }]);

    await espresso(page).scrollIntoViewIfNeeded();
    await espresso(page).click();
    await expect.poll(() => gaEvents(page)).toContainEqual(['newsletter_cta_clicked', { cta_location: 'footer' }]);

    // each click once: PostHog's twin and GA4 agree
    const names = (await gaEvents(page)).map((e) => e[0]);
    expect(names.filter((n) => n === 'cta_clicked')).toHaveLength(1);
    expect(names.filter((n) => n === 'newsletter_cta_clicked')).toHaveLength(1);
  });

  test('a link that leaves the site is an outbound_clicked event with its host and label', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: true });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(() => wire.gtm).toEqual(GTAG);
    await swallowNavigation(page);
    await bookCall(page).scrollIntoViewIfNeeded();
    // a plain click opens the booking dialog; only a modifier click leaves for Cal.com
    await bookCall(page).dispatchEvent('click', { button: 0, ctrlKey: true, bubbles: true, cancelable: true });
    await expect.poll(() => gaEvents(page)).toContainEqual(['outbound_clicked', { link_domain: 'cal.com', link_label: 'Book a call' }]);
  });

  test('a newsletter sign-up on a React page is newsletter_signup with its form, and never the address', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: true });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/newsletter/');
    await expect.poll(() => wire.gtm).toEqual(GTAG);

    const form = page.locator('form.q-nlf').first();
    await form.locator('input[type="email"]').fill('ada@acme.example.test');
    await form.locator('input[type="checkbox"]').check();
    await form.locator('button[type="submit"]').click();

    await expect.poll(() => gaEvents(page)).toContainEqual(['newsletter_signup', { signup_location: 'nl-top' }]);
    await expect.poll(async () => (await calls(page)).filter((c) => c[0] === 'trackNewsletterSignup')).toEqual([['trackNewsletterSignup', { location: 'nl-top' }]]);
    expect(JSON.stringify([await calls(page), await gaEvents(page)])).not.toContain('ada@');
  });

  test('a newsletter sign-up on an Astro page is the same event, sent once', async ({ page }) => {
    const wire = await stubWire(page, { measureHere: true });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/insights/');
    await expect.poll(() => wire.gtm).toEqual(GTAG);

    const box = page.locator('[data-nlf][data-location="nl-insights"]');
    await box.scrollIntoViewIfNeeded();
    await box.locator('input[type="email"]').fill('ada@acme.example.test');
    await box.locator('input[type="checkbox"]').check();
    await box.locator('button[type="submit"]').click();

    await expect.poll(() => gaEvents(page)).toContainEqual(['newsletter_signup', { signup_location: 'nl-insights' }]);
    await page.waitForTimeout(600);
    expect((await gaEvents(page)).filter((e) => e[0] === 'newsletter_signup')).toHaveLength(1);
    expect(JSON.stringify([await calls(page), await gaEvents(page)])).not.toContain('ada@');
  });

  test('before consent a sign-up is counted cookieless, without the address', async ({ page }) => {
    await stubWire(page, { measureHere: true });
    await page.goto('/newsletter/');
    const form = page.locator('form.q-nlf').first();
    await form.locator('input[type="email"]').fill('ada@acme.example.test');
    await form.locator('input[type="checkbox"]').check();
    await form.locator('button[type="submit"]').click();
    await expect(page.locator('.q-nlok').first()).toBeVisible();

    await expect.poll(() => gaEvents(page)).toContainEqual(['newsletter_signup', { signup_location: 'nl-top' }]);
    expect(JSON.stringify([await calls(page), await gaEvents(page)])).not.toContain('ada@');
    await expectCookieless(page);
  });

  for (const signal of ['doNotTrack', 'globalPrivacyControl'] as const) {
    test(`${signal} without an accept loads nothing`, async ({ page }) => {
      const wire = await stubWire(page, { measureHere: true });
      await page.addInitScript((name) => {
        Object.defineProperty(Navigator.prototype, name, { get: () => (name === 'doNotTrack' ? '1' : true), configurable: true });
      }, signal);
      await page.goto('/about/');
      await page.waitForTimeout(1500);
      expect(wire.gtm).toEqual([]);
      expect(await calls(page)).toEqual([]);
      expect(await queue(page)).toEqual([]);
    });
  }
});
