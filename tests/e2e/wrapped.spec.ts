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

  test('says what is wrong with a paste it cannot read, and the page never scrolls sideways', async ({ page }) => {
    await page.getByLabel('Paste the answer').fill('I could not find any chats.');
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(page.locator('#wr-error')).toHaveText(/No answer found/);
    await expect(page.getByLabel('Paste the answer')).toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
