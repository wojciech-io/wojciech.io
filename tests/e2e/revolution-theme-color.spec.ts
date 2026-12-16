import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

// The React shells ship two theme-color metas keyed to the system scheme. When the reader picks the other
// theme (toggle, or a choice saved from an earlier visit), the browser bar must follow the page, not the system.
// --paper of each theme, from the token file (first value is light, the dark override comes second).
const papers = [...readFileSync(new URL('../../apps/revolution-home/src/tokens.css', import.meta.url), 'utf8').matchAll(/--paper:\s*(#[0-9A-Fa-f]{3,6})/g)].map((m) => m[1].toUpperCase());
const [LIGHT, DARK] = papers.map((c) => (/^#[0-9A-F]{3}$/.test(c) ? `#${[...c.slice(1)].map((x) => x + x).join('')}` : c));
// The CSS minifier may shorten #FFFFFF to #FFF; both are the same colour, so compare the long form.
const long = (c: string) => (/^#[0-9A-F]{3}$/.test(c) ? `#${[...c.slice(1)].map((x) => x + x).join('')}` : c);
const colours = async (page: Page) => (await page.$$eval('meta[name="theme-color"]', (ms) => ms.map((m) => (m as HTMLMetaElement).content.trim().toUpperCase()))).map(long);

test('theme-color follows the theme toggle and the saved choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/revolution/');
  const toggle = page.locator('header .nav__theme');
  test.skip(!(await toggle.isVisible()), 'no theme toggle on this viewport');
  await expect.poll(() => colours(page)).toEqual([LIGHT, LIGHT]);

  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => colours(page)).toEqual([DARK, DARK]);

  await page.reload();
  await expect.poll(() => colours(page)).toEqual([DARK, DARK]);

  await page.locator('header .nav__theme').click();
  await expect.poll(() => colours(page)).toEqual([LIGHT, LIGHT]);
});

// The crossfade holds the new theme back until the browser has painted the old page. On a slow phone that can freeze
// the page for seconds after the tap, so a phone switches at once.
test('a phone switches the theme at once, without a crossfade', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/revolution/');
  const after = await page.evaluate(() => {
    let fades = 0;
    Object.assign(document, { startViewTransition: () => { fades += 1; } });
    document.querySelector<HTMLElement>('header .nav__theme')!.click();
    return { fades, theme: document.documentElement.dataset.theme };
  });
  expect(after).toEqual({ fades: 0, theme: 'dark' });
});
