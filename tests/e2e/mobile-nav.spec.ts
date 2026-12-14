import { test, expect, type Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4321';
const pageUrl = (path: string) => new URL(path, BASE_URL).toString();

async function openMobileNav(page: Page) {
  await page.locator('#mobile-nav-open').click();
  await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-0/);
  await expect(page.locator('#mobile-nav-open')).toHaveAttribute('aria-expanded', 'true');
}

test.describe('Mobile nav', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(pageUrl('/'));
  });

  test('opens when hamburger is clicked', async ({ page }) => {
    await openMobileNav(page);
    await expect(page.locator('#mobile-nav-overlay')).toHaveAttribute('aria-hidden', 'false');
  });

  test('closes when close button is clicked', async ({ page }) => {
    await openMobileNav(page);
    await page.locator('#mobile-nav-close').click();
    await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-full/);
    await expect(page.locator('#mobile-nav-open')).toHaveAttribute('aria-expanded', 'false');
  });

  test('closes when Escape is pressed', async ({ page }) => {
    await openMobileNav(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-full/);
    await expect(page.locator('#mobile-nav-open')).toHaveAttribute('aria-expanded', 'false');
  });

  test('closes when a nav link is clicked', async ({ page }) => {
    await openMobileNav(page);
    await page.locator('#mobile-nav-overlay .mobile-nav-link[href="/work/"]').click();
    await page.waitForURL(/\/work\/$/);
    await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-full/);
    await expect(page.locator('#mobile-nav-open')).toHaveAttribute('aria-expanded', 'false');
  });

  test('locks body scroll while open', async ({ page }) => {
    await openMobileNav(page);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.locator('#mobile-nav-close').click();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
  });
});

// The new Home at /revolution/ is a React page with its own menu: a "Menu" button in the header that opens a
// sheet (role="dialog"). The static menu (#mn, aria-hidden, mask animation) went with the static Home.
test.describe('New Home menu (the /revolution/ preview)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(pageUrl('/revolution/'));
  });

  test('opens from the Menu button and closes with Escape', async ({ page }) => {
    const button = page.locator('header button[aria-controls="menu"]');
    const sheet = page.locator('#menu');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(sheet).toHaveCount(0);
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(sheet).toBeVisible();
    await expect(sheet).toHaveAttribute('role', 'dialog');
    await expect(sheet).toHaveAttribute('aria-label', 'Menu');
    // The sheet lists the main pages and the contact call to action.
    expect(await sheet.locator('nav[aria-label="Main"] a').count()).toBeGreaterThanOrEqual(4);
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('the React menu takes focus, keeps Tab inside and gives focus back on close', async ({ page }) => {
    const button = page.locator('header button[aria-controls="menu"]');
    const sheet = page.locator('#menu');
    await button.click();
    // Focus lands on the first link of the sheet.
    await expect(sheet.locator('a').first()).toBeFocused();
    // Tab never leaves the sheet and its Close button, in either direction.
    const stops = await sheet.locator('a[href], button').count() + 1;
    const inRing = () => page.evaluate(() => {
      const a = document.activeElement;
      return !!a && (!!a.closest('#menu') || a.matches('header button[aria-controls="menu"]'));
    });
    for (let i = 0; i < stops + 2; i++) { await page.keyboard.press('Tab'); expect(await inRing(), `Tab ${i + 1}`).toBe(true); }
    for (let i = 0; i < stops + 2; i++) { await page.keyboard.press('Shift+Tab'); expect(await inRing(), `Shift+Tab ${i + 1}`).toBe(true); }
    // Escape closes and returns focus to the button that opened the sheet.
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(button).toBeFocused();
  });
});
