import { test, expect } from '@playwright/test';

/**
 * The contact contract: from every page a visitor can book a call without leaving it, and there is always a plain
 * link to the calendar, also when Cal.com cannot load.
 *
 * The contact page used to carry the calendar itself. It is a React page now: "Book a call" opens the two-step
 * dialog (revolution-book-dialog.spec.ts), and the calendar is its second step. The Astro pages (articles,
 * resources ...) open Cal.com's own window.
 */

const CAL_LINK = 'wojciech-luszczynski/30-minutes';
const DIRECT = new RegExp(`^https://cal\\.com/${CAL_LINK}(\\?|$)`);
const LEAD_ID = '00000000-0000-4000-8000-000000000001';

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

  test.describe('booking when something does not load', () => {
    test.setTimeout(60_000);

    async function firstStep(page: import('@playwright/test').Page, lead: { status: number; body: string }) {
      // nothing beyond the site itself answers, so the calendar never loads, and no lead is stored
      await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) => route.abort());
      await page.route('**/api/lead', (route) => route.fulfill({ ...lead, contentType: 'application/json' }));
      await page.goto('/contact/#book');
      const dialog = page.locator('dialog.bk-dialog');
      await dialog.locator('input[name="name"]').fill('Ada Tester');
      await dialog.locator('input[name="email"]').fill('ada@acme.example.test');
      await dialog.locator('input[name="company"]').fill('Acme');
      await dialog.locator('.bk-opts label', { hasText: '20 to 100' }).click();
      await dialog.locator('.bk-btn').click();
      return dialog;
    }

    test('a blocked calendar is replaced by a link to it, with the lead it belongs to', async ({ page }) => {
      const dialog = await firstStep(page, { status: 200, body: JSON.stringify({ ok: true, id: LEAD_ID }) });
      // the dialog waits 15 seconds for Cal.com
      const link = dialog.getByRole('alert').getByRole('link');
      await expect(link).toBeVisible({ timeout: 25_000 });
      await expect(link).toHaveAttribute('href', DIRECT);
      expect(new URL((await link.getAttribute('href'))!).searchParams.get('metadata[leadId]')).toBe(LEAD_ID);
    });

    test('a form that cannot be stored still offers the calendar', async ({ page }) => {
      const dialog = await firstStep(page, { status: 500, body: '{}' });
      await expect(dialog.getByRole('alert').getByRole('link')).toHaveAttribute('href', DIRECT);
    });
  });
});

test('a booking CTA of an Astro page opens the scheduler in place', async ({ page }) => {
  await page.goto('/insights/');

  const triggers = page.locator(`a[data-cal-link="${CAL_LINK}"]`);
  expect(await triggers.count(), 'no scheduler trigger on an Astro page').toBeGreaterThan(0);

  // Desktop shows the header CTA directly. On mobile it lives inside the nav
  // drawer, which is off-screen until opened: the element still reports as
  // visible there, so the drawer has to be opened explicitly rather than
  // relying on a visibility check.
  const isMobile = (page.viewportSize()?.width ?? 1024) < 768;
  if (isMobile) {
    await page.locator('#mobile-nav-open').click();
    await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-0/);
  }

  await triggers.locator('visible=true').first().click();

  await expect(page.locator('cal-modal-box'), 'scheduler modal did not open').toHaveCount(1, {
    timeout: 20_000,
  });
  expect(page.url(), 'clicking the trigger should not navigate away').toContain('/insights/');
});
