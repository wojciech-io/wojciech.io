import { test, expect } from '@playwright/test';

/**
 * The edges of a phone screen. Safari on iPhone shows what lies above the page behind the clock and paints the strip behind
 * its address bar in the colour of the body: the hidden skip link came through as a lime blot, and the dark footer ended on
 * a white band. One React page and one Astro page, they have their own stylesheets.
 */
const PATHS = ['/pl/', '/pl/insights/'];
const bodyColour = () => getComputedStyle(document.body).backgroundColor;

test.use({ viewport: { width: 390, height: 760 } });

test('the skip link is transparent until it has the focus', async ({ page }) => {
  await page.goto(PATHS[0]);
  const skip = page.locator('a.skip');
  await expect(skip).toHaveCSS('opacity', '0');
  await skip.evaluate((a: HTMLElement) => a.focus({ focusVisible: true } as FocusOptions));
  await expect(skip).toHaveCSS('opacity', '1');
});

for (const path of PATHS) {
  test(`the page takes the colour of the footer at its end only (${path})`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ws-theme', 'light'));
    await page.goto(path);
    test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline', 'scroll()'))), 'needs scroll timelines');
    expect(await page.evaluate(bodyColour)).toBe('rgb(255, 255, 255)');
    await expect.poll(() => page.evaluate(() => {
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      return getComputedStyle(document.body).backgroundColor;
    })).toBe('rgb(14, 14, 15)');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(bodyColour)).toBe('rgb(255, 255, 255)');
  });

  test(`the way back up stands in the row of social marks (${path})`, async ({ page }) => {
    await page.goto(path);
    const up = page.locator('.pf__up');
    await expect(up).toHaveAccessibleName(/\p{L}/u);
    // measured again until it holds: React puts its own footer in place of the static one just after the load
    await expect.poll(() => page.evaluate(() => {
      const [a, b] = ['.pf__up', '.pf__socs'].map((s) => document.querySelector(s)!.getBoundingClientRect());
      return { sameRow: Math.abs(a.top + a.height / 2 - (b.top + b.height / 2)) < 2, after: a.left >= b.right, inside: a.right <= innerWidth };
    })).toEqual({ sameRow: true, after: true, inside: true });
  });
}
