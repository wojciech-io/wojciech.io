import { test, expect } from '@playwright/test';

for (const width of [320, 390, 1440]) {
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
      // No score runs out of its row, also on the lowest one.
      const lines = panel.locator('.cmp-line');
      expect(await lines.count()).toBeGreaterThan(0);
      const spill = await panel.evaluate((el) => [...el.querySelectorAll('.cmp-line b')].filter((n) => {
        const r = n.getBoundingClientRect(), box = n.closest('li')!.getBoundingClientRect();
        return r.right > box.right + 1 || r.left < box.left - 1;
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

test('a tap opens a maker, and without JavaScript every comparison link is in the page', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/compare/');
  await page.locator('.cmp-key').nth(1).tap();
  await expect(page.locator('.cmp-of').nth(1)).toBeVisible();
  await expect(page.locator('.cmp-of').first()).toBeHidden();
  // The table below lists every comparison; the panels hold each of them too, or the block of replaced models does.
  const inBlocks = await page.locator('.cmp-of a, .cmp-past a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  const rows = await page.locator('.cmp-tab a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(rows.length).toBeGreaterThan(5);
  expect(rows.filter((href) => !inBlocks.includes(href))).toEqual([]);
  await context.close();
});
