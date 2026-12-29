import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`every maker key on /compare/ opens its own models (${width})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await page.goto('/compare/');
    const keys = page.locator('.cmp-key input');
    const count = await keys.count();
    expect(count).toBeGreaterThan(1);
    for (let i = 0; i < count; i++) {
      await keys.nth(i).check({ force: true });
      await expect(page.locator('.cmp-of:visible')).toHaveCount(1);
      const panel = page.locator('.cmp-of').nth(i);
      await expect(panel).toBeVisible();
      await expect(panel.locator('a[href*="/insights/"]').first()).toBeVisible();
      // Its own models are lit, and a name fits its column, also on the lowest score.
      expect(await panel.locator('.cmp-cols .on').count()).toBeGreaterThan(0);
      const spill = await panel.evaluate((el) => [...el.querySelectorAll('.cmp-cols .on')].filter((c) => {
        const text = [...c.querySelectorAll('b, span')].map((n) => n.getBoundingClientRect()).filter((r) => r.width);
        const mark = c.querySelector('svg')!.getBoundingClientRect(), box = c.getBoundingClientRect();
        return text.some((r) => r.bottom > mark.top || r.right > box.right + 1 || r.left < box.left - 1);
      }).length);
      expect(spill).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
}

test('the maker keys work from the keyboard', async ({ page }) => {
  await page.goto('/compare/');
  const keys = page.locator('.cmp-key input');
  await keys.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(keys.nth(1)).toBeChecked();
  await expect(page.locator('.cmp-of').nth(1)).toBeVisible();
});
