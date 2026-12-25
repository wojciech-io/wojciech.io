import { test, expect, type Page } from '@playwright/test';
import { stubCal, type CalStub } from './cal-stub';

/**
 * "Book a call" on the Astro pages (src/components/ui/CalEmbed.astro): the booking window of the React pages, loaded on the
 * first click. What the window does once it is open is tested in revolution-book-dialog.spec.ts; here is what is different
 * on an Astro page: loading, languages, styles, scrolling, navigation and measurement.
 *
 * Nothing leaves the machine: /api/lead is answered here, Cal.com by cal-stub.ts, and every other host gets an empty answer.
 */
test.setTimeout(60_000);
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const TRIGGER = 'a[data-cal-link="wojciech-luszczynski/30-minutes"]';
const WINDOW_CODE = /\/_astro\/book-astro\.|\/assets\/i18n\/book\.|\/assets\/book\//;

interface Wire { cal: CalStub; thirdParty: string[]; ours: string[]; leads: Record<string, unknown>[] }

async function stubWire(page: Page): Promise<Wire> {
  const wire = { thirdParty: [], ours: [], leads: [] } as unknown as Wire;
  await page.addInitScript(() => localStorage.setItem('wio-measure-anywhere', '1'));
  page.on('request', (r) => { if (WINDOW_CODE.test(r.url())) wire.ours.push(r.url()); });
  await page.route(/^https?:\/\/(?!wojciech\.io|localhost|127\.0\.0\.1)/, (route) => {
    wire.thirdParty.push(new URL(route.request().url()).hostname);
    return route.fulfill({ status: 204 });
  });
  await page.route('**/api/lead', (route) => {
    wire.leads.push(route.request().postDataJSON());
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, id: '00000000-0000-4000-8000-000000000001' }) });
  });
  wire.cal = await stubCal(page);
  return wire;
}

const dialog = (page: Page) => page.locator('dialog.bk-dialog');
const footerBook = (page: Page) => page.locator(`a.pf__btn[data-cal-link]`);
async function openFrom(page: Page, link = footerBook(page)) {
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(dialog(page).locator('[data-at]').first()).toBeAttached();
}
async function fillForm(page: Page) {
  const d = dialog(page);
  await d.locator('[data-at]').first().click();
  await expect(d.locator('.bk-form')).toBeVisible();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // the window sets the focus one frame later
  await d.locator('input[name="name"]').fill('Ada Tester');
  await d.locator('input[name="email"]').fill('ada@acme.example.test');
}

for (const path of ['/insights/', '/insights/lead-scoring-that-survives-sales/', '/models/', '/resources/', '/compare/']) {
  test(`${path}: a click opens the window in place, and nothing of it loads before`, async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto(path);
    await page.waitForLoadState('load');
    const link = page.locator(`${TRIGGER} >> visible=true`).first();
    await link.hover();
    expect(wire.ours).toEqual([]);
    const href = await link.getAttribute('href');
    await openFrom(page, link);
    await expect(page.getByRole('dialog', { name: 'Book a call' })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(path);
    expect(wire.thirdParty.filter((h) => h.endsWith('cal.com'))).toEqual([]); // no frame and no script of Cal.com
    expect(await link.getAttribute('href')).toBe(href);
    await expect(link).toHaveAttribute('data-cal-link', 'wojciech-luszczynski/30-minutes');

    await dialog(page).locator('.bk-close').click();
    await expect(dialog(page)).not.toHaveAttribute('open', '');
    await openFrom(page, link); // and once more
    await expect(dialog(page)).toHaveCount(1);
  });
}

test('the call is booked, and both steps are measured after consent without personal data', async ({ page }) => {
  const wire = await stubWire(page);
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
  await page.goto('/insights/');
  await openFrom(page);
  await fillForm(page);
  await dialog(page).locator('.bk-foot .q-btn').click();
  await expect(dialog(page).locator('.bk-done')).toBeVisible();
  expect(wire.leads).toHaveLength(1);
  expect(wire.cal.bookings).toHaveLength(1);
  expect(wire.cal.bookings[0]).toMatchObject({ start: wire.cal.free[0], attendee: { name: 'Ada Tester', language: 'en' } });
  const events = () => page.evaluate(() => ((window as any).dataLayer ?? []).map((a: ArrayLike<unknown>) => Array.from(a)).filter((a: unknown[]) => a[0] === 'event'));
  await expect.poll(async () => (await events()).map((e: unknown[]) => e[1])).toEqual(expect.arrayContaining(['book_step1_submitted', 'book_booked']));
  expect(JSON.stringify(await events())).toContain('footer'); // the click that opened it, with its place
  expect(JSON.stringify(await events())).not.toMatch(/Ada|ada@|acme/);
});

// WebKit showed Cal.com's popup for a moment, then left for /pl/contact/: the old embed gave up after 3.5 s.
for (const path of ['/pl/insights/', '/pl/models/', '/pl/wrapped/']) {
  test(`${path}: the window stays open and the page stays put`, async ({ page }) => {
    await stubWire(page);
    await page.goto(path);
    await openFrom(page, page.locator(`${TRIGGER} >> visible=true`).first());
    await page.waitForTimeout(5_000);
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).locator('[data-at]').first()).toBeAttached();
    expect(new URL(page.url()).pathname).toBe(path);
  });
}

test('a modifier click is left to the browser', async ({ page, context }) => {
  test.skip(test.info().project.name === 'mobile-safari', 'a phone has no modifier click');
  const wire = await stubWire(page);
  await page.goto('/insights/');
  const tab = context.waitForEvent('page');
  await footerBook(page).click({ modifiers: ['ControlOrMeta'] });
  expect((await tab).url()).toContain('/contact/');
  expect(wire.ours).toEqual([]);
});

test('when the window does not load, the link goes to the contact page of the language', async ({ page }) => {
  await stubWire(page);
  await page.route('**/_astro/book-astro.*', (route) => route.abort());
  await page.goto('/pl/insights/');
  await footerBook(page).click();
  await expect(page).toHaveURL(/\/pl\/contact\/$/);
});

test('a client-side navigation closes the window, and the next page opens its own', async ({ page }) => {
  await stubWire(page);
  await page.goto('/insights/');
  await openFrom(page);
  await page.evaluate(() => (document.querySelector('a[href="/resources/"]') as HTMLAnchorElement).click());
  await expect(page).toHaveURL(/\/resources\/$/);
  await expect(dialog(page)).toHaveCount(0);
  await openFrom(page);
  await expect(dialog(page)).toHaveCSS('position', 'fixed'); // its styles came along
});

test('keyboard: Enter opens, the window scrolls and not the page, Escape gives the focus back', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile-safari', 'a phone has no keyboard');
  await stubWire(page);
  await page.setViewportSize({ width: 800, height: 420 });
  await page.goto('/insights/');
  await footerBook(page).focus();
  const at = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  await expect(dialog(page).locator('[data-at]').first()).toBeAttached();
  await dialog(page).locator('[data-at]').first().click(); // the form is taller than this screen
  await dialog(page).locator('.bk-form').hover({ position: { x: 5, y: 5 } });
  await page.mouse.wheel(0, 300);
  await expect.poll(() => dialog(page).evaluate((e) => e.scrollTop)).toBeGreaterThan(50);
  expect(Math.abs((await page.evaluate(() => scrollY)) - at)).toBeLessThan(3);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).not.toHaveAttribute('open', '');
  await expect(footerBook(page)).toBeFocused();
});

// Every language, on the smallest phone: its own words from the first step to the last, and nothing wider than the screen.
for (const [lang, button, cal] of [
  ['pl', 'Rezerwuję', 'pl'], ['de', 'Termin buchen', 'de'], ['es', null, 'es'], ['it', null, 'it'],
  ['dk', null, 'da'], ['no', null, 'no'], ['jp', null, 'ja'], ['ar', 'احجز المكالمة', 'ar'],
] as const) {
  test(`/${lang}/insights/ speaks its language and fits a 320 px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const wire = await stubWire(page);
    await page.goto(`/${lang}/insights/`);
    await openFrom(page);
    const d = dialog(page);
    /** What React wrote in English and nobody translated: every text of the window that is not data-own. */
    const texts = () => d.evaluate((el) => {
      const own = el.cloneNode(true) as HTMLElement;
      own.querySelectorAll('[data-own], svg, .bk-hp').forEach((x) => x.remove());
      return [...own.querySelectorAll('*')].flatMap((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue!.trim()).concat(['aria-label', 'placeholder'].map((a) => x.getAttribute(a) ?? ''))).filter(Boolean).join(' | ');
    });
    const fits = () => d.evaluate((el) => [...el.querySelectorAll('.bk, .bk-work, .bk-done')].every((e) => e.scrollWidth <= e.clientWidth + 1));
    const ENGLISH = /\b(When suits|Earlier weeks|Later weeks|Time zone|minutes|Change the|Work email|What should|Book the|I keep|1:1 call|Guest|Length|Where|invitation|is booked|I read|Add to|Change or|Close)\b/;
    expect(await texts()).not.toMatch(ENGLISH);
    expect(await fits()).toBe(true);
    await fillForm(page);
    if (button) await expect(d.locator('.bk-foot .q-btn')).toHaveText(button);
    expect(await texts()).not.toMatch(ENGLISH);
    expect(await fits()).toBe(true);
    await d.locator('.bk-foot .q-btn').click();
    await expect(d.locator('.bk-done')).toBeVisible();
    expect(await texts()).not.toMatch(ENGLISH);
    expect(await fits()).toBe(true);
    expect(wire.cal.bookings[0].attendee.language).toBe(cal);
  });
}

// The window reads the same tokens on both halves of the site; what it inherits from the page around it must not show.
for (const theme of ['light', 'dark']) {
  test(`the window looks the same as on the React pages, ${theme}`, async ({ page }) => {
    await stubWire(page);
    await page.addInitScript((t) => localStorage.setItem('ws-theme', t), theme);
    const PROPS = ['color', 'background-color', 'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-decoration-line', 'text-align', 'text-wrap', 'white-space', 'padding', 'margin', 'width', 'height', 'border-radius', 'box-shadow', 'display', '-webkit-font-smoothing']
      // WebKit shows the thin scrollbar of the Astro pages beside the text, which takes 6 px of a phone
      .filter((p) => test.info().project.name !== 'mobile-safari' || !['width', 'height', 'margin'].includes(p));
    const read = () => dialog(page).evaluate((d, props) => [...d.querySelectorAll('*')].filter((e) => !e.closest('svg, .bk-hp, option'))
      .map((e) => {
      const s = getComputedStyle(e);
      return [`${e.localName}.${e.className}`, ...props.map((p) => `${p}: ${s.getPropertyValue(p)}`)];
    }), PROPS);
    const steps = async () => {
      await page.mouse.move(0, 0);
      const first = await read();
      await fillForm(page);
      const form = await read();
      await dialog(page).locator('.bk-foot .q-btn').click();
      await expect(dialog(page).locator('.bk-done')).toBeVisible();
      // the pointer is still where "Book the call" was, over a button of the last step: read it at rest
      await page.mouse.move(0, 0);
      await dialog(page).evaluate((d) => Promise.all(d.getAnimations({ subtree: true }).map((x) => x.finished.catch(() => null))));
      return [...first, ...form, ...(await read())];
    };
    await page.goto('/contact/#book');
    await expect(dialog(page).locator('[data-at]').first()).toBeAttached();
    const react = await steps();
    await page.goto('/insights/');
    await openFrom(page);
    const astro = await steps();
    expect(astro.length).toBe(react.length);
    const odd = astro.flatMap((a, i) => a.filter((v, k) => v !== react[i][k]).map((v) => `${a[0]} ${v} (React: ${react[i][a.indexOf(v)]})`));
    expect([...new Set(odd)]).toEqual([]);
  });
}
