import { expect, test } from '@playwright/test';

// /models/connect/: a key on the pad shows what that assistant needs, the keyboard moves between the keys, and the buttons copy.
test.describe('connect an assistant', () => {
  test('a key shows its own steps, and the address of the page remembers it', async ({ page }) => {
    await page.goto('/models/connect/'); const tabs = page.getByRole('tablist').getByRole('tab');
    await expect(tabs).toHaveCount(4); await expect(page.locator('#mc-p-openai')).toBeVisible();
    await tabs.nth(1).click(); await expect(page.locator('#mc-p-anthropic')).toBeVisible(); await expect(page.locator('#mc-p-openai')).toBeHidden(); expect(page.url()).toContain('#anthropic');
    await page.keyboard.press('ArrowRight'); await expect(tabs.nth(2)).toBeFocused(); await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('#mc-p-xai')).toBeVisible();
    await page.reload(); await expect(page.locator('#mc-p-xai')).toBeVisible();
  });

  test('copies the address, or the prompt for Gemini', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/models/connect/'); const read = () => page.evaluate(() => navigator.clipboard.readText());
    await page.locator('#mc-p-openai [data-copy]').click(); await expect(page.getByRole('status').filter({ hasText: 'Copied' })).toHaveCount(1); expect(await read()).toBe('https://wojciech.io/mcp');
    await page.getByRole('tab', { name: 'Gemini' }).click(); await page.locator('#mc-p-google [data-copy]').click(); await expect.poll(read).toContain('https://wojciech.io/models/');
  });

  for (const path of ['/models/connect/', '/de/models/connect/', '/ar/models/connect/']) for (const width of [390, 320]) {
    test(`${path} does not run off a screen ${width} pixels wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 }); await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  }
});
