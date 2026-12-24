import { expect, test } from '@playwright/test';

// /models/jobs/: one table of every model against every job. It sorts, filters and hands ticked models to the comparison.
test.describe('models by job', () => {
  const open = async (page: import('@playwright/test').Page) => { await page.goto('/models/jobs/'); await expect(page.locator('[data-jobs][data-ready]')).toBeAttached(); };
  const rows = (page: import('@playwright/test').Page) => page.locator('[data-grid] tbody tr:not([hidden])');
  // A phone folds the jobs into groups and the makers behind "More makers": open both where they show.
  const unfold = async (page: import('@playwright/test').Page, name: string) => { const b = page.locator('[data-jobs]').getByRole('button', { name, exact: true }); if (await b.isVisible()) await b.click(); };

  test('a pressed column sorts the models by that job', async ({ page }) => {
    await open(page); await unfold(page, 'Work'); await page.getByRole('button', { name: 'Slides', exact: true }).click();
    const pts = await rows(page).locator('td[data-j="slides"]').evaluateAll((l) => l.slice(0, 5).map((c) => Number((c as HTMLElement).dataset.p)));
    expect(pts).toEqual([...pts].sort((a, b) => b - a)); expect(pts[0]).toBeGreaterThanOrEqual(98);
    await expect(page.locator('[data-grid] th[aria-sort]')).toHaveCount(1);
  });

  test('the makers and open weights narrow the table, and Everything brings it back', async ({ page }) => {
    await open(page); const all = await rows(page).count(); expect(all).toBeGreaterThan(20);
    await page.getByRole('button', { name: 'Claude', exact: true }).click();
    expect(new Set(await rows(page).evaluateAll((l) => l.map((r) => (r as HTMLElement).dataset.maker)))).toEqual(new Set(['anthropic']));
    await unfold(page, 'More makers'); await page.getByRole('button', { name: 'DeepSeek', exact: true }).click(); await page.getByRole('button', { name: /^Open weights/ }).click();
    expect(new Set(await rows(page).evaluateAll((l) => l.map((r) => (r as HTMLElement).dataset.maker)))).toEqual(new Set(['deepseek']));
    await page.getByRole('button', { name: 'Everything', exact: true }).click(); await expect(rows(page)).toHaveCount(all);
  });

  test('two ticked models open the comparison', async ({ page }) => {
    await open(page); const boxes = page.locator('[data-grid] [data-tick]'); const slugs = [await boxes.nth(0).inputValue(), await boxes.nth(1).inputValue()];
    await boxes.nth(0).check(); await boxes.nth(1).check();
    const go = page.getByRole('link', { name: 'Compare these two' }); await expect(go).toHaveAttribute('href', `/models/compare/?m=${slugs.join(',')}`);
    await boxes.nth(2).check(); await expect(boxes.nth(3)).toBeDisabled();
  });

  test('a phone shows one group of jobs at a time and nothing runs off the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); await open(page);
    await expect(page.locator('[data-grid] thead th[data-j="slides"]')).toBeHidden();
    await page.getByRole('button', { name: 'Work', exact: true }).click(); await expect(page.locator('[data-grid] thead th[data-j="slides"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});
