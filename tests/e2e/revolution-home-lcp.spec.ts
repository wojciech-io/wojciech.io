import { test, expect } from '@playwright/test';

/**
 * The head of the new Home preloads the hero photo at high priority (a script, src/hero-test.ts) so the download starts before the
 * React bundle runs. A preload of a file the hero does not paint costs a high-priority download and
 * speeds up nothing, and the browser warns about it. The static part (the script, a file that exists)
 * is checked in src/__tests__/revolution-home-lcp.test.ts; this checks, in a browser, that the photo the
 * hero shows by default is the preloaded one.
 */
for (const h of ['a', 'c']) test(`version ${h}: the photo the hero paints is the one the head preloads`, async ({ page }) => {
  await page.goto(`/revolution/?hero=${h}`);
  const preload = await page.locator('link[rel="preload"][as="image"]').first().getAttribute('href');
  expect(preload, 'image preload in the head').toBeTruthy();
  // The photo is the first paint; on wide screens the video takes its place once it plays (.me.is-on hides
  // the img), so this checks that the photo loaded rather than that it is still on screen.
  const hero = page.locator('img[fetchpriority="high"]').first();
  await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  const painted = await hero.evaluate((img: HTMLImageElement) => new URL(img.currentSrc || img.src).pathname);
  expect(painted).toBe(new URL(preload!, page.url()).pathname);
});

test('version b shows no photo and downloads none', async ({ page }) => {
  const photos: string[] = [];
  page.on('request', (r) => { if (/\/h\/me[\w-]*\.webp/.test(r.url())) photos.push(r.url()); });
  await page.goto('/revolution/?hero=b');
  await expect(page.locator('#root .hb h1')).toBeVisible();
  await page.waitForTimeout(1000);
  expect(photos).toEqual([]);
});
