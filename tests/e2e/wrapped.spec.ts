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

    /* no button to press: the paste alone makes the picture */
    await paste(page, ANSWER);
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

  test('the gallery step sends the picture data only, after the tick, and shows the delete code', async ({ page }) => {
    const bodies: string[] = [];
    await page.route('**/api/wrapped/send', async (route) => {
      bodies.push(route.request().postData() ?? '');
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, id: 'ABCDEFGH23', deleteCode: 'a'.repeat(43) }) });
    });
    await open(page, '/wrapped/');
    const step = page.locator('[data-w="gallery"]');
    await expect(step).toBeHidden();

    await paste(page, WITH_PERSONA);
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
    /* the answer, the four small facts, the persona and the AI age stay in the browser */
    for (const secret of ['cats', 'Make it warmer', 'Opus', 'Python"', 'learned', 'question', 'persona', 'fixer', 'broken script', 'age']) expect(bodies[0]).not.toContain(secret);
    expect(sent.entry.themes.map((t: { name: string }) => t.name)).toContain('Board decks');
    expect(await page.evaluate(() => localStorage.getItem('wrapped-gallery'))).toContain('ABCDEFGH23');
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
    await page.getByRole('button', { name: 'Skip' }).click();
    await page.getByRole('img', { name: /Your 2026 with AI/ }).click();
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
    await expect(page.getByRole('img', { name: /Oferty dla klientów 40%/ })).toBeVisible();
    /* the persona named in Polish counts, and the reveal speaks Polish */
    await expect(page.locator('[data-w="who-name"]')).toHaveText('Analityk');
    await expect(page.locator('[data-w="who-by"]')).toHaveText('ChatGPT wybrał to na podstawie twojego roku.');
    await expect(page.getByRole('img', { name: /Analityk, wiek AI \d+\./ })).toBeAttached();
  });

  test('Polish: the gallery step speaks Polish and points at the Polish privacy page', async ({ page }) => {
    await open(page, '/pl/wrapped/');
    await paste(page, POLISH);
    const step = page.locator('[data-w="gallery"]');
    await expect(step).toBeVisible();
    await expect(step.getByRole('heading', { level: 3 })).toContainText('Dodaj do galerii');
    await expect(step.locator('dt').first()).toHaveText('Tematy');
    await expect(step.locator('dl')).toContainText('Oferty dla klientów 40%');
    await expect(step.getByRole('link', { name: 'Prywatność' })).toHaveAttribute('href', '/pl/privacy/');
    await expect(page.getByRole('button', { name: 'Wyślij do galerii' })).toBeDisabled();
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

  test('the reveal: the persona, then the AI age, then the picture', async ({ page }) => {
    await open(page, '/wrapped/');
    const deck = page.locator('[data-w="deck"]');
    await paste(page, WITH_PERSONA);
    await expect(deck).toBeVisible();
    await expect(page.locator('[data-w="who-name"]')).toHaveText('The Fixer');
    await expect(page.locator('[data-w="who-why"]')).toHaveText('You turned every broken script into a working one by Friday.');
    await expect(page.locator('[data-w="who-by"]')).toHaveText('Claude picked this from your year.');
    /* a tap moves on: the age, counted from the answer, with the line that says how */
    await deck.click({ position: { x: 40, y: 200 } });
    await expect(page.locator('[data-w="age"]')).toBeVisible();
    await expect(page.locator('[data-w="age-n"]')).toHaveText(/^\d{2}$/);
    await expect(page.locator('[data-w="age"]')).toContainText('not compared with anyone');
    /* the slides move on by themselves, and the picture carries the persona and the age */
    await expect(deck).toBeHidden({ timeout: 6000 });
    const age = await page.locator('[data-w="age-n"]').textContent();
    await expect(page.locator('#wr-about')).toContainText(`The Fixer, AI age ${age}.`);
    /* a second answer adds to the year without a second reveal */
    await paste(page, POLISH);
    await expect(page.getByRole('img', { name: /Oferty/ })).toBeAttached();
    await expect(deck).toBeHidden();
  });

  test('Skip ends the reveal, Escape too, and an answer without a persona still gets one', async ({ page }) => {
    await open(page, '/wrapped/');
    const deck = page.locator('[data-w="deck"]');
    await paste(page, ANSWER);
    await expect(deck).toBeVisible();
    await expect(page.locator('[data-w="who-name"]')).toHaveText('The Analyst');
    await expect(page.locator('[data-w="who-by"]')).toHaveText('Worked out in your browser from your topics and their shares.');
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(deck).toBeHidden();
    await page.getByRole('button', { name: 'Start again' }).click();
    await paste(page, WITH_PERSONA.replace('"fixer"', '"wizard"'));
    await expect(deck).toBeVisible();
    await expect(page.locator('[data-w="who-name"]')).toHaveText('The Analyst');
    await page.getByRole('button', { name: 'Skip' }).focus();
    await page.keyboard.press('Escape');
    await expect(deck).toBeHidden();
  });

  test('with reduced motion the reveal still comes, and nothing in it moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/wrapped/');
    await paste(page, WITH_PERSONA);
    const who = page.locator('[data-w="who"]');
    await expect(who).toBeVisible();
    expect(await who.evaluate((e) => [getComputedStyle(e).animationName, getComputedStyle(e.querySelector('.wr-slide__disc')!).animationName])).toEqual(['none', 'none']);
    await page.locator('[data-w="deck"]').click({ position: { x: 40, y: 200 } });
    /* the age is there at once, not counted up */
    const n = await page.locator('[data-w="age-n"]').textContent();
    expect(n).toMatch(/^\d{2}$/);
    await page.waitForTimeout(300);
    await expect(page.locator('[data-w="age-n"]')).toHaveText(n!);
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
