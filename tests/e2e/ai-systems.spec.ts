import { expect, test } from '@playwright/test';

test.describe('AI Systems', () => {
  for (const path of ['/ai-systems/', '/ar/ai-systems/', '/pl/ai-systems/', '/jp/ai-systems/']) {
    test(`${path}: the four apps are cards that open their demos`, async ({ page }) => {
      await page.goto(path);
      const box = page.locator('.apc');
      await box.scrollIntoViewIfNeeded();
      const cards = box.locator('.apc-t');
      await expect(cards).toHaveCount(4);
      const links = box.locator('.apc-t__go');
      for (const [i, app] of ['relora', 'spendra', 'dacapo', 'woody'].entries()) await expect(links.nth(i)).toHaveAttribute('href', `/revolution/demos/${app}/`);
      await expect(box.getByRole('tab')).toHaveCount(0);
      // the page never scrolls sideways, also where the cards are a row to swipe
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test('the keyboard brings a card forward and the others dim', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the cards dim only where there is a pointer that hovers');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/ai-systems/');
    const cards = page.locator('.apc-t');
    await cards.nth(1).locator('.apc-t__go').focus();
    await expect(cards.nth(1)).toHaveCSS('opacity', '1');
    await expect(cards.nth(0)).toHaveCSS('opacity', '0.5');
  });

  test('with less motion there is no film, with motion it leaves after one round', async ({ page }) => {
    const film = page.locator('[data-arches] video');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-systems/');
    await page.waitForLoadState('load');
    await expect(film).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const asked = page.waitForRequest(/ai-systems\/arches\.(webm|mp4)/);
    await page.reload();
    await asked;
    await expect(film).toHaveCount(0, { timeout: 10_000 });
    await expect(page.locator('[data-arches] img')).toBeVisible();
  });
});
