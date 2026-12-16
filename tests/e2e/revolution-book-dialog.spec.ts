import { test, expect, type Page } from '@playwright/test';

/**
 * The Book a call dialog of the React pages (apps/revolution-home/src/book-dialog.tsx, book.tsx).
 *
 * 1. A plain click on a Book a call link opens the two-step form in a dialog on every React page. The link
 *    keeps its Cal.com href, so a modifier click and a reader without JavaScript still reach Cal.com.
 * 2. The two steps reach PostHog and GA4 only after consent (consent-analytics.ts), without personal data.
 *
 * Nothing leaves the machine: /api/lead is answered here, Cal.com is a stand-in window.Cal whose events are
 * fired by hand (book.tsx uses a window.Cal that is already there), and every other host gets an empty answer.
 * Measurement is tested at `/`, like revolution-home-tracking.spec.ts, because the /revolution/ preview
 * measures nothing on purpose.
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
  export const initAfterConsent = () => c.push(['initAfterConsent']);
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

/** Cal.com stand-in: records the inline config and the event callbacks. */
const CAL_STUB = () => {
  const w = window as any;
  w.__calOn = {};
  const api = (cmd: string, o: any) => {
    if (cmd === 'on') w.__calOn[o.action] = o.callback;
    if (cmd === 'inline') w.__calInline = o;
  };
  const Cal: any = (cmd: string, ns: string) => {
    if (cmd === 'init') Cal.ns[ns] = api;
  };
  Cal.ns = {};
  Cal.q = [];
  Cal.loaded = true;
  w.Cal = Cal;
};

/** Reports a finished booking, once the calendar step has registered for it. */
const finishBooking = async (page: Page) => {
  await page.waitForFunction(() => typeof (window as any).__calOn?.bookingSuccessfulV2 === 'function');
  await page.evaluate(() => (window as any).__calOn.bookingSuccessfulV2());
};

interface Wire {
  gtm: string[];
  thirdParty: string[];
  analyticsChunk: string[];
  leads: Record<string, unknown>[];
}

/** No third party, /api/lead answered here, the analytics chunk replaced by a recorder; `atRoot` serves the shell at `/`. */
async function stubWire(page: Page, atRoot?: string): Promise<Wire> {
  const wire: Wire = { gtm: [], thirdParty: [], analyticsChunk: [], leads: [] };
  await page.addInitScript(CAL_STUB);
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
  if (atRoot) {
    const shell = await (await page.request.get(atRoot)).text();
    await page.route(/^https?:\/\/[^/]+\/(\?[^#]*)?$/, (route) =>
      route.request().resourceType() === 'document'
        ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: shell })
        : route.fallback(),
    );
  }
  return wire;
}

const dialog = (page: Page) => page.locator('dialog.bk-dialog');
const bookLink = (page: Page) => page.locator(`a[href*="${BOOKING}"] >> visible=true`).first();
/** The footer Book a call, which carries no path or problem of its own. */
const footerBook = (page: Page) => page.locator(`a.pf__btn[href*="${BOOKING}"]`);
const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);
const bookCalls = async (page: Page) => (await calls(page)).filter((c) => c[0].startsWith('trackBook'));
/** GA4 hits as gtag queued them: dataLayer holds `arguments` objects. */
const gaEvents = (page: Page) =>
  page.evaluate(() => ((window as any).dataLayer ?? []).map((a: ArrayLike<unknown>) => Array.from(a)).filter((a: unknown[]) => a[0] === 'event'));

async function fillStep1(page: Page) {
  const d = dialog(page);
  await d.locator('input[name="name"]').fill('Ada Tester');
  await d.locator('input[name="email"]').fill('ada@acme.example.test');
  await d.locator('input[name="company"]').fill('Acme');
  await d.locator('.bk-opts label', { hasText: '20 to 100' }).click();
  await d.locator('.bk-btn').click();
  await expect(d.locator('.bk-cal')).toBeAttached();
}

test.describe('Book a call dialog: every React page', () => {
  for (const shell of ['index.html', 'contact.html', 'about.html', 'gtm.html', 'privacy.html', 'insight.html', '404.html']) {
    test(`a plain click on Book a call opens the dialog on ${shell}`, async ({ page, context }) => {
      const wire = await stubWire(page);
      await page.goto(`/revolution/${shell}`);
      const link = bookLink(page);
      await link.scrollIntoViewIfNeeded();
      const popups: string[] = [];
      context.on('page', (p) => popups.push(p.url()));
      const before = page.url();
      await link.click();
      await expect(dialog(page)).toHaveAttribute('open', '');
      await expect(dialog(page).locator('h2')).toHaveText('Book a call');
      expect(page.url()).toBe(before);
      expect(popups).toEqual([]);
      expect(wire.thirdParty.filter((h) => h.endsWith('cal.com'))).toEqual([]);
      // The link itself still goes to Cal.com.
      await expect(link).toHaveAttribute('href', new RegExp(BOOKING.replace(/\./g, '\\.')));

      await dialog(page).locator('.bk-close').click();
      await expect(dialog(page)).not.toHaveAttribute('open', '');
    });
  }

  test('a modifier click leaves the dialog closed and opens Cal.com', async ({ page, context }) => {
    test.skip(test.info().project.name === 'mobile-safari', 'a phone has no modifier click');
    await stubWire(page);
    await page.goto('/revolution/contact.html');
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
    for (const shell of ['index.html', 'contact.html', 'about.html']) {
      await page.goto(`/revolution/${shell}`);
      const hrefs = await page.locator(`a[href*="${BOOKING}"]`).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      expect(hrefs.length, shell).toBeGreaterThan(0);
      for (const h of hrefs) expect(h).toMatch(/^https:\/\/cal\.com\/wojciech-luszczynski\/30-minutes/);
      expect(await page.locator('dialog.bk-dialog').count()).toBe(0);
    }
    await ctx.close();
  });

  test('/revolution/#book opens the dialog on load, with chips from the address', async ({ page }) => {
    await stubWire(page);
    await page.goto('/revolution/?problem=leads-go-cold&role=sales#book');
    await expect(dialog(page)).toHaveAttribute('open', '');
    await expect(dialog(page).locator('.bk-chips li')).toHaveText(['Problem: Leads go cold', 'I am: Sales']);
  });

  test('step 1 stores the lead and step 2 hands Cal.com the lead id, never the real calendar', async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto('/revolution/');
    await bookLink(page).scrollIntoViewIfNeeded();
    await bookLink(page).click();
    await fillStep1(page);
    expect(wire.leads).toHaveLength(1);
    expect(wire.leads[0]).toMatchObject({ name: 'Ada Tester', email: 'ada@acme.example.test', consent: true, teamSize: '20 to 100', newsletter: false });
    const inline = await page.evaluate(() => (window as any).__calInline);
    expect(inline.calLink).toBe('wojciech-luszczynski/30-minutes');
    expect(inline.config['metadata[leadId]']).toBe(LEAD_ID);
    expect(wire.thirdParty.filter((h) => h.endsWith('cal.com'))).toEqual([]);
  });

  test('the newsletter box starts empty, and a tick goes out with the lead', async ({ page }) => {
    const wire = await stubWire(page);
    await page.goto('/revolution/?problem=leads-go-cold#book');
    const box = dialog(page).locator('.bk-check input');
    await expect(box).not.toBeChecked();
    await box.check();
    await fillStep1(page);
    expect(wire.leads).toHaveLength(1);
    expect(wire.leads[0]).toMatchObject({ email: 'ada@acme.example.test', newsletter: true });
  });
});

test.describe('Book a call dialog: measurement after consent', () => {
  test('both steps reach PostHog and GA4 after consent, with no personal data', async ({ page }) => {
    const wire = await stubWire(page, '/revolution/index.html');
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/?problem=funnel-drops');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    await expect.poll(() => wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);

    await footerBook(page).scrollIntoViewIfNeeded();
    await footerBook(page).click();
    await expect(dialog(page)).toHaveAttribute('open', '');
    await fillStep1(page);

    // The visitor is in the test of the three openings, so both steps name the one that was on screen.
    const hero = await page.evaluate(() => document.documentElement.dataset.hero);
    expect(['a', 'b', 'c']).toContain(hero);
    const props = { problem: 'funnel-drops', role: null, path: null, team_size: '20 to 100', hero_variant: hero };
    await expect.poll(() => bookCalls(page)).toEqual([['trackBookStep1Submitted', props]]);
    await expect.poll(async () => (await gaEvents(page)).filter((e: unknown[]) => String(e[1]).startsWith('book_'))).toEqual([['event', 'book_step1_submitted', props]]);

    await finishBooking(page);
    await expect(dialog(page).locator('.bk-done')).toBeVisible();
    await expect.poll(() => bookCalls(page)).toEqual([['trackBookStep1Submitted', props], ['trackBookBooked', props]]);
    await expect.poll(async () => (await gaEvents(page)).filter((e: unknown[]) => String(e[1]).startsWith('book_')).map((e: unknown[]) => e[1])).toEqual(['book_step1_submitted', 'book_booked']);

    const sent = JSON.stringify([await calls(page), await gaEvents(page)]);
    for (const personal of ['Ada', 'ada@', 'Acme', LEAD_ID]) expect(sent).not.toContain(personal);
    // The click that opened the dialog is still counted as the Book a call CTA.
    expect((await calls(page)).filter((c) => c[0] === 'trackCtaClicked').map((c) => c[1]?.label)).toContain('Book a call');
  });

  test('a click made before React has loaded is counted once, with its place', async ({ page }) => {
    await stubWire(page, '/revolution/index.html');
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

  test('before consent both steps send nothing', async ({ page }) => {
    const wire = await stubWire(page, '/revolution/index.html');
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await footerBook(page).scrollIntoViewIfNeeded();
    await footerBook(page).click();
    await fillStep1(page);
    await finishBooking(page);
    await expect(dialog(page).locator('.bk-done')).toBeVisible();
    await page.waitForTimeout(1000);

    expect(wire.leads).toHaveLength(1);
    expect(await calls(page)).toEqual([]);
    expect(await gaEvents(page)).toEqual([]);
    expect(wire.analyticsChunk).toEqual([]);
    expect(wire.gtm).toEqual([]);
  });

  test('after the visitor declines both steps send nothing', async ({ page }) => {
    const wire = await stubWire(page, '/revolution/index.html');
    await page.goto('/');
    await page.locator('#cookie-decline').click();
    await footerBook(page).scrollIntoViewIfNeeded();
    await footerBook(page).click();
    await fillStep1(page);
    await finishBooking(page);
    await page.waitForTimeout(1000);
    expect(await calls(page)).toEqual([]);
    expect(wire.analyticsChunk).toEqual([]);
    expect(wire.gtm).toEqual([]);
  });
});
