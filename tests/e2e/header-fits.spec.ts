import { test, expect, type Page } from '@playwright/test';

// The header has to fit the screen in every language. Its items have fixed sizes and the labels differ in length, so a
// language that needs more room used to push the menu button past the right edge of a phone (the Polish one by 34 px at
// 390 px). The news pill is the one item that gives way: menu.css shows it only when the bar has room left for it.
// The Home is drawn by React and the other pages by Astro; both are checked, since both take the bar from src/lib/menu/.

const LANGUAGES = ['en', 'pl', 'de', 'dk', 'no', 'jp', 'it', 'es', 'ar'] as const;
const PAGES = ['', 'insights/'] as const; // the Home, then a page of the other half
// Narrow phone, common phone, large phone, tablet, where the full bar starts, where the long label starts, wide screen.
const WIDTHS = [360, 390, 430, 768, 900, 1100, 1280] as const;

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
        // The pill, when it shows, stays inside its own cell, so it never runs under the search button next to it.
        const spill = await page.evaluate(() => {
          const pill = document.querySelector('#site-nav .nav__news')?.getBoundingClientRect();
          const cell = document.querySelector('#site-nav .nav__news-box')?.getBoundingClientRect();
          return pill && cell && pill.width > 0 ? Math.max(cell.left - pill.left, pill.right - cell.right) : null;
        });
        if (spill !== null) expect(spill, `${path} at ${width} px: the news pill spills out of its cell`).toBeLessThanOrEqual(0.5);
      }
    });
  }
}

// The other way round: the rule that hides the pill must not hide it where it fits.
for (const lang of LANGUAGES) {
  test(`${lang}: the news pill is in the header of a wide screen`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(pathOf(lang, 'insights/'));
    await expect(page.locator('#site-nav .nav__news')).toBeVisible();
    await expect(page.locator('#site-nav .nav__news-l')).toBeVisible();
  });
}

// A phone gets the pill too, as a lime square and the short label, wherever its cell has the 102 px it needs. Where the
// button beside it is long (Spanish, Italian, Polish, Norwegian), the cell is narrower and the pill gives way.
for (const lang of LANGUAGES) {
  test(`${lang}: the news pill is in the header of a phone that has room for it`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    for (const sub of PAGES) {
      const path = pathOf(lang, sub);
      await page.goto(path);
      await page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly);
      const cell = await page.locator('#site-nav .nav__news-box').evaluate((el) => el.getBoundingClientRect().width);
      if (lang === 'en') expect(cell, `${path}: the cell of the pill`).toBeGreaterThanOrEqual(102);
      if (cell < 102) continue;
      await expect(page.locator('#site-nav .nav__news'), path).toBeVisible();
      await expect(page.locator('#site-nav .nav__news-s'), path).toBeVisible();
    }
  });
}
