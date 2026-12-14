import { test, expect } from '@playwright/test';

/**
 * The shell of the new Home preloads the hero photo at high priority so the download starts before the
 * React bundle runs. A preload of a file the hero does not paint costs a high-priority download and
 * speeds up nothing, and the browser warns about it. The static part (one preload, a file that exists)
 * is checked in src/__tests__/revolution-home-lcp.test.ts; this checks, in a browser, that the photo the
 * hero shows by default is the preloaded one.
 */
test('the photo the hero paints is the one the shell preloads', async ({ page }) => {
  await page.goto('/revolution/');
  const preload = await page.locator('link[rel="preload"][as="image"]').first().getAttribute('href');
  expect(preload, 'image preload in the shell').toBeTruthy();
  const hero = page.locator('img[fetchpriority="high"]').first();
  await expect(hero).toBeVisible();
  const painted = await hero.evaluate((img: HTMLImageElement) => new URL(img.currentSrc || img.src).pathname);
  expect(painted).toBe(new URL(preload!, page.url()).pathname);
});
