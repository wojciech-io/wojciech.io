import { expect, test } from '@playwright/test';

/* /wrapped/: paste an answer, see your picture, save it. The answer is invented. */
const ANSWER = `Here is your year:
\`\`\`json
{"tool":"Claude","model":"Opus 5.5","themes":[{"name":"Board decks","share":34,"level":3},{"name":"Hiring notes","share":22,"level":2},{"name":"Python scripts","share":20,"level":4},{"name":"Trip to Lisbon","share":14,"level":1},{"name":"Sourdough","share":10,"level":1}],"question":"Why do cats knock things over?","request":"Make it warmer","threadDays":9,"learned":"Python"}
\`\`\``;

test.describe('AI Wrapped', () => {
  /* the analytics module is fetched only after consent; these tests decline it */
  let analytics: string[] = [];
  test.beforeEach(async ({ page }) => {
    analytics = [];
    page.on('request', (r) => { if (/\/_astro\/analytics\.[\w-]+\.js/.test(r.url())) analytics.push(r.url()); });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
    await page.goto('/wrapped/');
    await expect(page.locator('[data-wrapped][data-ready]')).toBeAttached();
  });

  test('paste, see, download', async ({ page }) => {
    const tool = page.locator('[data-wrapped]'), picture = tool.getByRole('img');
    await expect(tool).toHaveAttribute('data-state', 'example');
    await expect(page.getByRole('button', { name: 'Save the picture' })).toBeHidden();

    await page.getByLabel('Paste the answer').fill(ANSWER);
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(tool).toHaveAttribute('data-state', 'mine');
    await expect(picture).toHaveAttribute('aria-label', /^Your 2026 with AI: Board decks 34%/);

    await page.getByRole('radio', { name: 'Story' }).check();
    await expect.poll(() => picture.evaluate((c: HTMLCanvasElement) => c.height / c.width)).toBeCloseTo(1920 / 1080, 2);

    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save the picture' }).click()]);
    expect(download.suggestedFilename()).toBe('my-2026-with-ai.png');
    expect(analytics, 'analytics loaded without consent').toEqual([]);
  });

  test('the gallery step sends the picture data only, after the tick, and shows the delete code', async ({ page }) => {
    const bodies: string[] = [];
    await page.route('**/api/wrapped/send', async (route) => {
      bodies.push(route.request().postData() ?? '');
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, id: 'ABCDEFGH23', deleteCode: 'a'.repeat(43) }) });
    });
    const step = page.locator('[data-w="gallery"]');
    await expect(step).toBeHidden();

    await page.getByLabel('Paste the answer').fill(ANSWER);
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(step).toBeVisible();
    await expect(step.locator('dl')).toContainText('Board decks 34%');
    const sendButton = page.getByRole('button', { name: 'Send to the gallery' });
    await expect(sendButton).toBeDisabled();

    await page.getByRole('checkbox', { name: /I am 16 or older/ }).check();
    await sendButton.click();
    await expect(page.getByLabel('Your delete code')).toHaveValue('a'.repeat(43));

    expect(bodies).toHaveLength(1);
    const sent = JSON.parse(bodies[0]);
    expect(Object.keys(sent).sort()).toEqual(['consent', 'consentVersion', 'entry']);
    for (const secret of ['cats', 'Make it warmer', 'Opus', 'Python"', 'learned', 'question']) expect(bodies[0]).not.toContain(secret);
    expect(sent.entry.themes.map((t: { name: string }) => t.name)).toContain('Board decks');
    expect(await page.evaluate(() => localStorage.getItem('wrapped-gallery'))).toContain('ABCDEFGH23');
    expect(analytics, 'analytics loaded without consent').toEqual([]);
  });

  test('says what is wrong with a paste it cannot read, and the page never scrolls sideways', async ({ page }) => {
    await page.getByLabel('Paste the answer').fill('I could not find any chats.');
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(page.locator('#wr-error')).toHaveText(/No answer found/);
    await expect(page.getByLabel('Paste the answer')).toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
