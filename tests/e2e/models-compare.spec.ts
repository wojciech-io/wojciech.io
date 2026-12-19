import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

// /models/compare/: two or three models, a verdict, a PDF and an email. The email endpoint is answered here, so nothing is sent.
test.describe('comparing models', () => {
  const open = async (page: import('@playwright/test').Page, q = '?m=gpt-6-3-astra,claude-opus-5-5') => { await page.goto(`/models/compare/${q}`); await expect(page.locator('[data-cx][data-ready]')).toBeAttached(); };

  test('the address opens the same comparison and follows the choice', async ({ page }) => {
    await open(page); const price = page.locator('[data-facts] [data-line="task"] [data-c]');
    await expect(page.locator('[data-take]')).toHaveText('Take GPT-6.3 Astra'); await expect(price).toHaveCount(2);
    await page.getByLabel('Third model').selectOption({ label: 'Gemini 4 Neon' });
    await expect(price).toHaveCount(3); await expect(page).toHaveURL(/\?m=gpt-6-3-astra,claude-opus-5-5,gemini-4-neon$/);
    await expect(page.getByLabel('First model').locator('option[value="gemini-4-neon"]')).toBeDisabled();
    await page.getByLabel('Third model').selectOption(''); await expect(price).toHaveCount(2);
  });

  test('the PDF comes down with the names of the models', async ({ page }) => {
    await open(page); const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save as PDF' }).click()]);
    expect(file.suggestedFilename()).toBe('gpt-6-3-astra-vs-claude-opus-5-5.pdf'); expect((await readFile(await file.path())).subarray(0, 8).toString()).toBe('%PDF-1.7');
  });

  test('the email asks for a real address and says how it went', async ({ page }) => {
    const asked: unknown[] = []; let status = 200;
    await page.route('**/api/compare', (r) => { asked.push(r.request().postDataJSON()); return r.fulfill({ status, json: {} }); });
    await open(page); const state = page.locator('[data-cx] [data-state]'); const mail = page.getByRole('button', { name: 'Send it by email' }); await mail.click();
    const field = page.getByLabel('Where should it go?'); const send = page.getByRole('button', { name: 'Send', exact: true });
    await field.fill('ada'); await send.click(); await expect(state).toContainText('Check the address'); expect(asked).toHaveLength(0);
    await field.fill('ada@example.test'); await send.click(); await expect(state).toContainText('Sent to ada@example.test');
    expect(asked).toEqual([{ email: 'ada@example.test', models: ['gpt-6-3-astra', 'claude-opus-5-5'], website: '' }]);
    status = 503; await mail.click(); await send.click(); await expect(state).toContainText('Save the PDF instead');
  });
});
