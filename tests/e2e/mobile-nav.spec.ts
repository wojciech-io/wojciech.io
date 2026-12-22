import { test, expect, type Page } from '@playwright/test';

// The phone menu, the same on the React pages and on the pages Astro renders (src/lib/menu/). A sheet under the bar with
// two levels: four large names first, then the links of one group.
const menuButton = (page: Page) => page.locator('header .nav__menu');
const sheetOf = (page: Page) => page.locator('#menu');
const groupsOf = (page: Page) => sheetOf(page).locator('.msh__one nav button');
const LINKS = { Solutions: 6, Work: 6, Insights: 8 };
const GROUPS = Object.keys(LINKS) as (keyof typeof LINKS)[];

for (const [half, path] of [['React', '/about/'], ['Astro', '/insights/']] as const) {
  test.describe(`Phone menu on a page of the ${half} half`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(path);
      await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(sheetOf(page)).toHaveCount(0);
      await expect(async () => {
        await menuButton(page).click();
        await expect(sheetOf(page)).toBeVisible({ timeout: 500 });
      }).toPass();
      await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    });

    test('opens as a dialog with three groups, About and Book a call', async ({ page }) => {
      const sheet = sheetOf(page);
      await expect(sheet).toHaveAttribute('role', 'dialog');
      await expect(sheet).toHaveAttribute('aria-label', 'Menu');
      await expect(groupsOf(page)).toHaveText(GROUPS);
      await expect(groupsOf(page).first()).toBeFocused();
      await expect(sheet.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about/');
      await expect(sheet.getByRole('link', { name: 'Book a call' })).toBeInViewport();
    });

    test('the first screen has a Search field, and under About what is hot, with its tag', async ({ page }) => {
      const sheet = sheetOf(page);
      await expect(sheet.getByRole('button', { name: 'Search' })).toBeVisible();
      const news = sheet.locator('.msh__news');
      await expect(news).toBeInViewport({ ratio: 1 });
      await expect(news).toHaveAttribute('href', '/wrapped/');
      await expect(news.locator('b')).toHaveText(/AI Wrapped\s+Hot/);
      await expect(news.locator('small')).toHaveText('How old are you with AI? One question, one picture');
      // under the last name of the list, and above the language and the theme
      const [about, row, util] = await Promise.all([sheet.getByRole('link', { name: 'About' }), news, sheet.locator('.msh__util')].map((l) => l.boundingBox()));
      expect(row!.y).toBeGreaterThan(about!.y + about!.height);
      expect(row!.y + row!.height).toBeLessThan(util!.y);
    });

    test('the news row leads to Wrapped and the menu closes', async ({ page }) => {
      await sheetOf(page).locator('.msh__news').click();
      await page.waitForURL(/\/wrapped\/$/);
      await expect(sheetOf(page)).toHaveCount(0);
    });

    test('Search closes the menu and opens the search', async ({ page }) => {
      await sheetOf(page).getByRole('button', { name: 'Search' }).click();
      await expect(sheetOf(page)).toHaveCount(0);
      const dialog = page.getByRole('dialog', { name: 'Search' });
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('input')).toBeFocused();
    });

    for (const [i, name] of GROUPS.entries()) {
      test(`a tap opens ${name} with its links, and Back returns to it`, async ({ page }) => {
        const level = sheetOf(page).locator('.msh__two:visible');
        await groupsOf(page).nth(i).click();
        await expect(level.getByRole('heading')).toHaveText(name);
        await expect(level.getByRole('button', { name: 'Back' })).toBeFocused();
        await expect(groupsOf(page).first()).toBeHidden();
        await expect(level.locator('.msh__list a')).toHaveCount(LINKS[name]);
        await expect(level.locator('.msh__list a').first()).toBeInViewport();
        await expect.poll(() => level.locator('img').first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

        await level.getByRole('button', { name: 'Back' }).click();
        await expect(level).toHaveCount(0);
        await expect(groupsOf(page).nth(i)).toBeFocused();
      });
    }

    test('lists the nine languages', async ({ page }) => {
      await sheetOf(page).getByRole('button', { name: 'Language' }).click();
      const links = sheetOf(page).locator('.msh__langs a');
      await expect(links).toHaveCount(9);
      await expect(links.nth(1)).toHaveText(/Polski/);
      await expect(links.nth(1)).toHaveAttribute('href', new RegExp(`/pl${path}$`));
    });

    test('changes the theme and stays open', async ({ page }) => {
      await sheetOf(page).getByRole('button', { name: 'Switch to dark mode' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(sheetOf(page).getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
    });

    test('the page behind does not scroll while it is open', async ({ page }) => {
      const lock = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
      expect(await lock()).toBe('hidden');
      await menuButton(page).click();
      await expect(sheetOf(page)).toHaveCount(0);
      expect(await lock()).not.toBe('hidden');
    });

    test('Tab stays in the bar and the menu', async ({ page }) => {
      for (let i = 0; i < 12; i += 1) {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => !!document.activeElement?.closest('#menu, #site-nav'))).toBe(true);
      }
    });

    for (const level of ['the first level', 'a group'] as const) {
      test(`Escape leaves ${level}`, async ({ page }) => {
        if (level === 'a group') {
          await groupsOf(page).nth(1).click();
          await page.keyboard.press('Escape');
          await expect(groupsOf(page).nth(1)).toBeFocused();
        }
        await page.keyboard.press('Escape');
        await expect(sheetOf(page)).toHaveCount(0);
        await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
        await expect(menuButton(page)).toBeFocused();
      });
    }

    test('a link leads to its page, with the menu closed', async ({ page }) => {
      await groupsOf(page).nth(1).click();
      await sheetOf(page).getByRole('link', { name: 'All cases' }).click();
      await page.waitForURL(/\/work\/$/);
      await expect(sheetOf(page)).toHaveCount(0);
      await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    });
  });
}
