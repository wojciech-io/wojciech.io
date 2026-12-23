import { expect, test } from '@playwright/test';
import { PAIRS } from '../../src/data/pairs';

// The pages of two models: nothing may push a phone sideways, and in the coin picture every price stays on its own coin.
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

  test('every price stays on its coin and the coins compare as the prices do', async ({ page }) => {
    for (const lang of ['', '/pl', '/ar']) for (const [width, height] of [[390, 844], [768, 1024], [900, 1100], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      for (const path of ['deepseek-v4-1-flash-vs-grok-4-7/', '']) {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(`${lang}/models/compare/${path}`); await page.evaluate(() => document.fonts.ready);
        const seen = await page.locator('.pa--coins').first().evaluate((art) => {
          const box = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
          const frame = art.getBoundingClientRect();
          const coins = [...art.querySelectorAll('.pa__c')].map((e) => { const c = e.getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2, r: c.width / 2, price: Number(e.querySelector('b')!.textContent!.replace(/[^\d.]/g, '')), text: [...e.querySelectorAll('b, span')].map(box).filter((t) => t.width) }; });
          const [big, small] = coins;
          return {
            apart: Math.hypot(big.x - small.x, big.y - small.y) - big.r - small.r,
            areas: (big.r / small.r) ** 2 / (big.price / small.price),
            /* the farthest corner of a text from the middle of its coin, as a share of the radius: the flat face ends at .89 */
            reach: Math.max(...coins.flatMap((c) => c.text.flatMap((t) => [t.left, t.right].flatMap((x) => [t.top, t.bottom].map((y) => Math.hypot(x - c.x, y - c.y) / c.r))))),
            inside: Math.min(...coins.flatMap((c) => c.text.map((t) => Math.min(t.left - frame.left, frame.right - t.right, frame.bottom - t.bottom)))),
          };
        });
        const where = `${lang || '/en'}/${path || 'tile'} at ${width}x${height}`;
        expect(seen.apart, `coins apart, ${where}`).toBeGreaterThan(0); expect(seen.areas, `areas, ${where}`).toBeCloseTo(1, 1);
        expect(seen.reach, `text on the coin, ${where}`).toBeLessThan(0.89); expect(seen.inside, `text in the frame, ${where}`).toBeGreaterThan(8);
      }
    }
  });
});
