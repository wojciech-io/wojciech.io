import { expect, test, type Page } from '@playwright/test';

/* /wrapped/: paste an answer, see your picture, save it. Every answer here is invented. */
const ANSWER = `Here is your year:
\`\`\`json
{"tool":"Claude","model":"Opus 5.5","themes":[{"name":"Board decks","share":34,"level":3},{"name":"Hiring notes","share":22,"level":2},{"name":"Python scripts","share":20,"level":4},{"name":"Trip to Lisbon","share":14,"level":1},{"name":"Sourdough","share":10,"level":1}],"question":"Why do cats knock things over?","request":"Make it warmer","threadDays":9,"learned":"Python"}
\`\`\``;

/* the answer an assistant gives in Polish, with the keys kept in English as the prompt asks */
const POLISH = `{"tool":"ChatGPT","model":"GPT-5","themes":[{"name":"Oferty dla klientów","share":40,"level":3},{"name":"Nauka hiszpańskiego","share":35,"level":2},{"name":"Przepisy","share":25,"level":1}],"question":"Czy kot może jeść ogórka?","request":"Popraw przecinki","threadDays":4,"learned":"Excel"}`;

/* the same in Arabic, with Arabic-Indic digits */
const ARABIC = `{"tool":"Gemini","themes":[{"name":"خطط التسويق","share":٥٠,"level":3},{"name":"تعلم البرمجة","share":٣٠,"level":4},{"name":"وصفات","share":٢٠,"level":1}],"question":"لماذا السماء زرقاء؟","request":"اختصر","threadDays":٣,"learned":"بايثون"}`;

async function open(page: Page, path: string) {
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
  await page.goto(path);
  await expect(page.locator('[data-wrapped][data-ready]')).toBeAttached();
}

test.describe('AI Wrapped', () => {
  /* the analytics module is fetched only after consent; these tests decline it */
  let analytics: string[] = [];
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    analytics = []; errors = [];
    page.on('request', (r) => { if (/\/_astro\/analytics\.[\w-]+\.js/.test(r.url())) analytics.push(r.url()); });
    page.on('pageerror', (e) => errors.push(e.message));
  });
  test.afterEach(() => { expect(errors, 'uncaught errors on the page').toEqual([]); });

  test('paste, see, download', async ({ page }) => {
    await open(page, '/wrapped/');
    const tool = page.locator('[data-wrapped]'), picture = tool.getByRole('img');
    await expect(tool).toHaveAttribute('data-state', 'example');
    await expect(page.getByRole('button', { name: 'Save the picture' })).toBeHidden();

    await page.getByLabel('Paste the answer').fill(ANSWER);
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(tool).toHaveAttribute('data-state', 'mine');
    await expect(picture).toHaveAccessibleName(/^Your 2026 with AI: Board decks 34%/);
    /* the description is not an attribute of the canvas, so a click on it never carries the answer into an error report */
    await expect(picture).not.toHaveAttribute('aria-label', /.*/);

    await page.getByRole('radio', { name: 'Story' }).check();
    await expect.poll(() => picture.evaluate((c: HTMLCanvasElement) => c.height / c.width)).toBeCloseTo(1920 / 1080, 2);

    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save the picture' }).click()]);
    expect(download.suggestedFilename()).toBe('my-2026-with-ai.png');
    expect(analytics, 'analytics loaded without consent').toEqual([]);
  });

  test('says what is wrong with a paste it cannot read, and the page never scrolls sideways', async ({ page }) => {
    await open(page, '/wrapped/');
    await page.getByLabel('Paste the answer').fill('I could not find any chats.');
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(page.locator('#wr-error')).toHaveText(/There is no year in that text/);
    await expect(page.getByLabel('Paste the answer')).toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  test('the pasted answer never leaves the browser', async ({ page }) => {
    const MARK = 'zq7wrappedmark';
    const leaks: string[] = [];
    page.on('request', (r) => { const s = `${r.url()} ${r.postData() ?? ''}`; if (s.includes(MARK)) leaks.push(r.url()); });
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/wrapped/');
    await expect(page.locator('[data-wrapped][data-ready]')).toBeAttached();
    await page.getByLabel('Paste the answer').fill(ANSWER.replaceAll('Board decks', `Board ${MARK}`).replace('Make it warmer', `${MARK} please`));
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await page.getByRole('img', { name: /Your 2026 with AI/ }).click();
    await page.getByRole('radio', { name: 'Story' }).check();
    await page.getByLabel('Paste the answer').fill('not an answer at all');
    await page.getByRole('button', { name: 'Make my picture' }).click();
    await page.waitForTimeout(1500);
    expect(leaks).toEqual([]);
  });

  test('works from the keyboard alone', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari moves Tab between form fields only, unless full keyboard access is turned on');
    await open(page, '/wrapped/');
    await page.getByLabel('Paste the answer').focus();
    await page.keyboard.insertText(ANSWER);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Make my picture' })).toBeFocused();
    /* the focus ring is there to see */
    expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
  });

  test('Polish: the page, the prompt and the picture speak Polish', async ({ page }) => {
    await open(page, '/pl/wrapped/');
    await expect(page.locator('html')).toHaveAttribute('lang', /^pl/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Twój 2026 z AI');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://wojciech.io/pl/wrapped/');
    await page.getByLabel('Wklej odpowiedź').fill(POLISH);
    await page.getByRole('button', { name: 'Zrób mój obrazek' }).click();
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await expect(page.getByRole('img', { name: /Oferty dla klientów 40%/ })).toBeVisible();
  });

  test('Arabic: right to left, and Arabic digits are read', async ({ page }) => {
    await open(page, '/ar/wrapped/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.locator('#wr-field').fill(ARABIC);
    await page.locator('[data-w="make"]').click();
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await expect(page.locator('#wr-about')).toContainText('خطط التسويق 50%');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  for (const lang of ['de', 'dk', 'no', 'jp', 'it', 'es']) {
    test(`${lang}: the page is there and draws the example`, async ({ page }) => {
      await open(page, `/${lang}/wrapped/`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://wojciech.io/${lang}/wrapped/`);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://wojciech.io/wrapped/');
      await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'example');
    });
  }
});
