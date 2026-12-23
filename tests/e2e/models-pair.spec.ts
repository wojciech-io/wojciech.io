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

  test('the prices and their labels never touch the coins', async ({ page }) => {
    for (const lang of ['', '/pl', '/ar']) for (const [width, height] of [[390, 844], [768, 1024], [900, 1100], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      for (const path of ['deepseek-v4-1-flash-vs-grok-4-7/', '']) {
        await page.goto(`${lang}/models/compare/${path}`); await page.evaluate(() => document.fonts.ready);
        const gap = await page.locator('.pa--coins').first().evaluate((art) => {
          const box = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
          const coins = [...art.querySelectorAll('.pa__coins i')].map((e) => e.getBoundingClientRect());
          return Math.min(...[...art.querySelectorAll('.pa__bill :is(b, span)')].flatMap((e) => { const t = box(e); return coins.map((c) => Math.max(c.left - t.right, t.left - c.right, c.top - t.bottom, t.top - c.bottom)); }));
        });
        expect(gap, `${lang || '/en'}/${path || 'tile'} at ${width}x${height}`).toBeGreaterThan(path ? 8 : 3);
      }
    }
  });
});
