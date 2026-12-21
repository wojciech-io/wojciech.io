import { test, expect, type Page } from '@playwright/test';

// The header has to fit the screen in every language. Its items have fixed sizes and the labels differ in length, so a
// language that needs more room used to push the menu button past the right edge of a phone (the Polish one by 34 px at
// 390 px). The news pill (AI Wrapped with its Hot tag) is the one item that gives way: menu.css shows it only when the bar has
// room left for it. On a phone narrower than 560 px Search is not in the bar at all, so the pill has room in most languages, and
// the first screen of the menu carries the same news as a row, so it is one tap away in every language and at every width.
// The Home is drawn by React and the other pages by Astro; both are checked, since both take the bar from src/lib/menu/.

const LANGUAGES = ['en', 'pl', 'de', 'dk', 'no', 'jp', 'it', 'es', 'ar'] as const;
const PAGES = ['', 'insights/'] as const; // the Home, then a page of the other half
// Smallest phone, narrow and common phones, large phones, tablet, where the full bar starts, where the long label starts, wide screens.
const WIDTHS = [320, 360, 375, 390, 412, 430, 768, 900, 1100, 1280, 1440] as const;
// The cell of the pill, in px, from which menu.css shows each state of it (the container queries in menu.css): the bare name "Wrapped"
// without an outline, the hook ("Your AI age?") without an outline, the hook in an outlined pill, the long label.
const COMPACT = 102, HOOK = 126, OUTLINED = 172, LONG = 386;
const stateAt = (cell: number) => (cell >= LONG ? 'nav__news-l' : cell >= HOOK ? 'nav__news-s' : 'nav__news-x');
// a cell within half a pixel of a threshold may land on either side of it
const nearEdge = (cell: number) => [COMPACT, HOOK, OUTLINED, LONG].some((t) => Math.abs(cell - t) < 0.5);

const pathOf = (lang: string, page: string) => `${lang === 'en' ? '/' : `/${lang}/`}${page}`;
const ready = (page: Page) => page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly); // React has taken over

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
        await ready(page);
        const { scrollWidth, items } = await barOf(page);
        const outside = items.filter((i) => i.left < -0.5 || i.right > width + 0.5);
        expect(outside, `${path} at ${width} px: items outside the screen`).toEqual([]);
        expect(scrollWidth, `${path} at ${width} px: the page scrolls sideways`).toBeLessThanOrEqual(width);
        if (width < 900) await expect(page.locator('#site-nav .nav__menu'), `${path} at ${width} px`).toBeInViewport({ ratio: 1 });
        // The booking button stays on every screen, whole and unshortened.
        const book = await page.locator('#site-nav .nav__cta').evaluate((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, height: r.height, wrapped: el.scrollWidth > el.clientWidth + 1 }; });
        expect(book.left, `${path} at ${width} px: the booking button is off the left edge`).toBeGreaterThanOrEqual(-0.5);
        expect(book.right, `${path} at ${width} px: the booking button is off the right edge`).toBeLessThanOrEqual(width + 0.5);
        expect(book.height, `${path} at ${width} px: the booking button wraps`).toBeLessThanOrEqual(44);
        expect(book.wrapped, `${path} at ${width} px: the booking label is cut`).toBe(false);
        // The pill, when it shows, stays inside its own cell, so it never runs under the booking button next to it, and its words
        // stay on one line.
        const pill = await page.evaluate(() => {
          const el = document.querySelector('#site-nav .nav__news');
          const box = el?.getBoundingClientRect();
          const cell = document.querySelector('#site-nav .nav__news-box')?.getBoundingClientRect();
          if (!el || !box || !cell || box.width === 0) return null;
          const tallest = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().height));
          const shown = ['l', 's', 'x'].find((k) => getComputedStyle(el.querySelector(`.nav__news-${k}`)!).display !== 'none');
          return { spill: Math.max(cell.left - box.left, box.right - cell.right), height: box.height, tallest, cellWidth: cell.width, pillWidth: box.width, offset: box.left - cell.left, shown };
        });
        if (pill) {
          expect(pill.spill, `${path} at ${width} px: the news pill spills out of its cell (cell ${pill.cellWidth}, pill ${pill.pillWidth}, offset ${pill.offset}, label ${pill.shown})`).toBeLessThanOrEqual(0.5);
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

// A phone gets the pill too, tag in words and the hook or the bare name "Wrapped", wherever its cell has the room it needs. Search is not in the
// bar there, so from 390 px every language has that room, the Spanish one included (its button is the widest, 158 px). At 360 and
// 375 px the Spanish cell is the one that falls short, and the pill gives way instead of running under the button; the row on the
// first screen of the menu (below) is what every language has at every width.
for (const lang of LANGUAGES) {
  for (const width of [360, 375, 390, 412, 430]) {
    test(`${lang}: the news pill is in the header of a ${width} px phone that has room for it`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const sub of PAGES) {
        const path = pathOf(lang, sub);
        await page.goto(path);
        await ready(page);
        await expect(page.locator('#site-nav .nav__search'), `${path}: the bar of a narrow phone has no Search button`).toBeHidden();
        const cell = await page.locator('#site-nav .nav__news-box').evaluate((el) => el.getBoundingClientRect().width);
        if (width >= 390) expect(cell, `${path} at ${width} px: the cell of the pill`).toBeGreaterThanOrEqual(COMPACT);
        if (lang === 'en' || lang === 'jp' || lang === 'ar') expect(cell, `${path} at ${width} px: the cell of the pill`).toBeGreaterThanOrEqual(COMPACT);
        if (cell < COMPACT) {
          await expect(page.locator('#site-nav .nav__news'), `${path} at ${width} px, cell ${cell}: the pill has no room and is hidden`).toBeHidden();
          continue;
        }
        await expect(page.locator('#site-nav .nav__news'), path).toBeVisible();
        await expect(page.locator('#site-nav .nav__news b'), path).toBeVisible();
        // one label at a time: the long one, the hook, or the bare name, by the room the cell has
        if (!nearEdge(cell)) {
          const shown = await page.locator('#site-nav .nav__news > span').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.className));
          expect(shown, `${path} at ${width} px, cell ${cell}: the label of the pill`).toEqual([stateAt(cell)]);
          const outlined = await page.locator('#site-nav .nav__news').evaluate((el) => getComputedStyle(el).borderTopColor !== 'rgba(0, 0, 0, 0)');
          expect(outlined, `${path} at ${width} px, cell ${cell}: the outline of the pill`).toBe(cell >= OUTLINED);
        }
        // the one lime mark of the pill is its tag: no outline, no second fill
        const look = await page.locator('#site-nav .nav__news').evaluate((el) => {
          const tag = el.querySelector('b')!, own = getComputedStyle(el);
          return { tag: getComputedStyle(tag).backgroundColor, fill: own.backgroundColor };
        });
        expect(look.tag, `${path} at ${width} px: the tag is lime`).toBe('rgb(210, 255, 0)');
        expect(look.fill, `${path} at ${width} px: the pill has no fill of its own`).toBe('rgba(0, 0, 0, 0)');
      }
    });
  }
}

// The first screen of the phone menu: a Search field, and under About the news row. Wrapped is there in all nine languages at every
// phone width, whether or not the bar had room for the pill.
for (const lang of LANGUAGES) {
  for (const width of [320, 360, 375, 390, 430]) {
    test(`${lang}: the first screen of the menu shows Wrapped, readable, at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const sub of PAGES) {
        const path = pathOf(lang, sub);
        await page.goto(path);
        await ready(page);
        await expect(async () => {
          await page.locator('#site-nav .nav__menu').click();
          await expect(page.locator('#menu')).toBeVisible({ timeout: 500 });
        }).toPass();
        const row = page.locator('#menu .msh__news');
        await expect(row, `${path} at ${width} px`).toBeVisible();
        await expect(row, `${path} at ${width} px: the row is in view without scrolling`).toBeInViewport({ ratio: 1 });
        await expect(row.locator('b .nav__tag'), `${path}: the Hot tag`).toBeVisible();
        await expect(row.locator('small'), `${path}: the description`).toBeVisible();
        // The Insights page of Danish, Norwegian and Japanese is the English one (a redirect or a rewrite, depending on the server),
        // so the language of the page itself counts, not the one in the address.
        const code = (await page.evaluate(() => document.documentElement.lang)).slice(0, 2).toLowerCase();
        const here = ({ pl: '/pl', de: '/de', da: '/dk', nb: '/no', no: '/no', ja: '/jp', it: '/it', es: '/es', ar: '/ar' } as Record<string, string>)[code] ?? '';
        await expect(row, `${path}: the link goes to the page of the language`).toHaveAttribute('href', new RegExp(`^${here}/wrapped/$`));
        const m = await row.evaluate((el) => {
          const r = el.getBoundingClientRect(), name = el.querySelector('b')!, small = el.querySelector('small')!, tag = el.querySelector('.nav__tag')!;
          const lineOf = (e: Element) => parseFloat(getComputedStyle(e).lineHeight);
          return {
            left: r.left, right: r.right, height: r.height,
            cut: [el, name, small].some((e) => e.scrollWidth > e.clientWidth + 1),
            nameLines: Math.round(name.getBoundingClientRect().height / lineOf(name)),
            descLines: Math.round(small.getBoundingClientRect().height / lineOf(small)),
            tagInside: tag.getBoundingClientRect().right <= r.right + 0.5 && tag.getBoundingClientRect().left >= r.left - 0.5,
            // the tag follows the name, on the side where a line ends: the left in Arabic, the right otherwise
            tagAfterName: (() => {
              const text = document.createRange(); text.selectNodeContents(name.firstChild!);
              const words = text.getBoundingClientRect(), chip = tag.getBoundingClientRect();
              return getComputedStyle(el).direction === 'rtl' ? chip.right <= words.left + 6 : chip.left >= words.right - 6;
            })(),
          };
        });
        expect(m.height, `${path} at ${width} px: a tap target of at least 44 px`).toBeGreaterThanOrEqual(44);
        expect(m.left, `${path} at ${width} px: the row is off the left edge`).toBeGreaterThanOrEqual(0);
        expect(m.right, `${path} at ${width} px: the row is off the right edge`).toBeLessThanOrEqual(width);
        expect(m.cut, `${path} at ${width} px: a word of the row is cut`).toBe(false);
        expect(m.nameLines, `${path} at ${width} px: the name wraps`).toBe(1);
        expect(m.descLines, `${path} at ${width} px: the description takes more than two lines`).toBeLessThanOrEqual(2);
        expect(m.tagInside, `${path} at ${width} px: the tag leaves the row`).toBe(true);
        expect(m.tagAfterName, `${path} at ${width} px: the tag follows the name`).toBe(true);
        await expect(page.locator('#menu .msh__search'), `${path} at ${width} px`).toBeVisible();
      }
    });
  }
}

// A phone from 560 px keeps Search in the bar, and the menu then has no second one.
for (const lang of ['en', 'ar'] as const) {
  test(`${lang}: Search is in the bar from 560 px, and in the menu below it`, async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 800 });
    await page.goto(pathOf(lang, 'insights/'));
    await expect(page.locator('#site-nav .nav__search')).toBeVisible();
    await page.locator('#site-nav .nav__menu').click();
    await expect(page.locator('#menu .msh__news')).toBeVisible();
    await expect(page.locator('#menu .msh__search')).toBeHidden();
  });
}
