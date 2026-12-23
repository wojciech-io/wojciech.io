import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

// /models/compare/: two or three models, a verdict, a PDF and an email. The email endpoint is answered here, so nothing is sent.
test.describe('comparing models', () => {
  const open = async (page: import('@playwright/test').Page, q = '?m=gpt-6-3-astra,claude-opus-5-5') => { await page.goto(`/models/compare/${q}`); await expect(page.locator('[data-cx][data-ready]')).toBeAttached(); };

  test('the address opens the same comparison and follows the choice', async ({ page }) => {
    await open(page); const price = page.locator('[data-facts] [data-line="index"] [data-c]');
    await expect(page.locator('[data-take]')).toHaveText('GPT-6.3 Astra wins'); await expect(price).toHaveCount(2);
    await page.getByLabel('Third model').selectOption({ label: 'Gemini 4 Neon' });
    await expect(price).toHaveCount(3); await expect(page).toHaveURL(/\?m=gpt-6-3-astra,claude-opus-5-5,gemini-4-neon$/);
    await expect(page.getByLabel('First model').locator('option[value="gemini-4-neon"]')).toBeDisabled();
    await page.getByLabel('Third model').selectOption(''); await expect(price).toHaveCount(2);
  });

  test('the keys of the compared models are down and the lit one is the winner', async ({ page }) => {
    await open(page); const keys = page.locator('[data-keys]');
    await expect(keys.locator('.m-keys__t')).toHaveCount(2); await expect(page.locator('[data-take]')).toContainText((await keys.locator('.is-on').textContent())!);
    await page.getByLabel('Third model').selectOption({ label: 'Gemini 4 Neon' });
    await expect(keys.locator('.m-keys__t')).toHaveCount(3); await expect(keys.locator('i.is-2')).toHaveCount(2);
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

  test('the picker stays on one line from 768 pixels up', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a phone puts the three models under each other');
    await open(page, '?m=deepseek-v4-1-flash,claude-sonnet-5-5,gemini-4-hydrogen');
    for (const width of [768, 900, 1024, 1100, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const tops = await page.locator('.cx-pick').evaluateAll((all) => all.map((x) => Math.round(x.getBoundingClientRect().top)));
      expect(new Set(tops).size, `${width} px`).toBe(1); expect(tops).toHaveLength(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width} px`).toBeLessThanOrEqual(0);
    }
  });

  test('the answer follows the choice, with its reasons and the jobs on the cards', async ({ page }) => {
    /* the cards rise into place: without motion they stand still while they are measured */
    await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page); const why = page.locator('[data-why] li'); const cards = page.locator('[data-cards] article');
    await expect(why.first()).toHaveText(/^Best in \d+ of \d+ jobs$/); await expect(cards).toHaveCount(2); await expect(cards.locator('.ky.on')).toHaveCount(1);
    for (const card of await cards.all()) await expect(card.locator('.cx-c__j li')).toHaveCount(Number(/\d+/.exec((await card.locator('.cx-c__j p').textContent())!)?.[0] ?? 0));
    /* the one that wins the most stands the highest, on the same ground */
    const boxes = await Promise.all((await cards.all()).map(async (c) => ({ n: await c.locator('.cx-c__j li').count(), box: (await c.locator('.cx-c__j').boundingBox())! }))); const [low, high] = boxes.sort((a, b) => a.n - b.n);
    expect(high.box.y).toBeLessThan(low.box.y); expect(Math.abs(high.box.y + high.box.height - low.box.y - low.box.height)).toBeLessThan(1);
    /* nothing to choose between: one line, nobody marked. MAI-Code-2.1 is on one list only, so this pair has no winner while the lists are refreshed */
    await page.getByLabel('First model').selectOption('claude-haiku-5-5'); await page.getByLabel('Second model').selectOption('mai-code-2-1');
    await expect(page.locator('[data-take]')).toHaveText('No winner here'); await expect(why).toHaveCount(1); await expect(cards.locator('.ky.on')).toHaveCount(0);
  });

  test('there is one main action and two quiet ones, all easy to press', async ({ page }) => {
    await open(page); const acts = page.locator('.cx-acts'); const names = ['Save as PDF', 'Send it by email', 'Copy the link'];
    await expect(acts.getByRole('button')).toHaveText(names); await expect(acts.locator('.btnx--lime')).toHaveText('Save as PDF');
    for (const name of names) { const b = acts.getByRole('button', { name }); await expect(b).toBeVisible(); expect((await b.boundingBox())!.height, name).toBeGreaterThanOrEqual(44); }
    /* the copy to keep comes after the comparison, under the podium */
    const podium = (await page.locator('[data-cards]').boundingBox())!; expect((await acts.boundingBox())!.y).toBeGreaterThan(podium.y + podium.height);
    /* a browser that keeps the clipboard shut gets the address itself */
    await acts.getByRole('button', { name: 'Copy the link' }).click();
    await expect(page.locator('[data-cx] [data-state]')).toHaveText(/^The link is copied\.$|\/models\/compare\/\?m=gpt-6-3-astra,claude-opus-5-5$/);
  });
});
