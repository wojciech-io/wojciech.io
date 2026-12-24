import { test, expect } from '@playwright/test';

/**
 * The contact contract: from every page a visitor can book a call without leaving it, and there is always a plain
 * link to the calendar, also when Cal.com cannot load.
 *
 * The contact page used to carry the calendar itself. It is a React page now: "Book a call" opens the
 * booking window (revolution-book-dialog.spec.ts), which starts with the free times. The Astro pages (articles,
 * resources ...) open Cal.com's own window.
 */

const CAL_LINK = 'wojciech-luszczynski/30-minutes';
const DIRECT = new RegExp(`^https://cal\\.com/${CAL_LINK}(\\?|$)`);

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

  test('a blocked calendar is replaced by a link to it and the mail address', async ({ page }) => {
    // nothing beyond the site itself answers, so the free times never load
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) => route.abort());
    await page.goto('/contact/#book');
    const alert = page.locator('dialog.bk-dialog').getByRole('alert');
    await expect(alert.getByRole('link', { name: 'Book on Cal.com' })).toHaveAttribute('href', DIRECT);
    await expect(alert.getByRole('link', { name: 'hello@wojciech.io' })).toBeVisible();
  });
});

test('a booking CTA of an Astro page opens the scheduler in place', async ({ page }) => {
  await page.goto('/insights/');

  const triggers = page.locator(`a[data-cal-link="${CAL_LINK}"]`);
  expect(await triggers.count(), 'no scheduler trigger on an Astro page').toBeGreaterThan(0);

  // The header shows it at every width.
  await triggers.locator('visible=true').first().click();

  await expect(page.locator('cal-modal-box'), 'scheduler modal did not open').toHaveCount(1, {
    timeout: 20_000,
  });
  expect(page.url(), 'clicking the trigger should not navigate away').toContain('/insights/');
});
