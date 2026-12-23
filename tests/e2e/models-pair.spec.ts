import { expect, test } from '@playwright/test';
import { PAIRS } from '../../src/data/pairs';

// The pages of two models: nothing may push a phone sideways, and the prices in the coin picture stay clear of the coins.
test.describe('two models side by side', () => {
  test('no pair page scrolls sideways on a narrow phone', async ({ page }) => {
    for (const width of [320, 360]) {
      await page.setViewportSize({ width, height: 700 });
      for (const { slug } of PAIRS) {
        await page.goto(`/models/compare/${slug}/`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${slug} at ${width}`).toBeLessThanOrEqual(width);
      }
    }
  });

  test('the prices never touch the coins', async ({ page }) => {
    for (const lang of ['', '/ar']) for (const [width, height] of [[390, 844], [768, 1024], [900, 1100], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(`${lang}/models/compare/deepseek-v4-1-flash-vs-grok-4-7/`); await page.evaluate(() => document.fonts.ready);
      const gap = await page.evaluate(() => {
        const box = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
        const coins = [...document.querySelectorAll('.vs-hero .pa__coins i')].map((e) => e.getBoundingClientRect());
        return Math.min(...[...document.querySelectorAll('.vs-hero .pa__bill b')].flatMap((e) => { const t = box(e); return coins.map((c) => Math.max(c.left - t.right, t.left - c.right, c.top - t.bottom, t.top - c.bottom)); }));
      });
      expect(gap, `${lang || '/en'} at ${width}x${height}`).toBeGreaterThan(8);
    }
  });
});
