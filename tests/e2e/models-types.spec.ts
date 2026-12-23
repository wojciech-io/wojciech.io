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
    await expect(page.locator('section#language').getByRole('link', { name: /GPT-6\.3 Astra/ })).toHaveText(/\d+ points, \$[\d.]+ a task/);
  });

  test('the picker leaves the list and the comparison to their own pages', async ({ page }) => {
    await page.goto('/models/');
    await expect(page.locator('#types, [data-vs]')).toHaveCount(0);
    const more = page.locator('.m-story');
    for (const path of ['jobs', 'compare', 'all', 'method']) await expect(more.locator(`a[href="/models/${path}/"]`)).toBeVisible();
    await noSideScroll(page);
  });

  test('the story changes its film with the page it speaks about, and holds still for less motion', async ({ page }) => {
    const films = page.locator('[data-story] [data-scene]');
    const show = (i: number) => page.locator('[data-step]').nth(i).evaluate((el) => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - window.innerHeight * 0.4, behavior: 'instant' }));
    const seen = () => films.evaluateAll((all) => all.map((f) => Number(getComputedStyle(f).opacity)));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/models/');
    for (const [i, want] of [[1, [1, 1, 0, 0]], [2, [1, 1, 1, 0]], [3, [1, 1, 1, 1]]] as const) { await show(i); await expect.poll(seen).toEqual(want); }
    expect(await films.evaluateAll((all) => all.every((f) => (f as HTMLVideoElement).paused))).toBe(true);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    await show(2);
    await expect.poll(() => films.evaluateAll((all) => all.map((f) => !(f as HTMLVideoElement).paused))).toEqual([false, false, true, false]);
  });
});

test.describe('comparing models of one type', () => {
  const ready = async (page: Page, q: string) => { await page.goto(`/models/compare/${q}`); await expect(page.locator('[data-cx] [data-mx][data-ready]')).toBeAttached(); };

  test('an address with image models opens the image comparison and offers only image models', async ({ page }) => {
    await ready(page, '?m=nano-banana-3,seedream-5-5');
    const box = page.locator('[data-mx]');
    await expect(page.locator('[data-cx]')).toHaveAttribute('data-kind', 'image');
    await expect(page.locator('.cx-kinds [data-kind="image"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(box.locator('[data-mx-pick="0"]')).toHaveValue('nano-banana-3');
    await expect(box.locator('[data-mx-pick="1"]')).toHaveValue('seedream-5-5');
    await expect(box.locator('[data-mx-pick="0"] option')).toHaveCount(10);
    await expect(box.locator('[data-mx-take]')).toContainText('wins');
    await expect(page.locator('[data-facts]')).toBeHidden();
  });

  test('switching type swaps the models and the address, and language comes back as it was', async ({ page }) => {
    await ready(page, '?m=gpt-6-3-astra,claude-opus-5-5');
    await expect(page.locator('[data-cx]')).toHaveAttribute('data-kind', 'language');
    await page.locator('.cx-kinds [data-kind="video"]').click();
    await expect(page).toHaveURL(/\?m=[a-z0-9-]+,[a-z0-9-]+/);
    const box = page.locator('[data-mx]');
    const slugs = await box.locator('[data-mx-pick="0"] option').evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value));
    expect(slugs).toContain('seedance-2-5'); expect(slugs).not.toContain('nano-banana-3');
    await page.locator('.cx-kinds [data-kind="language"]').click();
    await expect(page).toHaveURL(/\?m=gpt-6-3-astra,claude-opus-5-5$/);
    await expect(page.locator('[data-take]')).toHaveText('GPT-6.3 Astra wins');
  });

  test('models of two types are never set against each other', async ({ page }) => {
    await ready(page, '?m=nano-banana-3,seedance-2-5');
    await expect(page.locator('[data-cx]')).not.toHaveAttribute('data-kind', /image|video/);
  });

  test('a type alone in the address opens that type', async ({ page }) => {
    await ready(page, '?type=voice');
    await expect(page.locator('[data-cx]')).toHaveAttribute('data-kind', 'voice');
    await expect(page.locator('[data-mx] [data-mx-cards] .mx-c').first()).toBeVisible();
    await noSideScroll(page);
  });
});
