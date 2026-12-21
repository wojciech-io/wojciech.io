import { test, expect, type Page } from '@playwright/test';

// The header has to fit the screen in every language. Its items have fixed sizes and the labels differ in length, so a
// language that needs more room used to push the menu button past the right edge of a phone (the Polish one by 34 px at
// 390 px). The news pill (AI Wrapped with its Hot tag) is the one item that gives way: menu.css shows it only when the bar has
// room left for it.
// The Home is drawn by React and the other pages by Astro; both are checked, since both take the bar from src/lib/menu/.

const LANGUAGES = ['en', 'pl', 'de', 'dk', 'no', 'jp', 'it', 'es', 'ar'] as const;
const PAGES = ['', 'insights/'] as const; // the Home, then a page of the other half
// Narrow phone, small and common phone, large phone, tablet, where the full bar starts, where the long label starts, wide screens.
const WIDTHS = [360, 375, 390, 430, 768, 900, 1100, 1280, 1440] as const;

const pathOf = (lang: string, page: string) => `${lang === 'en' ? '/' : `/${lang}/`}${page}`;

async function barOf(page: Page) {
  return page.evaluate(() => {
    const bar = document.querySelector('#site-nav .nav__bar');
    if (!bar) throw new Error('no header bar on the page');
    const items = [...bar.children]
      .map((el) => ({ name: el.className.split(' ')[0], box: el.getBoundingClientRect() }))
      .filter((i) => i.box.width > 0);
    return {
      scrollWidth: document.documentElement.scrollWidth,
      items: items.map((i) => ({ name: i.name, left: Math.round(i.box.left * 10) / 10, right: Math.round(i.box.right * 10) / 10 })),
    };
  });
}

for (const lang of LANGUAGES) {
  for (const width of WIDTHS) {
    test(`${lang}: the header fits a ${width} px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const sub of PAGES) {
        const path = pathOf(lang, sub);
        await page.goto(path);
        await page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly); // React has taken over
        const { scrollWidth, items } = await barOf(page);
        const outside = items.filter((i) => i.left < -0.5 || i.right > width + 0.5);
        expect(outside, `${path} at ${width} px: items outside the screen`).toEqual([]);
        expect(scrollWidth, `${path} at ${width} px: the page scrolls sideways`).toBeLessThanOrEqual(width);
        if (width < 900) await expect(page.locator('#site-nav .nav__menu'), `${path} at ${width} px`).toBeInViewport({ ratio: 1 });
        // The pill, when it shows, stays inside its own cell, so it never runs under the search button next to it, and its words
        // stay on one line.
        const pill = await page.evaluate(() => {
          const el = document.querySelector('#site-nav .nav__news');
          const box = el?.getBoundingClientRect();
          const cell = document.querySelector('#site-nav .nav__news-box')?.getBoundingClientRect();
          if (!el || !box || !cell || box.width === 0) return null;
          const tallest = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().height));
          return { spill: Math.max(cell.left - box.left, box.right - cell.right), height: box.height, tallest };
        });
        if (pill) {
          expect(pill.spill, `${path} at ${width} px: the news pill spills out of its cell`).toBeLessThanOrEqual(0.5);
          expect(pill.height, `${path} at ${width} px: the news pill wraps onto a second line`).toBeLessThanOrEqual(33);
          expect(pill.tallest, `${path} at ${width} px: the words of the news pill wrap`).toBeLessThanOrEqual(24);
        }
      }
    });
  }
}

// The other way round: the rule that hides the pill must not hide it where it fits.
for (const lang of LANGUAGES) {
  test(`${lang}: the news pill is in the header of a wide screen, tag and long label`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(pathOf(lang, 'insights/'));
    await expect(page.locator('#site-nav .nav__news')).toBeVisible();
    await expect(page.locator('#site-nav .nav__news b')).toBeVisible();
    await expect(page.locator('#site-nav .nav__news-l')).toBeVisible();
  });
}

// A phone gets the pill too, tag in words and the name as "Wrapped", wherever its cell has the 113 px it needs. Where the
// button beside it is long (Spanish, Italian, Polish, Norwegian), the cell is narrower and the pill gives way.
for (const lang of LANGUAGES) {
  test(`${lang}: the news pill is in the header of a phone that has room for it`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    for (const sub of PAGES) {
      const path = pathOf(lang, sub);
      await page.goto(path);
      await page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly);
      const cell = await page.locator('#site-nav .nav__news-box').evaluate((el) => el.getBoundingClientRect().width);
      if (lang === 'en') expect(cell, `${path}: the cell of the pill`).toBeGreaterThanOrEqual(113);
      if (cell < 113) continue;
      await expect(page.locator('#site-nav .nav__news'), path).toBeVisible();
      await expect(page.locator('#site-nav .nav__news b'), path).toBeVisible();
      await expect(page.locator('#site-nav .nav__news-x'), path).toBeVisible();
    }
  });
}
