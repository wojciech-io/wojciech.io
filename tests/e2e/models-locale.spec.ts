import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

// The model pages in other languages: the same tools, the words of the language, the PDF and the email in English.
test.describe('the model pages in other languages', () => {
  test('the Polish board names a model in Polish words', async ({ page }) => {
    await page.goto('/pl/models/'); const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
    await board.getByRole('tab', { name: 'Teksty marketingowe' }).click();
    await expect(board.locator('h1')).toContainText('Do tekstów marketingowych weź');
    const facts = board.locator('[data-facts] li');
    await expect(facts.first()).toContainText('Najlepszy wynik'); await expect(facts.first()).toContainText(/\d+ na 100/);
    await expect(facts.first().locator('b a')).toHaveAttribute('href', /^\/pl\/models\/[a-z0-9-]+\/$/);
  });

  test('the Polish comparison says who wins and still gives an English PDF', async ({ page }) => {
    await page.goto('/pl/models/compare/?m=gpt-6-3-astra,claude-opus-5-5'); await expect(page.locator('[data-cx][data-ready]')).toBeAttached();
    await expect(page.locator('[data-take]')).toHaveText('Wygrywa GPT-6.3 Astra');
    await page.getByLabel('Trzeci model').selectOption({ label: 'Gemini 4 Neon' });
    await expect(page).toHaveURL(/\/pl\/models\/compare\/\?m=gpt-6-3-astra,claude-opus-5-5,gemini-4-neon$/);
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Zapisz jako PDF, po angielsku' }).click()]);
    // the PDF is the English one: its name, and the language its catalogue declares
    expect(file.suggestedFilename()).toBe('gpt-6-3-astra-vs-claude-opus-5-5-vs-gemini-4-neon.pdf');
    expect((await readFile(await file.path())).toString('latin1')).toContain('/Lang (en)');
  });

  test('the language switcher keeps the model page', async ({ page }) => {
    await page.goto('/models/compare/');
    await expect(page.locator('[data-lang-switch="PL"]').first()).toHaveAttribute('href', /\/pl\/models\/compare\/$/);
    await page.goto('/pl/models/jobs/');
    await expect(page.locator('[data-lang-switch="EN"]').first()).toHaveAttribute('href', /\/models\/jobs\/$/);
  });

  for (const path of ['/ar/models/', '/jp/models/', '/ar/models/compare/?m=gpt-6-3-astra,claude-opus-5-5', '/jp/models/jobs/', '/ar/models/method/', '/jp/models/method/', '/de/models/method/']) {
    test(`${path} fits a phone`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 }); await page.goto(path);
      if (path.startsWith('/ar/')) await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
});
