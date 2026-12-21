import { test, expect } from '@playwright/test';
import { references } from '../../apps/revolution-home/src/data/about';

/** The references on About (people.tsx) and the contents list of an article (src/components/article/ArticleToc.astro). */

test.beforeEach(async ({ context }) => {
  // nothing here needs the network beyond the site itself
  await context.route((url) => !/^(localhost|127\.0\.0\.1|wojciech\.io)$/.test(url.hostname), (route) => route.abort());
});

test('About shows every reference, word for word and in the order of the data', async ({ page }) => {
  await page.goto('/about/');
  const said = page.locator('#references .rf-say');
  await expect(said).toHaveCount(references.length);
  expect(await said.locator('blockquote').allTextContents()).toEqual(references.map((r) => `“${r.text}”`));
  expect(await said.locator('figcaption b').allTextContents()).toEqual(references.map((r) => r.name));
  // initials stand in for a missing photo, on the stage and on the wall
  const faces = page.locator('#references .rf-wall button');
  expect(await faces.locator('> span:last-child').allTextContents()).toEqual(references.map((r) => r.name));
  await expect(faces.locator('.rf-ini')).toHaveCount(references.filter((r) => !r.img).length);
  await expect(said.locator('.rf-ini')).toHaveCount(references.filter((r) => !r.img).length);
});

test('a face on the wall brings its words to the stage', async ({ page }) => {
  await page.goto('/about/');
  const last = references.length - 1;
  const face = page.locator('#references .rf-wall button').nth(last);
  await face.scrollIntoViewIfNeeded();
  await face.click();
  await expect(face).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#references .rf-say.is-on')).toHaveCount(1);
  await expect(page.locator('#references .rf-say').nth(last)).toHaveClass(/is-on/);
  await expect(page.locator('#references .rf-say').nth(last).locator('blockquote')).toBeVisible();
});

test('the count on the Home is the references About adds to it', async ({ page }) => {
  await page.goto('/?hero=a');
  // the third card (.hs-person--more) is the count itself, not a person with a quote
  const shown = await page.locator('figure.hs-person').count();
  await expect(page.locator('a[href="/about/#references"]', { hasText: 'more people I worked with' })).toContainText(`${references.length - shown} more people`);
});

const ARTICLE = '/insights/lead-scoring-that-survives-sales/';

test('a phone gets a closed contents list above the article and it jumps to the section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(ARTICLE);
  const toc = page.locator('details[data-toc]');
  const list = toc.getByRole('list');
  await expect(toc.locator('summary')).toBeVisible();
  await expect(list).toBeHidden();

  await toc.locator('summary').click();
  await expect(list).toBeVisible();
  const last = list.getByRole('link').last();
  const id = (await last.getAttribute('href'))!.slice(1);
  await last.click();
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  // the heading stands clear of the menu that stays at the top
  await expect.poll(() => page.evaluate((h) => {
    const bar = document.querySelector('header')!;
    const covers = /fixed|sticky/.test(getComputedStyle(bar).position) ? bar.getBoundingClientRect().bottom : 0;
    return document.getElementById(h)!.getBoundingClientRect().top - covers;
  }, id)).toBeGreaterThanOrEqual(0);
});

test('a wide screen shows the contents list beside the text', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ARTICLE);
  const links = page.locator('nav[data-toc-rail]').getByRole('link');
  await expect(links.first()).toBeVisible();
  // every entry leads to a heading of the article
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) await expect(page.locator(`[id="${href.slice(1)}"]`)).toHaveCount(1);
});
