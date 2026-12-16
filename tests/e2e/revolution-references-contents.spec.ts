import { test, expect } from '@playwright/test';
import { references } from '../../apps/revolution-home/src/data/about';

/** The references on About and the contents list of an article on a phone (people.tsx, on-this-page.tsx). */

test.beforeEach(async ({ context }) => {
  // nothing here needs the network beyond the preview itself
  await context.route((url) => !/^(localhost|127\.0\.0\.1|wojciech\.io)$/.test(url.hostname), (route) => route.abort());
});

test('About shows every reference, word for word and in the order of the data', async ({ page }) => {
  await page.goto('/revolution/about.html');
  const cards = page.locator('#references .rf-card');
  await expect(cards).toHaveCount(references.length);
  expect(await cards.locator('blockquote').allTextContents()).toEqual(references.map((r) => `“${r.text}”`));
  expect(await cards.locator('b').allTextContents()).toEqual(references.map((r) => r.name));
  await expect(page.locator('#references .rf-ini')).toHaveCount(references.filter((r) => !r.img).length);
});

test('the count on the Home is the references About adds to it', async ({ page }) => {
  await page.goto('/revolution/?hero=a');
  const shown = await page.locator('.hs-person').count();
  await expect(page.locator('a[href$="about.html#references"]', { hasText: 'more people I worked with' })).toContainText(`${references.length - shown} more people`);
});

test('a phone gets the contents list above the article and it jumps to the section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/revolution/insight.html');
  const nav = page.getByRole('navigation', { name: 'On this page' });
  const button = nav.getByRole('button');
  const list = nav.getByRole('list');
  await expect(page.locator('.z-toc')).toBeHidden();
  await expect(list).toBeHidden();

  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  const last = list.getByRole('link').last();
  await last.click();
  await expect(list).toBeHidden();
  await expect(page.locator('#faq')).toBeInViewport();
  // the heading stands clear of the bar that stays under the menu
  await expect.poll(() => page.evaluate(() => document.getElementById('faq')!.getBoundingClientRect().top - document.querySelector('.otp')!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);

  await button.click();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(button).toBeFocused();
});

test('a wide screen keeps the list in the rail only', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/revolution/insight.html');
  await expect(page.locator('.z-toc')).toBeVisible();
  await expect(page.locator('.otp')).toBeHidden();
});
