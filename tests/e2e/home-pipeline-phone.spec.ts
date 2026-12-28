import { test, expect } from '@playwright/test';

/**
 * The pipeline on the Home follows the scroll on a phone: the scattered tools first, then one window that fills step by
 * step. With reduced motion it used to open on the finished state, so "before" was never seen.
 */
for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`the pipeline shows before and after while scrolling (motion: ${reducedMotion})`, async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 760 });
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly); // React has taken over
    const to = (part: number) => page.evaluate((p) => {
      const r = document.querySelector('#system')!.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + p * (r.height - innerHeight), behavior: 'instant' });
    }, part);
    const heads = page.locator('#system .pq__h');
    const steps = page.locator('#system .pq__log > li.in');

    await to(0);
    await expect(heads.nth(0)).toHaveCSS('opacity', '1');
    await expect(heads.nth(1)).toHaveCSS('opacity', '0');
    await expect(page.locator('#system .pq__chaos')).toHaveCSS('opacity', '1');

    await to(0.55);
    await expect(heads.nth(1)).toHaveCSS('opacity', '1');
    const half = await steps.count();
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(6);

    await to(0.9);
    await expect(page.locator('#system .pq__done')).toHaveClass(/\bin\b/);

    await to(0);
    await expect(heads.nth(0)).toHaveCSS('opacity', '1');
  });
}

test('a browser that darkens light pages leaves the light theme alone', async ({ page }) => {
  // both halves of the site: the React Home and an Astro page
  for (const path of ['/', '/insights/']) {
    const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme.split(' ').sort().join(' '));
    await page.goto(path);
    await page.evaluate(() => localStorage.setItem('ws-theme', 'light'));
    await page.reload();
    expect(await scheme(), path).toBe('light only');
    await page.evaluate(() => localStorage.setItem('ws-theme', 'dark'));
    await page.reload();
    expect(await scheme(), path).toBe('dark');
  }
});
