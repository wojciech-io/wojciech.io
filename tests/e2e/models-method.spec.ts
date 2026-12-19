import { expect, test } from '@playwright/test';

// /models/method/: one explanation from the lists to the three picks. Every list is linked, the structured data cites
// every one of them, and nothing runs off the screen.
test.describe('how the picks are made', () => {
  test('links every list and cites every one in the structured data', async ({ page }) => {
    await page.goto('/models/method/');
    const linked = new Set(await page.locator('.mm-src__l a, .mm-src__via').evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).href)));
    const cited = await page.locator('script[type="application/ld+json"]').evaluateAll((l) => l.flatMap((s) => [JSON.parse(s.textContent || '[]')].flat()).find((x) => x['@type'] === 'TechArticle')?.citation ?? []);
    expect(linked.size).toBeGreaterThanOrEqual(2); expect(new Set(cited)).toEqual(linked);
    await expect(page.locator('.mm-win h2')).toHaveCount(6);
  });

  test('a key shows where it lands and the focus can be seen', async ({ page }) => {
    await page.goto('/models/method/');
    const link = page.locator('.mm-src__l a').nth(1); await link.focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await expect(link).toBeFocused();
    const ring = await link.evaluate((a) => { const s = getComputedStyle(a); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? 'outline' : s.boxShadow !== 'none' ? 'shadow' : ''; });
    expect(ring).not.toBe('');
    for (const sel of ['.mm-rule', '.mm-map__pick', '.mm-mk__track']) expect(await page.locator(sel).count(), sel).toBeGreaterThan(0);
  });

  for (const width of [390, 320]) {
    test(`nothing runs off a screen ${width} pixels wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 }); await page.goto('/models/method/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  }
});
