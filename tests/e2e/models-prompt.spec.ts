import { expect, test } from '@playwright/test';

// The prompt on /models/ asks two short questions, shows what each choice gives and ends with a model and something to read.
test.describe('the prompt on /models/', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/models/');
    await expect(page.locator('[data-ask][data-ready]')).toBeAttached();
  });

  test('a job leads through the slider and the plan to a model', async ({ page }) => {
    const card = page.locator('[data-re]'); const slider = card.getByRole('slider');
    await page.getByRole('tab', { name: 'Marketing copy' }).click();
    await expect(slider).toHaveAttribute('aria-valuetext', /Best result: .+ of 100/);
    const best = await card.locator('.m-pv b').first().textContent();
    await slider.focus(); await page.keyboard.press('ArrowLeft');
    await expect(card.locator('.m-pv b').first()).not.toHaveText(best ?? '');
    await card.getByRole('button', { name: 'Next' }).click();
    await card.getByRole('button', { name: /^Claude/ }).click();
    await expect(card.locator('.m-re__a')).toHaveText(/^Take Claude .+\.$/);
    await expect(card.locator('.m-reads a').first()).toHaveAttribute('href', /^\/insights\/.+\/$/);
    await card.getByRole('button', { name: /^Change: I have Claude/ }).click();
    await expect(card.locator('.m-re__a')).toHaveText('Do you already pay for one of these?');
  });

  test('what was already said is not asked again', async ({ page }) => {
    await page.getByRole('combobox', { name: 'I need' }).fill('cheap copy with claude'); await page.keyboard.press('Enter');
    await expect(page.locator('[data-re] .m-re__a')).toHaveText(/^Take Claude .+\.$/);
    await expect(page.locator('[data-re] .m-re__s li')).toHaveCount(3);
  });
});
