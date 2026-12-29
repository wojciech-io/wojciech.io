import { test, expect, type Page } from '@playwright/test';

import { expectCookieless } from './consent-state';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4321';
const pageUrl = (path: string) => new URL(path, BASE_URL).toString();
const COOKIE_KEY = 'cookie-consent';

// The bar waits while it would sit on the Home prompt, so the tests look past the first screen.
const lookAround = (page: Page) => page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));

test.describe('Cookie banner', () => {
  test('never sits on the Home prompt', async ({ page }) => {
    await page.addInitScript((key) => localStorage.removeItem(key), COOKIE_KEY);
    await page.goto(pageUrl('/'));
    await page.waitForTimeout(4500);
    const gap = () =>
      page.evaluate(() => {
        const bar = document.querySelector<HTMLElement>('#cookie-banner')!;
        if (bar.dataset.state !== 'shown') return null;
        const box = document.querySelector('.ask__box')!.getBoundingClientRect();
        return bar.getBoundingClientRect().top - box.bottom;
      });
    const first = await gap();
    if (first !== null) expect(first).toBeGreaterThanOrEqual(12);
    await lookAround(page);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
  });

  for (const height of [667, 844]) {
    test(`waits on the connect page until the address and its steps are out of the way, ${height} px high`, async ({ page }) => {
      await page.addInitScript((key) => localStorage.removeItem(key), COOKIE_KEY);
      await page.setViewportSize({ width: 390, height });
      await page.goto(pageUrl('/models/connect/'));
      await page.waitForTimeout(4500);
      const banner = page.locator('#cookie-banner');
      await expect(banner).toHaveAttribute('data-state', 'hidden');
      await page.locator('.mc-go:not([hidden]) .mc-bar').evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
      await page.waitForTimeout(300);
      await expect(banner).toHaveAttribute('data-state', 'hidden');
      await page.locator('.mc-ask').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await expect(banner).toHaveAttribute('data-state', 'shown');
    });
  }

  test('is visible on first load', async ({ page }) => {
    await page.addInitScript((key) => localStorage.removeItem(key), COOKIE_KEY);
    await page.goto(pageUrl('/'));
    await lookAround(page);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
  });

  test('accept stores consent and hides banner', async ({ page }) => {
    await page.addInitScript((key) => localStorage.removeItem(key), COOKIE_KEY);
    await page.goto(pageUrl('/'));
    await lookAround(page);
    const banner = page.locator('#cookie-banner');
    await expect(banner).toHaveAttribute('data-state', 'shown');

    await page.locator('#cookie-accept').click();

    await expect(banner).toHaveAttribute('data-state', 'hidden');
    await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), COOKIE_KEY)).toBe('accepted');
  });

  test('decline stores consent and hides banner', async ({ page }) => {
    await page.addInitScript((key) => localStorage.removeItem(key), COOKIE_KEY);
    await page.goto(pageUrl('/'));
    await lookAround(page);
    const banner = page.locator('#cookie-banner');
    await expect(banner).toHaveAttribute('data-state', 'shown');

    await page.locator('#cookie-decline').click();

    await expect(banner).toHaveAttribute('data-state', 'hidden');
    await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), COOKIE_KEY)).toBe('declined');
  });

  test('stays hidden after consent is already stored', async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'accepted'), COOKIE_KEY);
    await page.goto(pageUrl('/'));
    await lookAround(page);
    await page.waitForTimeout(1200);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'hidden');
  });

  test('before consent analytics runs cookieless: nothing is stored in the browser', async ({ page, context }) => {
    // Tracking is off on localhost (utils/measurement.ts); every third party is stubbed, so it may be switched on here.
    await page.route(/googletagmanager\.com|google-analytics\.com|posthog\.com/, (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await page.addInitScript(() => localStorage.setItem('wio-measure-anywhere', '1'));
    await page.goto(pageUrl('/'));
    await lookAround(page);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await expect.poll(() => page.evaluate(() => ((window as any).dataLayer ?? []).length)).toBeGreaterThan(0);
    await page.waitForTimeout(700);

    await expectCookieless(page);
    expect((await context.cookies()).filter((c) => /^(_ga|ph_)/.test(c.name))).toEqual([]);
  });

  test('the footer brings the banner back, and a no after a yes removes what the tools stored', async ({ page, context }) => {
    await page.route(/googletagmanager\.com|google-analytics\.com|posthog\.com/, (route) => route.abort());
    await page.goto(pageUrl('/'));
    await lookAround(page);
    await page.evaluate((key) => {
      localStorage.setItem(key, 'accepted');
      localStorage.setItem('ph_phc_test_posthog', '{}');
    }, COOKIE_KEY);
    await context.addCookies([{ name: '_ga', value: 'GA1.1.1', url: pageUrl('/') }]);
    await page.reload();
    const banner = page.locator('#cookie-banner');
    await expect(banner).toHaveAttribute('data-state', 'hidden');

    await page.locator('footer [data-consent-open]').click();
    await expect(banner).toHaveAttribute('data-state', 'shown');
    await expect(page.locator('#cookie-decline')).toBeFocused();
    await page.locator('#cookie-decline').click();

    await expect(banner).toHaveAttribute('data-state', 'hidden');
    await expect.poll(() => page.evaluate((key) => ({
      choice: localStorage.getItem(key),
      posthog: localStorage.getItem('ph_phc_test_posthog'),
      ga: document.cookie.includes('_ga'),
    }), COOKIE_KEY)).toEqual({ choice: 'declined', posthog: null, ga: false });
  });

  test('still asks after a client-side navigation', async ({ page }) => {
    await page.goto(pageUrl('/'));
    await lookAround(page);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    // The legal line, not the Privacy link in the AI Espresso consent above it.
    await page.locator('footer .pf__base a[href="/privacy/"]').click();
    await expect(page).toHaveURL(/\/privacy\//);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await page.locator('#cookie-decline').click();
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'hidden');
  });

  test('a page with blocked storage still works', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      Object.defineProperty(Storage.prototype, 'getItem', { value: () => { throw new DOMException('blocked', 'SecurityError'); } });
    });
    await page.goto(pageUrl('/'));
    await lookAround(page);
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    expect(errors.filter((e) => e.includes('consent'))).toEqual([]);
  });
});
