import { test, expect, type Page } from '@playwright/test';

// The bar and its panels on wide screens, the same on the React pages and on the pages Astro renders (src/lib/menu/).
const group = (page: Page, name: string) => page.locator('header .nav__groups').getByRole('button', { name });
const panel = (page: Page, k: string) => page.locator(`#menu-${k}`);
const focused = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim());

test.beforeEach(({}, testInfo) => { test.skip(testInfo.project.name !== 'chromium-desktop', 'The panels open on wide screens only.'); });

for (const [half, path] of [['React', '/about/'], ['Astro', '/insights/']] as const) {
  test.describe(`Menu on a page of the ${half} half`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('load');
    });

    test('pointing opens a panel, changes it, and leaving closes it', async ({ page }) => {
      await group(page, 'Solutions').hover();
      await expect(panel(page, 'solutions')).toBeVisible();
      await group(page, 'Work').hover();
      await expect(panel(page, 'work')).toBeVisible();
      await expect(panel(page, 'solutions')).toBeHidden();
      await panel(page, 'work').getByRole('link', { name: 'SentiOne' }).hover();
      await page.waitForTimeout(400);
      await expect(panel(page, 'work')).toBeVisible();
      await page.mouse.move(700, 880);
      await expect(panel(page, 'work')).toBeHidden();
    });

    test('the picture follows the link in view', async ({ page }) => {
      await group(page, 'Insights').hover();
      const shown = panel(page, 'insights').locator('.mpn__art img.is-on');
      await expect(shown).toHaveAttribute('data-cover', 'score');
      await panel(page, 'insights').getByRole('link', { name: 'Stack' }).hover();
      await expect(shown).toHaveAttribute('data-cover', 'keys');
      await expect(shown).toHaveAttribute('src', /keys-light\.webp$/);
      await expect.poll(() => shown.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    });

    test('the pictures take the dark ground with the dark theme', async ({ page }) => {
      await page.getByRole('button', { name: 'Switch to dark mode' }).click();
      await group(page, 'Work').hover();
      await expect(panel(page, 'work').locator('.mpn__art img.is-on')).toHaveAttribute('src', /markets-dark\.webp$/);
    });

    test('a click opens, a second click closes, and so does a click outside', async ({ page }) => {
      const work = group(page, 'Work');
      await work.click();
      await expect(work).toHaveAttribute('aria-expanded', 'true');
      await page.waitForTimeout(300);
      await work.click();
      await expect(work).toHaveAttribute('aria-expanded', 'false');
      await page.mouse.move(700, 880);
      await work.focus();
      await page.keyboard.press('Enter');
      await expect(panel(page, 'work')).toBeVisible();
      await page.mouse.click(700, 880);
      await expect(panel(page, 'work')).toBeHidden();
    });

    test('Escape closes the panel and gives focus back to its button', async ({ page }) => {
      const work = group(page, 'Work');
      await work.focus();
      await page.keyboard.press('Enter');
      await panel(page, 'work').getByRole('link').first().focus();
      await page.keyboard.press('Escape');
      await expect(work).toHaveAttribute('aria-expanded', 'false');
      await expect(work).toBeFocused();
    });

    test('Tab goes through the panel and on to the next group, arrows move along the bar and down the links', async ({ page }) => {
      await group(page, 'Solutions').focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      expect(await focused(page)).toContain('Leads go cold');
      await page.keyboard.press('ArrowDown');
      expect(await focused(page)).toContain('Ad budget leaks');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Shift+Tab');
      expect(await focused(page)).toBe('Solutions');
      await page.keyboard.press('ArrowRight');
      expect(await focused(page)).toBe('Work');
      await expect(panel(page, 'work')).toBeVisible();
      const links = await panel(page, 'work').getByRole('link').count();
      for (let i = 0; i < links; i += 1) await page.keyboard.press('Tab');
      expect(await focused(page)).toBe('Woody');
      await page.keyboard.press('Tab');
      expect(await focused(page)).toBe('Insights');
      await expect(panel(page, 'work')).toBeHidden();
    });

    test('closed panels are out of the tab order', async ({ page }) => {
      await group(page, 'Solutions').focus();
      await page.keyboard.press('Tab');
      expect(await focused(page)).toBe('Work');
    });

    test('the search opens from the bar and with Ctrl+K, finds a page, and closes on Escape', async ({ page }) => {
      await page.getByRole('button', { name: 'Search' }).click();
      const dialog = page.getByRole('dialog', { name: 'Search' }), field = dialog.locator('input');
      await expect(field).toBeFocused();
      await field.fill('lead scoring');
      await expect(dialog.locator('a.pagefind-ui__result-link').first()).toBeVisible({ timeout: 10_000 });
      // Each result loads by itself, so the second can be on screen before the first. Down pressed in between focuses a link that
      // is no longer the first one a moment later.
      await expect(dialog.locator('.pagefind-ui__loading')).toHaveCount(0);
      await page.keyboard.press('ArrowDown');
      await expect(dialog.locator('a.pagefind-ui__result-link').first()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await page.keyboard.press('Control+k');
      await expect(field).toBeFocused();
    });
  });
}

test('both halves draw the same bar and the same panels', async ({ page }) => {
  const look = async (path: string) => {
    await page.goto(path);
    await page.waitForLoadState('load');
    await group(page, 'Solutions').hover();
    await expect(panel(page, 'solutions')).toBeVisible();
    await page.waitForTimeout(500);
    return page.evaluate(() => [...document.querySelectorAll('#site-nav :is(a, button, p, b, small, .mpn__art)')].filter((e) => e.getClientRects().length).map((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return [e.className || e.tagName, Math.round(r.x), Math.round(r.width), Math.round(r.height), s.fontSize, s.fontWeight, s.color].join(' ');
    }));
  };
  expect(await look('/insights/')).toEqual(await look('/about/'));
});
