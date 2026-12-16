import { test, expect, type Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4321';
const pageUrl = (path: string) => new URL(path, BASE_URL).toString();

async function openMobileNav(page: Page) {
  await page.locator('#mobile-nav-open').click();
  await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-0/);
  await expect(page.locator('#mobile-nav-open')).toHaveAttribute('aria-expanded', 'true');
}

// The pages Astro renders (the articles and their index, comparisons, resources) have the menu of Layout.astro.
test.describe('Mobile nav of the Astro pages', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(pageUrl('/insights/'));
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
    // another Astro page: the menu has to be closed on the page the link leads to as well
    await page.locator('#mobile-nav-overlay .mobile-nav-link[href="/compare/"]').click();
    await page.waitForURL(/\/compare\/$/);
    await expect(page.locator('#mobile-nav-overlay')).toHaveClass(/translate-x-full/);
    await expect(page.locator('#mobile-nav-open')).toHaveAttribute('aria-expanded', 'false');
  });

  test('a link to a React page leaves for it, with its own menu closed', async ({ page }) => {
    await openMobileNav(page);
    await page.locator('#mobile-nav-overlay .mobile-nav-link[href="/work/"]').click();
    await page.waitForURL(/\/work\/$/);
    await expect(page.locator('header button[aria-controls="menu"]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#mobile-nav-overlay')).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });

  test('locks body scroll while open', async ({ page }) => {
    await openMobileNav(page);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.locator('#mobile-nav-close').click();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
  });
});

// The React pages (Home, Work, About ...) have their own menu: a "Menu" button in the header that opens a
// sheet (role="dialog"). The first level is four group buttons; a tap drills into a group, Back returns.
test.describe('Menu of the React pages', () => {
  const GROUPS = ['Work', 'Solutions', 'Read', 'About'];
  const menuButton = (page: Page) => page.locator('header button[aria-controls="menu"]');
  const sheetOf = (page: Page) => page.locator('#menu');
  const groupsOf = (page: Page) => sheetOf(page).locator('nav[aria-label="Main"] li button');

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(pageUrl('/'));
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(sheetOf(page)).toHaveCount(0);
    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(sheetOf(page)).toBeVisible();
  });

  test('opens as a dialog with four groups and Book a call', async ({ page }) => {
    const sheet = sheetOf(page);
    await expect(sheet).toHaveAttribute('role', 'dialog');
    await expect(sheet).toHaveAttribute('aria-label', 'Menu');
    await expect(groupsOf(page).locator('span')).toHaveText(GROUPS);
    await expect(groupsOf(page).first()).toBeFocused();
    const book = sheet.getByRole('link', { name: 'Book a call' });
    await expect(book).toBeInViewport();
    await expect(book).toHaveAttribute('href', /^https:\/\/(app\.)?cal\.com\//);
  });

  for (const [i, name] of GROUPS.entries()) {
    test(`a tap opens ${name} with its links, and Back returns to it`, async ({ page }) => {
      const sheet = sheetOf(page);
      const group = groupsOf(page).nth(i);
      const back = sheet.locator('.sm__back');
      await group.click();
      await expect(back).toHaveText(name);
      await expect(sheet.locator('nav[aria-label="Main"]')).toHaveAttribute('inert', '');
      await expect(back).toBeFocused();
      const links = sheet.locator('.sm__l2 li a');
      expect(await links.count()).toBeGreaterThanOrEqual(2);
      await expect(links.first()).toBeInViewport();
      for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) expect(href).toBeTruthy();

      await back.click();
      await expect(links).toHaveCount(0);
      await expect(group).toBeFocused();
      await expect(group).toBeInViewport();
    });
  }

  for (const level of ['the first level', 'a group'] as const) {
    test(`Escape closes it from ${level} and gives focus back to the Menu button`, async ({ page }) => {
      if (level === 'a group') {
        await groupsOf(page).nth(1).click();
        await expect(sheetOf(page).locator('.sm__back')).toBeFocused();
      }
      await page.keyboard.press('Escape');
      await expect(sheetOf(page)).toHaveCount(0);
      await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(menuButton(page)).toBeFocused();
    });
  }
});
