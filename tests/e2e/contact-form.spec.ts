import { test, expect } from '@playwright/test';

/**
 * The contact contract: from every page a visitor can book a call without leaving it, and there is always a plain
 * link to the calendar, also when Cal.com cannot load.
 *
 * The contact page used to carry the calendar itself. It is a React page now: "Book a call" opens the
 * booking window (revolution-book-dialog.spec.ts), which starts with the free times. The Astro pages (articles,
 * resources ...) open the same window (astro-book-window.spec.ts).
 */

const DIRECT = /^https:\/\/cal\.com\/wojciech-luszczynski\/30-minutes(\?|$)/;

test.describe('Contact page', () => {
  test('has a link to the calendar that works without the dialog', async ({ page }) => {
    await page.goto('/contact/');
    const book = page.locator('#root main').getByRole('link', { name: /Book a 30-minute call/ });
    await expect(book).toBeVisible();
    await expect(book).toHaveAttribute('href', DIRECT);
  });

  test('keeps LinkedIn as the alternative contact route', async ({ page }) => {
    await page.goto('/contact/');
    await expect(page.locator('a[href*="linkedin.com/in/wojciech"]')).not.toHaveCount(0);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`the pictures of the next question are there before it opens (${scheme})`, async ({ page }) => {
      const asked: string[] = [];
      page.on('request', (r) => asked.push(r.url()));
      await page.emulateMedia({ colorScheme: scheme });
      await page.addInitScript((t) => localStorage.setItem('ws-theme', t), scheme);
      await page.goto('/contact/');
      const waiting = (step: number) => page.locator('.c-q').nth(step).locator('.c-ob img').evaluateAll((all) =>
        all.filter((im) => getComputedStyle(im).display !== 'none' && !(im as HTMLImageElement).naturalWidth).length);
      await expect.poll(() => waiting(1)).toBe(0);
      const card = page.locator('.c-card');
      await card.getByRole('button', { name: /Marketing/ }).click();
      await card.getByRole('button', { name: 'Next' }).click();
      await expect.poll(() => waiting(2)).toBe(0);
      const other = scheme === 'light' ? /\/c-\w+-d\.webp$/ : /\/c-[a-z0-9]+\.webp$/;
      expect(asked.filter((u) => other.test(u))).toEqual([]);
      // switching the theme brings the pictures of the next question in the new theme
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, scheme === 'light' ? 'dark' : 'light');
      await expect.poll(() => waiting(2)).toBe(0);
      expect(asked.filter((u) => /\/c-when\d/.test(u) && other.test(u))).toHaveLength(3);
    });
  }

  test('a blocked calendar is replaced by a link to it and the mail address', async ({ page }) => {
    // nothing beyond the site itself answers, so the free times never load
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) => route.abort());
    await page.goto('/contact/#book');
    const alert = page.locator('dialog.bk-dialog').getByRole('alert');
    await expect(alert.getByRole('link', { name: 'Book on Cal.com' })).toHaveAttribute('href', DIRECT);
    await expect(alert.getByRole('link', { name: 'hello@wojciech.io' })).toBeVisible();
  });
});
