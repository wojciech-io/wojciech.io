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

// The new Home (static preview at /revolution/) has its own menu. The links from its language entries
// to the existing homes are made by lib/revolutionHome.ts and are checked on its output in
// tests/built/home-from-preview.test.ts; the preview itself still shows them as "Soon".
test.describe('New Home menu (the /revolution/ preview)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(pageUrl('/revolution/'));
  });

  test('opens from the Menu button and closes with Escape', async ({ page }) => {
    const menu = page.locator('#mn');
    await expect(menu).toHaveAttribute('aria-hidden', 'true');
    await page.getByRole('button', { name: 'Menu' }).first().click();
    await expect(menu).toHaveAttribute('aria-hidden', 'false');
    // The menu ignores keys while its mask animation runs, so retry until it
    // has finished opening and takes the Escape.
    await expect(async () => {
      await page.keyboard.press('Escape');
      await expect(menu).toHaveAttribute('aria-hidden', 'true', { timeout: 1500 });
    }).toPass({ timeout: 8000 });
  });
});
