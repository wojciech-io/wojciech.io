import { test, expect, type Page } from '@playwright/test';
import { expectCookieless } from './consent-state';
import { stubCal, workdays, type CalStub } from './cal-stub';

/**
 * The Book a call dialog of the React pages (apps/revolution-home/src/book-dialog.tsx, book.tsx).
 *
 * 1. A plain click on a Book a call link opens the window on every React page: the time, one form, the confirmation.
 *    The link keeps its Cal.com href, so a modifier click and a reader without JavaScript still reach Cal.com.
 * 2. The lead is stored before the call is booked, and every way Cal.com can fail leaves the visitor a way on.
 * 3. The form and the booking reach PostHog and GA4 only after consent (consent-analytics.ts), without personal data.
 *
 * Nothing leaves the machine: /api/lead is answered here, Cal.com by cal-stub.ts, and every other host gets an empty answer.
 */

type Call = [string, Record<string, unknown>?];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});
test.setTimeout(60_000);

const BOOKING = 'cal.com/wojciech-luszczynski/30-minutes';
const LEAD_ID = '00000000-0000-4000-8000-000000000001';

const RECORDER = `
  const c = (window.__calls = window.__calls || []);
  export const start = (consented) => c.push(['start', consented]);
  export const optOut = () => c.push(['optOut']);
  export const trackPageViewed = (p) => c.push(['trackPageViewed', p]);
  export const trackCtaClicked = (p) => c.push(['trackCtaClicked', p]);
  export const trackHeroViewed = (p) => c.push(['trackHeroViewed', p]);
  export const trackNewsletterCtaClicked = (p) => c.push(['trackNewsletterCtaClicked', p]);
  export const trackOutboundClicked = (p) => c.push(['trackOutboundClicked', p]);
  export const trackArticleViewed = (p) => c.push(['trackArticleViewed', p]);
  export const trackArticleScrollDepth = (p) => c.push(['trackArticleScrollDepth', p]);
  export const trackBookStep1Submitted = (p) => c.push(['trackBookStep1Submitted', p]);
  export const trackBookBooked = (p) => c.push(['trackBookBooked', p]);
`;

interface Wire {
  gtm: string[];
  thirdParty: string[];
  analyticsChunk: string[];
  leads: Record<string, unknown>[];
  cal: CalStub;
}

/** No third party, /api/lead answered here, the analytics chunk replaced by a recorder. */
async function stubWire(page: Page): Promise<Wire> {
  // Tracking is switched off on every host but production (utils/measurement.ts). These tests stub every third party,
  // so they may measure on localhost.
  await page.addInitScript(() => localStorage.setItem('wio-measure-anywhere', '1'));
  const wire = { gtm: [], thirdParty: [], analyticsChunk: [], leads: [] } as unknown as Wire;
  await page.route('**/*', (route) =>
    ['image', 'media', 'font'].includes(route.request().resourceType()) ? route.abort() : route.fallback(),
  );
  await page.route(/^https?:\/\/(?!wojciech\.io|localhost|127\.0\.0\.1)/, async (route) => {
    const url = new URL(route.request().url());
    wire.thirdParty.push(url.hostname);
    if (url.hostname === 'www.googletagmanager.com') {
      wire.gtm.push(`${url.pathname}?id=${url.searchParams.get('id')}`);
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* stub */' });
    }
    return route.fulfill({ status: 204 });
  });
  await page.route(/\/revolution\/assets\/home\/chunks\/analytics-[\w-]+\.js$/, (route) => {
    wire.analyticsChunk.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: RECORDER });
  });
  await page.route('**/api/lead', (route) => {
    wire.leads.push(route.request().postDataJSON());
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, id: LEAD_ID }) });
  });
  wire.cal = await stubCal(page);
  return wire;
}

const dialog = (page: Page) => page.locator('dialog.bk-dialog');
const bookLink = (page: Page) => page.locator(`a[href*="${BOOKING}"] >> visible=true`).first();
/** React has drawn the page over the ready HTML. Before that, a link found on the page can be replaced while it is used. */
const mounted = (page: Page) => page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly);
/** The footer Book a call, which carries no path or problem of its own. */
const footerBook = (page: Page) => page.locator(`a.pf__btn[href*="${BOOKING}"]`);
const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);
const bookCalls = async (page: Page) => (await calls(page)).filter((c) => c[0].startsWith('trackBook'));
/** GA4 hits as gtag queued them: dataLayer holds `arguments` objects. */
const gaEvents = (page: Page) =>
  page.evaluate(() => ((window as any).dataLayer ?? []).map((a: ArrayLike<unknown>) => Array.from(a)).filter((a: unknown[]) => a[0] === 'event'));

/** Picks the first free time, which leads to the form. */
async function pickTime(page: Page) {
  await dialog(page).locator('[data-at]').first().click();
  await expect(dialog(page).locator('.bk-form')).toBeVisible();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // the window sets the focus one frame later
}
async function fillForm(page: Page) {
  const d = dialog(page);
  await d.locator('input[name="name"]').fill('Ada Tester');
  await d.locator('input[name="email"]').fill('ada@acme.example.test');
}
const send = (page: Page) => dialog(page).getByRole('button', { name: 'Book the call' }).click();
async function bookTheCall(page: Page) {
  await pickTime(page);
  await fillForm(page);
  await send(page);
  await expect(dialog(page).locator('.bk-done')).toBeVisible();
}

test.describe('Book a call dialog: every React page', () => {
  // the last one has no page, so it answers with the not-found page
  for (const path of ['/', '/contact/', '/about/', '/gtm/', '/privacy/', '/insights/measure-mature-cohorts/', '/no-such-page/']) {
    test(`a plain click on Book a call opens the dialog on ${path}`, async ({ page, context }) => {
      const wire = await stubWire(page);
      await page.goto(path);
      await mounted(page);
      const link = bookLink(page);
      await link.scrollIntoViewIfNeeded();
      const popups: string[] = [];
      context.on('page', (p) => popups.push(p.url()));
      const before = page.url();
      await link.click();
      await expect(dialog(page)).toHaveAttribute('open', '');
      await expect(page.getByRole('dialog', { name: 'Book a call' })).toBeVisible();
      await expect(dialog(page).locator('[data-at]').first()).toBeVisible();
      expect(page.url()).toBe(before);
      expect(popups).toEqual([]);
      expect(wire.thirdParty.filter((h) => h.endsWith('cal.com'))).toEqual([]); // no frame and no script of Cal.com
      // The link itself still goes to Cal.com.
      await expect(link).toHaveAttribute('href', new RegExp(BOOKING.replace(/\./g, '\\.')));

      await dialog(page).locator('.bk-close').click();
      await expect(dialog(page)).not.toHaveAttribute('open', '');
    });
  }

  test('a modifier click leaves the dialog closed and opens Cal.com', async ({ page, context }) => {
    test.skip(test.info().project.name === 'mobile-safari', 'a phone has no modifier click');
    await stubWire(page);
    await page.goto('/contact/');
    const link = bookLink(page);
    await link.scrollIntoViewIfNeeded();
    const toCal = context.waitForEvent('request', (r) => r.url().includes(BOOKING));
    await link.click({ modifiers: ['ControlOrMeta'] });
    await toCal;
    await page.waitForTimeout(300);
    expect(await dialog(page).count()).toBe(0);
  });

  test('without JavaScript the Book a call links are plain Cal.com links', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) => route.fulfill({ status: 204 }));
    for (const path of ['/', '/contact/', '/about/']) {
      await page.goto(path);
      const hrefs = await page.locator(`a[href*="${BOOKING}"]`).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      expect(hrefs.length, path).toBeGreaterThan(0);
      for (const h of hrefs) expect(h).toMatch(/^https:\/\/cal\.com\/wojciech-luszczynski\/30-minutes/);
      expect(await page.locator('dialog.bk-dialog').count()).toBe(0);
    }
    await ctx.close();
  });

  test('/#book opens the window on load; the form stores the lead with what the address says, then books the picked time', async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto('/?problem=leads-go-cold&role=sales#book');
    await bookTheCall(page);
    expect(wire.leads).toHaveLength(1);
    expect(wire.leads[0]).toMatchObject({ name: 'Ada Tester', email: 'ada@acme.example.test', consent: true, problem: 'leads-go-cold', role: 'sales', timeZone: expect.any(String) });
    // the alert mail names the same time that Cal.com gets
    expect(Date.parse(String(wire.leads[0].pickedAt))).toBe(Date.parse(String(wire.cal.free[0])));
    expect(wire.cal.bookings).toHaveLength(1);
    expect(wire.cal.bookings[0]).toMatchObject({ start: wire.cal.free[0], attendee: { name: 'Ada Tester', language: 'en' }, metadata: { leadId: LEAD_ID } });
    expect(wire.cal.bookings[0].bookingFieldsResponses.notes).toContain('Problem: Leads go cold');
    await expect(dialog(page).locator('.bk-done')).toContainText('ada@acme.example.test');
    await expect(dialog(page).getByRole('link', { name: 'Change or cancel' })).toHaveAttribute('href', 'https://cal.com/booking/stub-uid');
    expect(wire.thirdParty.filter((h) => h.endsWith('cal.com'))).toEqual([]);
  });

  test('shows five working days and full hours, and the arrows turn to the next five', async ({ page }) => {
    await stubWire(page);
    await page.goto('/#book');
    const days = () => dialog(page).locator('[data-day]').evaluateAll((b) => b.map((e) => (e as HTMLElement).dataset.day));
    await expect(dialog(page).locator('[data-day]')).toHaveCount(5);
    expect(await days()).toEqual(workdays(5));
    await expect(dialog(page).locator('[data-at]')).toHaveCount(3); // 09:30 is left out
    await dialog(page).getByRole('button', { name: 'Later weeks' }).click();
    expect(await days()).toEqual(workdays(7).slice(5));
    await expect(dialog(page).getByRole('button', { name: 'Later weeks' })).toBeDisabled();
    await dialog(page).getByRole('button', { name: 'Earlier weeks' }).click();
    expect(await days()).toEqual(workdays(5));
  });

  test('"Change the time" goes back to the calendar and keeps the form', async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto('/#book');
    await pickTime(page);
    await fillForm(page);
    await dialog(page).getByRole('button', { name: 'Change the time' }).click();
    await expect(dialog(page).locator('[data-at][aria-pressed="true"]')).toBeFocused();
    await dialog(page).locator('[data-at]').nth(1).click();
    await expect(dialog(page).locator('input[name="name"]')).toHaveValue('Ada Tester');
    await send(page);
    await expect(dialog(page).locator('.bk-done')).toBeVisible();
    expect(wire.cal.bookings[0].start).toBe(wire.cal.free[2]);
  });

  test('an empty form names its two errors, takes the focus to the first and sends nothing', async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto('/#book');
    await pickTime(page);
    await send(page);
    await expect(dialog(page).locator('.bk-err')).toHaveText(['Add your name', 'Add an email I can reply to']);
    await expect(dialog(page).locator('input[name="name"]')).toBeFocused();
    expect([wire.leads.length, wire.cal.bookings.length]).toEqual([0, 0]);
  });

  test('works with the keyboard alone: arrows walk the free days, Escape closes', async ({ page }) => {
    test.skip(test.info().project.name === 'mobile-safari', 'a phone has no keyboard');
    await stubWire(page);
    await page.goto('/#book');
    const picked = dialog(page).locator('[data-day][aria-pressed="true"]');
    await expect(picked).toBeVisible();
    const first = await picked.getAttribute('data-day');
    await picked.focus();
    await page.keyboard.press('ArrowRight');
    await expect(picked).not.toHaveAttribute('data-day', first!);
    await expect(picked).toBeFocused();
    await dialog(page).locator('[data-at]').first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(dialog(page).locator('[data-at]').nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog(page).locator('input[name="name"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).not.toHaveAttribute('open', '');
  });
});

test.describe('Book a call dialog: when Cal.com does not play along', () => {
  test('times that do not load leave a retry, Cal.com and the mail address', async ({ page }) => {
    const wire = await stubWire(page);
    wire.cal.slots = 'down';
    await page.goto('/#book');
    const alert = dialog(page).getByRole('alert');
    await expect(alert).toContainText('The calendar did not load.');
    await expect(alert.getByRole('link', { name: 'Book on Cal.com' })).toHaveAttribute('href', new RegExp(`^https://${BOOKING}`));
    await expect(alert.getByRole('link', { name: 'hello@wojciech.io' })).toHaveAttribute('href', 'mailto:hello@wojciech.io');
    wire.cal.slots = 'ok';
    await alert.getByRole('button', { name: 'Try again' }).click();
    await expect(dialog(page).locator('[data-at]').first()).toBeVisible();
  });

  test('with no free times there is the mail address', async ({ page }) => {
    const wire = await stubWire(page);
    wire.cal.slots = 'none';
    await page.goto('/#book');
    await expect(dialog(page).locator('.bk-none').getByRole('link', { name: 'hello@wojciech.io' })).toBeVisible();
  });

  test('a time taken in the meantime leads back to fresh times and keeps the form', async ({ page }) => {
    const wire = await stubWire(page);
    wire.cal.booking = 'taken';
    await page.goto('/#book');
    await pickTime(page);
    await fillForm(page);
    await send(page);
    await expect(dialog(page).getByRole('alert')).toContainText('Someone just took that time.');
    const gone = Date.parse(wire.cal.bookings[0].start);
    await expect(dialog(page).locator(`[data-at="${gone}"]`)).toHaveCount(0);
    await expect(dialog(page).locator('[data-at]').first()).toBeFocused();
    wire.cal.booking = 'ok';
    await pickTime(page);
    await expect(dialog(page).locator('input[name="name"]')).toHaveValue('Ada Tester');
    await send(page);
    await expect(dialog(page).locator('.bk-done')).toBeVisible();
    expect(wire.cal.bookings).toHaveLength(2);
  });

  test('a refusal keeps the form and links to that day on Cal.com with the lead', async ({ page }) => {
    const wire = await stubWire(page);
    wire.cal.booking = 'refused';
    await page.goto('/#book');
    await pickTime(page);
    await fillForm(page);
    await send(page);
    const alert = dialog(page).getByRole('alert');
    await expect(alert).toContainText('The calendar did not take this booking.');
    const to = new URL((await alert.getByRole('link', { name: 'Book on Cal.com' }).getAttribute('href'))!);
    expect(to.searchParams.get('metadata[leadId]')).toBe(LEAD_ID);
    expect(to.searchParams.get('date')).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(to.href).not.toMatch(/tester|acme/i);
    await expect(dialog(page).locator('input[name="name"]')).toHaveValue('Ada Tester');
  });

  test('no answer to a booking never says booked, and never says taken on the next try', async ({ page }) => {
    const wire = await stubWire(page);
    wire.cal.booking = 'silent';
    await page.goto('/#book');
    await pickTime(page);
    await fillForm(page);
    await send(page);
    await expect(dialog(page).getByRole('alert')).toContainText('If an invitation is in your inbox, the call is booked.');
    wire.cal.booking = 'taken';
    await send(page);
    await expect.poll(() => wire.cal.bookings.length).toBe(2);
    await expect(dialog(page).getByRole('alert')).toContainText('If an invitation is in your inbox, the call is booked.');
    await expect(dialog(page).locator('.bk-done')).toHaveCount(0);
  });

  test('a lead that cannot be stored does not stop the call, and the note says what the lead would have', async ({ page }) => {
    const wire = await stubWire(page);
    await page.route('**/api/lead', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
    await page.goto('/?problem=leads-go-cold#book');
    await pickTime(page);
    await fillForm(page);
    await dialog(page).locator('textarea[name="topic"]').fill('Nobody calls back');
    await send(page);
    await expect(dialog(page).locator('.bk-done')).toBeVisible();
    expect(wire.cal.bookings[0]).not.toHaveProperty('metadata');
    expect(wire.cal.bookings[0].bookingFieldsResponses.notes).toBe('Nobody calls back\nProblem: Leads go cold');
  });
});

test.describe('Book a call dialog: languages and sizes', () => {
  for (const [path, button, dir] of [['/pl/', 'Rezerwuję', 'ltr'], ['/ar/', 'احجز المكالمة', 'rtl']] as const) {
    test(`${path} speaks its language and fits a 320 px phone`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      const wire = await stubWire(page);
      await page.goto(`${path}#book`);
      const fits = () => dialog(page).evaluate((d) => [...d.querySelectorAll('.bk, .bk-work, .bk-done')].every((e) => e.scrollWidth <= e.clientWidth + 1));
      await expect(page.locator('html')).toHaveAttribute('dir', dir);
      await expect(dialog(page).locator('[data-at]').first()).toBeAttached();
      expect(await fits()).toBe(true);
      await pickTime(page);
      await fillForm(page);
      expect(await fits()).toBe(true);
      await expect(dialog(page).locator('.bk-foot .q-btn')).toHaveText(button);
      await dialog(page).locator('.bk-foot .q-btn').click();
      await expect(dialog(page).locator('.bk-done')).toBeVisible();
      expect(await fits()).toBe(true);
      expect(wire.cal.bookings[0].attendee.language).toBe(path.slice(1, 3));
      expect(await dialog(page).innerText()).not.toMatch(/1:1 call|Guest|is booked|invitation|calendar/);
    });
  }

  test('a day of the week is never taken for an English word ("Do" is Thursday in German)', async ({ page }) => {
    await stubWire(page);
    await page.goto('/de/#book');
    const names = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    await expect(dialog(page).locator('.bk-day small')).toHaveText(workdays(5).map((d) => names[new Date(d).getUTCDay()]));
  });

  test('is one ticket from the first step to the last: the picked hour and the guest stand on it', async ({ page }) => {
    await stubWire(page);
    await page.goto('/#book');
    const top = dialog(page).locator('.bk-top');
    await expect(top).toContainText('1:1 call');
    await expect(top.locator('.bk-clock')).toHaveAttribute('aria-hidden', 'true'); // no hour yet, only its place
    const at = await dialog(page).locator('[data-at]').first().innerText();
    const digits = at.replace(/\s*[ap]m$/i, '');
    await pickTime(page);
    await expect(top.locator('.bk-clock.is-lit > span')).toHaveText(digits);
    await fillForm(page);
    await send(page);
    await expect(dialog(page).locator('.bk-done')).toContainText('Ada Tester');
    await expect(top.locator('.bk-clock.is-lit > span')).toHaveText(digits);
    await expect(dialog(page).getByRole('heading', { name: 'Your call is booked' })).toBeFocused();
  });

  test('the confirmation takes the focus on a slow device too', async ({ page }) => {
    // React draws in one task and runs the effects of that drawing in a later one. On a slow device the answer of Cal.com comes in
    // between, and the focus used to go to the heading of the step before and never to this one. From the click on, the tasks of
    // React are 300 ms apart and each uses up its time, and the answer comes between the second and the third.
    await page.addInitScript(() => {
      const w = window as unknown as { __slow?: boolean }, now = performance.now.bind(performance);
      const send = MessagePort.prototype.postMessage as (...a: unknown[]) => void;
      let ahead = 0;
      performance.now = () => now() + (w.__slow ? (ahead += 3) : ahead);
      MessagePort.prototype.postMessage = function (this: MessagePort, ...args: unknown[]) {
        if (w.__slow) setTimeout(() => send.apply(this, args), 300);
        else send.apply(this, args);
      };
    });
    await stubWire(page);
    await page.route('https://api.cal.com/v2/bookings', async (route) => {
      if (route.request().method() === 'POST') await new Promise((done) => { setTimeout(done, 740); });
      return route.fallback();
    });
    await page.goto('/#book');
    await pickTime(page);
    await fillForm(page);
    await page.evaluate(() => { (window as unknown as { __slow?: boolean }).__slow = true; });
    await send(page);
    await expect(dialog(page).getByRole('heading', { name: 'Your call is booked' })).toBeFocused();
  });

  test('loads its picture only after the window opens', async ({ page }) => {
    await stubWire(page);
    const pics: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/assets/book/')) pics.push(new URL(r.url()).pathname.split('/').pop()!); });
    await page.goto('/contact/');
    await page.waitForLoadState('load');
    expect(pics).toEqual([]);
    await page.goto('/contact/#book');
    await page.reload();
    await expect.poll(() => [...new Set(pics)]).toEqual(['host.webp']);
  });
});

test.describe('Book a call dialog: measurement after consent', () => {
  test('the form and the booking reach PostHog and GA4 after consent, with no personal data', async ({ page }) => {
    const wire = await stubWire(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/?problem=funnel-drops');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    await expect.poll(() => wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);

    await footerBook(page).scrollIntoViewIfNeeded();
    await footerBook(page).click();
    await expect(dialog(page)).toHaveAttribute('open', '');
    await bookTheCall(page);

    // The test of the three openings is off (hero-test.ts), so no step names a version.
    const props = { problem: 'funnel-drops', role: null, path: null };
    await expect.poll(() => bookCalls(page)).toEqual([['trackBookStep1Submitted', props], ['trackBookBooked', props]]);
    await expect.poll(async () => (await gaEvents(page)).filter((e: unknown[]) => String(e[1]).startsWith('book_')).map((e: unknown[]) => e[1])).toEqual(['book_step1_submitted', 'book_booked']);

    const sent = JSON.stringify([await calls(page), await gaEvents(page)]);
    for (const personal of ['Ada', 'ada@', 'acme', LEAD_ID]) expect(sent).not.toContain(personal);
    // The click that opened the dialog is still counted as the Book a call CTA.
    expect((await calls(page)).filter((c) => c[0] === 'trackCtaClicked').map((c) => c[1]?.label)).toContain('Book a call');
  });

  test('a click made before React has loaded is counted once, with its place', async ({ page }) => {
    await stubWire(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    let release = () => {};
    const gate = new Promise<void>((r) => { release = r; });
    await page.route(/\/revolution\/assets\/home\/home\.js/, async (route) => { await gate; await route.continue(); });
    await page.goto('/', { waitUntil: 'commit' });
    await footerBook(page).click();
    release();
    await expect(dialog(page)).toHaveAttribute('open', '');
    const counted = async () => (await calls(page)).filter((c) => c[0] === 'trackCtaClicked' || c[0] === 'trackOutboundClicked').map((c) => [c[0], c[1]?.label, c[1]?.location]);
    await expect.poll(counted).toEqual([['trackCtaClicked', 'Book a call', 'footer']]);
    await page.waitForTimeout(600);
    expect(await counted()).toHaveLength(1);
  });

  test('before consent the form and the booking are counted cookieless, with no personal data', async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' })); // the consent bar waits while it would sit on the Home prompt
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await footerBook(page).scrollIntoViewIfNeeded();
    await footerBook(page).click();
    await bookTheCall(page);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackBookBooked')).toBe(true);

    expect(wire.leads).toHaveLength(1);
    expect(JSON.stringify([await calls(page), await gaEvents(page)])).not.toMatch(/ada|acme/i);
    await expectCookieless(page);
  });

  test('after the visitor declines the form and the booking are counted cookieless', async ({ page }) => {
    await stubWire(page);
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' })); // the consent bar waits while it would sit on the Home prompt
    await page.locator('#cookie-decline').click();
    await footerBook(page).scrollIntoViewIfNeeded();
    await footerBook(page).click();
    await bookTheCall(page);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackBookBooked')).toBe(true);
    await expectCookieless(page);
  });
});
