import { expect, test, type Page } from '@playwright/test';

/* /wrapped/: paste an answer, see your picture, save it. Every answer here is invented. */
const ANSWER = `Here is your year:
\`\`\`json
{"tool":"Claude","model":"Opus 5.5","themes":[{"name":"Board decks","share":34,"level":3},{"name":"Hiring notes","share":22,"level":2},{"name":"Python scripts","share":20,"level":4},{"name":"Trip to Lisbon","share":14,"level":1},{"name":"Sourdough","share":10,"level":1}],"question":"Why do cats knock things over?","request":"Make it warmer","threadDays":9,"learned":"Python"}
\`\`\``;

/* the same year with the persona and its reason, as the prompt now asks */
const WITH_PERSONA = ANSWER.replace('"learned":"Python"}', '"learned":"Python","persona":"fixer","why":"You turned every broken script into a working one by Friday."}');

/* the answer an assistant gives in Polish, with the keys kept in English as the prompt asks */
const POLISH = `{"tool":"ChatGPT","model":"GPT-5","themes":[{"name":"Oferty dla klientów","share":40,"level":3},{"name":"Nauka hiszpańskiego","share":35,"level":2},{"name":"Przepisy","share":25,"level":1}],"question":"Czy kot może jeść ogórka?","request":"Popraw przecinki","threadDays":4,"learned":"Excel","persona":"Analityk","why":"Każdą ofertę liczysz dwa razy."}`;

/* the same in Arabic, with Arabic-Indic digits */
const ARABIC = `{"tool":"Gemini","themes":[{"name":"خطط التسويق","share":٥٠,"level":3},{"name":"تعلم البرمجة","share":٣٠,"level":4},{"name":"وصفات","share":٢٠,"level":1}],"question":"لماذا السماء زرقاء؟","request":"اختصر","threadDays":٣,"learned":"بايثون"}`;

async function open(page: Page, path: string) {
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
  await page.goto(path);
  await expect(page.locator('[data-wrapped][data-ready]')).toBeAttached();
}

/* what a paste does to the box: the text arrives at once, marked as a paste */
async function paste(page: Page, text: string) {
  await page.locator('#wr-field').evaluate((f: HTMLTextAreaElement, t) => {
    f.focus(); f.value = t; f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
  }, text);
}

/* the first answer opens the story over the page */
async function closeStory(page: Page) {
  const story = page.locator('[data-w="show"]');
  await expect(story).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(story).toBeHidden();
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

    /* no button to press: the paste alone makes the picture, behind the story */
    await paste(page, ANSWER);
    await expect(tool).toHaveAttribute('data-state', 'mine');
    await closeStory(page);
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
    await paste(page, 'I could not find any chats.');
    await expect(page.locator('#wr-error')).toHaveText(/No year in that text yet/);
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
    await paste(page, ANSWER.replaceAll('Board decks', `Board ${MARK}`).replace('Make it warmer', `${MARK} please`));
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await closeStory(page);
    await page.getByRole('img', { name: /Your 2026 with AI/ }).click();
    await page.getByRole('radio', { name: 'Main topic' }).check();
    await page.locator('[data-w="tell"]').click();
    await closeStory(page);
    await page.getByRole('radio', { name: 'Story' }).check();
    await paste(page, 'not an answer at all');
    await page.waitForTimeout(1500);
    expect(leaks).toEqual([]);
  });

  test('works from the keyboard alone', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari moves Tab between form fields only, unless full keyboard access is turned on');
    await open(page, '/wrapped/');
    /* the first assistant is a link reached with Tab, with a ring to see */
    await page.locator('.wr-hero__go a').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Open in ChatGPT', exact: true })).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).not.toBe('none');
    /* typed in, the answer makes the picture after a pause, with no button */
    await page.getByLabel('Paste the answer').focus();
    await page.keyboard.insertText(ANSWER);
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await closeStory(page);
    await page.getByLabel('Paste the answer').focus();
    /* half a line typed is never called wrong; leaving the box says what is missing */
    await page.keyboard.insertText('not yet');
    await page.waitForTimeout(900);
    await expect(page.locator('#wr-error')).toBeEmpty();
    await page.keyboard.press('Tab');
    await expect(page.locator('#wr-error')).not.toBeEmpty();
  });

  test('Polish: the page, the prompt and the picture speak Polish', async ({ page }) => {
    await open(page, '/pl/wrapped/');
    await expect(page.locator('html')).toHaveAttribute('lang', /^pl/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rok rozmów. Jeden obrazek.');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://wojciech.io/pl/wrapped/');
    await expect(page.getByRole('link', { name: 'Otwórz w Claude', exact: true })).toHaveAttribute('href', /^https:\/\/claude\.ai\/new\?q=/);
    await paste(page, POLISH);
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    /* the persona named in Polish counts, and the story speaks Polish */
    const story = page.locator('[data-w="show"]');
    await expect(story).toBeVisible();
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
    await expect(story).toHaveAttribute('data-step', 'persona');
    await expect(story.locator('[data-s="said"]')).toContainText('Analityk');
    await expect(story.locator('[data-s="small"]')).toHaveText('ChatGPT wybrał to na podstawie twojego roku.');
    await closeStory(page);
    await expect(page.getByRole('img', { name: /Oferty dla klientów 40%/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /Analityk, wiek AI \d+\./ })).toBeAttached();
  });

  test('Arabic: right to left, and Arabic digits are read', async ({ page }) => {
    await open(page, '/ar/wrapped/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await paste(page, ARABIC);
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await expect(page.locator('#wr-about')).toContainText('خطط التسويق 50%');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  test('one button per assistant: ChatGPT and Claude open with the prompt, Gemini gets it copied', async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await context.route(/^https:\/\/(chatgpt\.com|claude\.ai|gemini\.google\.com)\//, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>assistant</title>' }));
    await open(page, '/wrapped/');
    const prompt = (await page.locator('[data-w="prompt"] pre').textContent()) ?? '';
    expect(prompt.length).toBeGreaterThan(400);
    for (const [name, base] of [['Open in ChatGPT', 'https://chatgpt.com/?q='], ['Open in Claude', 'https://claude.ai/new?q=']]) {
      const href = (await page.getByRole('link', { name, exact: true }).getAttribute('href')) ?? '';
      expect(href.startsWith(base)).toBe(true);
      expect(decodeURIComponent(href.slice(base.length))).toBe(prompt);
    }
    const gemini = page.getByRole('link', { name: 'Open in Gemini', exact: true });
    await expect(gemini).toHaveAttribute('href', 'https://gemini.google.com/app');
    await expect(gemini).toHaveAttribute('target', '_blank');
    const [tab] = await Promise.all([context.waitForEvent('page'), gemini.click()]);
    await tab.close();
    /* copied, or, where the browser refuses, the prompt opens selected */
    await expect(page.locator('[data-w="hint"]')).toHaveText(/paste it in Gemini|blocked the copy/);
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(prompt);
  });

  test('the paste button reads the clipboard and makes the picture', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium lets a test grant clipboard access');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page, '/wrapped/');
    await page.evaluate((t) => navigator.clipboard.writeText(t), ANSWER);
    await page.getByRole('button', { name: 'Paste the answer' }).click();
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'mine');
    await closeStory(page);
    await page.evaluate(() => navigator.clipboard.writeText(' '));
    await page.getByRole('button', { name: 'Paste the answer' }).click();
    await expect(page.locator('#wr-error')).toHaveText(/clipboard is empty/);
  });

  test('the example plays once as a story, stops on a tap, and stays still with reduced motion', async ({ page }) => {
    await open(page, '/wrapped/');
    const tool = page.locator('[data-wrapped]'), frame = page.locator('[data-w="frame"]');
    await frame.scrollIntoViewIfNeeded();
    await expect(tool).toHaveAttribute('data-playing', '1');
    await expect(page.getByRole('radio', { name: 'Layers' })).toBeChecked({ timeout: 6000 });
    await frame.click();
    await expect(tool).not.toHaveAttribute('data-playing', /.*/);
    await page.waitForTimeout(3600);
    await expect(page.getByRole('radio', { name: 'Layers' })).toBeChecked();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/wrapped/');
    await frame.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(tool).not.toHaveAttribute('data-playing', /.*/);
    await expect(page.getByRole('radio', { name: 'Map' })).toBeChecked();
  });

  test('the story: a card for every fact, then the age, the persona and the fan to save from', async ({ page }) => {
    await open(page, '/wrapped/');
    const story = page.locator('[data-w="show"]'), line = story.locator('[data-s="line"]');
    await paste(page, WITH_PERSONA);
    await expect(story).toBeVisible();
    await expect(story).toHaveAttribute('data-step', 'theme');
    /* it moves on by itself */
    await expect(story).toHaveAttribute('data-step', 'thread', { timeout: 8000 });
    /* and waits when it is told to */
    await story.getByRole('button', { name: 'Pause' }).click();
    await story.getByRole('button', { name: 'Previous' }).click();
    await expect(story).toHaveAttribute('data-step', 'theme');
    for (const step of ['thread', 'question', 'request', 'skill', 'age', 'persona']) {
      await story.getByRole('button', { name: 'Next' }).click();
      await expect(story).toHaveAttribute('data-step', step);
      if (step === 'age') await expect(story.locator('[data-s="small"]')).toContainText('not compared with anyone');
    }
    await expect(line).toHaveText('You turned every broken script into a working one by Friday.');
    await expect(story.locator('[data-s="small"]')).toHaveText('Claude picked this from your year.');
    await expect(story.locator('[data-s="said"]')).toContainText('The Fixer');
    await story.getByRole('button', { name: 'Next' }).click();
    /* the fan: pick a card, save it */
    await expect(story.locator('[data-card]:not([hidden])')).toHaveCount(6);
    await story.locator('[data-card="theme"]').press('Enter');
    await expect(story.locator('[data-card="theme"]')).toHaveAttribute('aria-pressed', 'true');
    const [download] = await Promise.all([page.waitForEvent('download'), story.getByRole('button', { name: 'Save the card' }).click()]);
    expect(download.suggestedFilename()).toBe('my-2026-with-ai-theme.png');
    await expect(story.locator('[data-s="told"]')).toHaveText('Picture saved.');
    await story.getByRole('button', { name: 'Close' }).click();
    await expect(page.locator('#wr-about')).toContainText(/The Fixer, AI age \d{2}\./);
    /* a second answer adds to the year without a second story */
    await paste(page, POLISH);
    await expect(page.locator('#wr-about')).toContainText('Oferty');
    await expect(story).toBeHidden();
  });

  test('the story keeps its pace on a device that draws five frames a second', async ({ page }) => {
    await page.addInitScript(() => { window.requestAnimationFrame = (run) => window.setTimeout(() => run(performance.now()), 200); window.cancelAnimationFrame = (id) => window.clearTimeout(id); });
    await open(page, '/wrapped/');
    await paste(page, WITH_PERSONA);
    const story = page.locator('[data-w="show"]');
    await expect(story).toHaveAttribute('data-step', 'theme');
    await expect(story).toHaveAttribute('data-step', 'thread', { timeout: 8000 });
  });

  test('a card can stand in the frame, and leaves it when the next answer has nothing for it', async ({ page }) => {
    await open(page, '/wrapped/');
    await page.getByRole('radio', { name: 'New skill' }).check();
    await expect(page.locator('#wr-about')).toHaveText('New skill: SQL');
    await paste(page, ANSWER.replace(',"learned":"Python"', ''));
    await closeStory(page);
    await expect(page.locator('[data-w="card"][data-card="skill"]')).toBeHidden();
    await expect(page.getByRole('radio', { name: 'Map' })).toBeChecked();
    /* no persona in the answer: the page works one out */
    await page.getByRole('radio', { name: 'Your AI persona' }).check();
    await expect(page.locator('#wr-about')).toContainText('The Analyst');
  });

  test('the example plays too, and ends on making yours', async ({ page }) => {
    await open(page, '/wrapped/');
    const story = page.locator('[data-w="show"]');
    await page.getByRole('button', { name: 'Play the story' }).click();
    await expect(story).toBeVisible();
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
    await expect(story.getByRole('button', { name: 'Save the card' })).toBeHidden();
    await story.getByRole('button', { name: 'Make your picture' }).click();
    await expect(story).toBeHidden();
    await expect(page.locator('[data-wrapped]')).toHaveAttribute('data-state', 'example');
  });

  test('with reduced motion the story waits for the visitor, and nothing in it moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/wrapped/');
    await paste(page, WITH_PERSONA);
    const story = page.locator('[data-w="show"]');
    await expect(story).toBeVisible();
    await expect(story.getByRole('button', { name: 'Pause' })).toBeHidden();
    expect(await story.locator('[data-card="theme"]').evaluate((e) => getComputedStyle(e).transitionProperty)).toBe('none');
    await page.waitForTimeout(6500);
    await expect(story).toHaveAttribute('data-step', 'theme');
    await story.getByRole('button', { name: 'Next' }).click();
    await expect(story).toHaveAttribute('data-step', 'thread');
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
