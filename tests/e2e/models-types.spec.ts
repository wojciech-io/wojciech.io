import { expect, test, type Page } from '@playwright/test';

// The four types of model: language, image, video and voice. A visitor looking for an image, video or voice model
// finds it by type, opens its own page with its maker and price, and compares it only with models of the same type.
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test.describe('models by type', () => {
  test('the all-models page has a section for each type, with the maker of every model', async ({ page }) => {
    await page.goto('/models/all/');
    for (const [id, name] of [['language', 'Language models'], ['image', 'Image models'], ['video', 'Video models'], ['voice', 'Voice models']]) {
      await expect(page.locator(`section#${id} h2`)).toContainText(name);
    }
    const video = page.locator('section#video');
    await expect(video.getByRole('link', { name: /Seedance 2\.5/ })).toHaveAttribute('href', '/models/seedance-2-5/');
    await expect(video).toContainText('ByteDance');
    await expect(page.locator('section#voice')).toContainText('ElevenLabs');
    await page.locator('.m-kinds').getByRole('link', { name: /Voice/ }).click();
    await expect(page).toHaveURL(/#voice$/);
    await noSideScroll(page);
  });

  test('a voice model has its own page with its maker and the price per million characters', async ({ page }) => {
    await page.goto('/models/eleven-v4/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eleven v4');
    await expect(page.locator('.m-one')).toContainText('Voice model by ElevenLabs');
    await expect(page.locator('.m-facts')).toContainText('$80');
    await expect(page.locator('.mk tr[aria-current="true"]')).toContainText('Eleven v4');
    await expect(page.locator('.mk tbody tr')).toHaveCount(10);
    await noSideScroll(page);
  });

  test('a video model says the list gives no price per second', async ({ page }) => {
    await page.goto('/models/seedance-2-5/');
    await expect(page.locator('.m-one')).toContainText('Video model by ByteDance');
    await expect(page.locator('.m-one')).toContainText('no price per second');
  });

  test('each type lists only its own models, a language model with its score and its price', async ({ page }) => {
    await page.goto('/models/all/');
    await expect(page.locator('section#image')).toContainText('Nano Banana 3');
    await expect(page.locator('section#image')).not.toContainText('Eleven v4');
    await expect(page.locator('section#language').getByRole('link', { name: /GPT-6\.3 Astra/ })).toHaveText(/GPT-6\.3 Astra\s*OpenAI\s*\d+\s*\$[\d.]+\s*\d+ min/);
  });

  test('the picker leaves the list and the comparison to their own pages', async ({ page }) => {
    await page.goto('/models/');
    await expect(page.locator('#types, [data-vs]')).toHaveCount(0);
    const more = page.locator('[data-hub]');
    for (const path of ['jobs', 'compare', 'all', 'method']) await expect(more.locator(`a[href^="/models/${path}/"]`).first()).toBeVisible();
    await noSideScroll(page);
  });
});
