import { test, expect, type Page } from '@playwright/test';

/**
 * Measurement on the React Home, before `/` ever switches to it.
 *
 * The React pages (apps/revolution-home) are static shells that load assets/home/home.js. They have to
 * behave like the Astro Home on three counts: the consent bar, the consent gate on GA4 and PostHog, and
 * the click tracking of CTAs tagged with data-mp-cta (apps/revolution-home/src/consent-analytics.ts, a
 * copy of the logic in ConsentAnalytics.astro, which stays untouched while `/` is the Astro Home).
 *
 * The /revolution/ preview is noindex and measures nothing on purpose (home-forms-analytics.spec.ts keeps
 * it that way), so this spec serves the same shell at `/`, where the public site will be. That is exactly
 * what the switch does, and it needs no change to the Astro Home.
 *
 * PostHog has no project key in CI, so the analytics chunk is replaced by a recorder with the same
 * exports. What is under test is what this repo owns: the tags, the consent gate and the click delegation.
 */

type Call = [string, Record<string, unknown>?];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});
test.setTimeout(60_000);

const RECORDER = `
  const c = (window.__calls = window.__calls || []);
  export const initAfterConsent = () => c.push(['initAfterConsent']);
  export const optOut = () => c.push(['optOut']);
  export const trackPageViewed = (p) => c.push(['trackPageViewed', p]);
  export const trackCtaClicked = (p) => c.push(['trackCtaClicked', p]);
  export const trackNewsletterCtaClicked = (p) => c.push(['trackNewsletterCtaClicked', p]);
  export const trackOutboundClicked = (p) => c.push(['trackOutboundClicked', p]);
  export const trackArticleViewed = (p) => c.push(['trackArticleViewed', p]);
  export const trackArticleScrollDepth = (p) => c.push(['trackArticleScrollDepth', p]);
`;

interface Wire {
  gtm: string[];
  thirdParty: string[];
  analyticsChunk: string[];
}

/** Serve the React Home at `/`, answer every third party with a stub and replace the analytics chunk with a recorder. */
async function serveReactHomeAtRoot(page: Page): Promise<Wire> {
  const wire: Wire = { gtm: [], thirdParty: [], analyticsChunk: [] };
  const shell = await (await page.request.get('/revolution/index.html')).text();
  expect(shell, 'the React shell').toContain('/revolution/assets/home/home.js');

  // Registered first, so it has the lowest priority: images, video and fonts are not needed here.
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
  await page.route(/^https?:\/\/[^/]+\/$/, (route) =>
    route.request().resourceType() === 'document'
      ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: shell })
      : route.fallback(),
  );
  return wire;
}

const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);
const ctaCalls = async (page: Page) => (await calls(page)).filter((c) => c[0] === 'trackCtaClicked').map((c) => c[1] as Record<string, string>);

/** The page opens Cal.com in a new tab on this click; only the count matters here. */
const swallowNavigation = (page: Page) => page.evaluate(() => window.addEventListener('click', (e) => e.preventDefault(), true));

const bookCall = (page: Page) => page.locator('a.pf__btn[href*="cal.com"]');
const espresso = (page: Page) => page.locator('a.pf__esp');

test.describe('React Home: consent and click tracking', () => {
  test('the footer "Book a call" and "AI Espresso" carry the same tags the Astro Home uses', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.goto('/');
    await expect(bookCall(page)).toBeAttached();
    await expect(bookCall(page)).toHaveAttribute('data-mp-cta', 'Book a call');
    await expect(bookCall(page)).toHaveAttribute('data-mp-location', 'footer');
    await expect(espresso(page)).toHaveAttribute('data-mp-cta', 'AI Espresso');
    await expect(espresso(page)).toHaveAttribute('data-mp-location', 'footer');
  });

  test('before consent a click on "Book a call" sends nothing, and nothing is requested', async ({ page }) => {
    const wire = await serveReactHomeAtRoot(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await swallowNavigation(page);
    await bookCall(page).scrollIntoViewIfNeeded();
    await bookCall(page).click();
    await page.waitForTimeout(1500);

    expect(await calls(page)).toEqual([]);
    expect(wire.analyticsChunk, 'analytics module fetched before consent').toEqual([]);
    expect(wire.gtm, 'gtag requested before consent').toEqual([]);
    expect(wire.thirdParty.filter((h) => /google|posthog/.test(h))).toEqual([]);
  });

  test('declining keeps a click on "Book a call" silent', async ({ page }) => {
    const wire = await serveReactHomeAtRoot(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await page.locator('#cookie-decline').click();
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'hidden');
    expect(await page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('declined');

    await swallowNavigation(page);
    await bookCall(page).scrollIntoViewIfNeeded();
    await bookCall(page).click();
    await page.waitForTimeout(1500);

    expect(await calls(page)).toEqual([]);
    expect(wire.gtm).toEqual([]);
    expect(wire.thirdParty.filter((h) => /google|posthog/.test(h))).toEqual([]);
  });

  test('after the visitor accepts, GA4 loads and a click on "Book a call" reaches the tracker once', async ({ page }) => {
    const wire = await serveReactHomeAtRoot(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await page.locator('#cookie-accept').click();
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'hidden');
    expect(await page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('accepted');

    await expect.poll(() => wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);

    await swallowNavigation(page);
    await bookCall(page).scrollIntoViewIfNeeded();
    await bookCall(page).click();
    await expect.poll(async () => (await ctaCalls(page)).map((c) => `${c.label}|${c.location}`)).toEqual(['Book a call|footer']);
    expect((await ctaCalls(page))[0].href).toMatch(/^https:\/\/cal\.com\/wojciech-luszczynski\//);
  });

  test('with consent stored, every tagged CTA on the page is counted, including AI Espresso', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed'), {
      message: 'page view never reached the tracker',
    }).toBe(true);
    // A stored choice means no banner to answer.
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'hidden');

    const tagged = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('[data-mp-cta]')].map((a) => `${a.dataset.mpCta}|${a.dataset.mpLocation}`),
    );
    expect(tagged.filter((t) => t.startsWith('Book a call')).length).toBeGreaterThanOrEqual(2);
    expect(tagged.filter((t) => t.startsWith('AI Espresso')).length).toBeGreaterThanOrEqual(2);

    await swallowNavigation(page);
    await page.evaluate(() => {
      for (const a of document.querySelectorAll('[data-mp-cta]')) {
        a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      }
    });
    const seen = (await ctaCalls(page)).map((c) => `${c.label}|${c.location}`);
    expect(seen.sort()).toEqual([...tagged].sort());
  });

  test('a real click on the footer "AI Espresso" card is counted', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    await swallowNavigation(page);
    await espresso(page).scrollIntoViewIfNeeded();
    await espresso(page).click();
    await expect.poll(async () => (await ctaCalls(page)).map((c) => c.label)).toEqual(['AI Espresso']);
  });

  // Book a call opens the dialog (book-dialog.tsx) on a plain click, so only a click that leaves for Cal.com,
  // with a modifier key, is outbound. A ctrl-click is dispatched, and the new tab swallowed, on every device.
  const modifierClick = (page: Page) => bookCall(page).dispatchEvent('click', { button: 0, ctrlKey: true, bubbles: true, cancelable: true });

  test('a modifier click on Book a call gets UTM parameters and, after consent, an outbound_clicked event', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    await swallowNavigation(page);
    await bookCall(page).scrollIntoViewIfNeeded();
    await modifierClick(page);

    await expect.poll(async () => (await calls(page)).filter((c) => c[0] === 'trackOutboundClicked').length).toBe(1);
    const out = (await calls(page)).find((c) => c[0] === 'trackOutboundClicked')![1] as Record<string, string>;
    expect(out.destination_host).toBe('cal.com');
    expect(out.original_href).toBe('https://cal.com/wojciech-luszczynski/30-minutes');
    expect(out.label).toBe('Book a call');
    const href = new URL(out.href);
    expect(href.searchParams.get('utm_medium')).toBe('referral');
    expect(href.searchParams.get('utm_campaign')).toBe('outbound');
    expect(await bookCall(page).getAttribute('href')).toBe(out.href);
    // The CTA click is counted with the href that already carries the UTM parameters, as on the Astro pages.
    expect((await ctaCalls(page))[0].href).toBe(out.href);
    await expect(page.locator('dialog.bk-dialog')).toHaveCount(0);
  });

  test('a plain click on Book a call opens the dialog: counted as the CTA, not as outbound', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    await bookCall(page).scrollIntoViewIfNeeded();
    await bookCall(page).click();

    await expect(page.locator('dialog.bk-dialog')).toHaveAttribute('open', '');
    await expect.poll(async () => (await ctaCalls(page)).map((c) => `${c.label}|${c.location}`)).toEqual(['Book a call|footer']);
    expect((await ctaCalls(page))[0].href).toBe('https://cal.com/wojciech-luszczynski/30-minutes');
    await page.waitForTimeout(500);
    expect((await calls(page)).filter((c) => c[0] === 'trackOutboundClicked')).toEqual([]);
    expect(await bookCall(page).getAttribute('href')).toBe('https://cal.com/wojciech-luszczynski/30-minutes');
  });

  test('before consent a modifier click on Book a call still gets its UTM parameters but sends nothing', async ({ page }) => {
    const wire = await serveReactHomeAtRoot(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await swallowNavigation(page);
    await bookCall(page).scrollIntoViewIfNeeded();
    await modifierClick(page);
    await expect(bookCall(page)).toHaveAttribute('href', /utm_medium=referral/);
    await page.waitForTimeout(1000);
    expect(await calls(page)).toEqual([]);
    expect(wire.analyticsChunk).toEqual([]);
  });

  test('the prompt submit and a chip are counted after consent, without the typed text', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.route('**/api/ask', (route) => route.fulfill({ status: 503, body: 'off' }));
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    const box = page.locator('.ask--big');
    await box.scrollIntoViewIfNeeded();

    await box.locator('.ask__chips button').first().click();
    await expect.poll(async () => (await ctaCalls(page)).map((c) => `${c.label}|${c.location}`)).toEqual(['Prompt chip|footer']);

    await box.locator('input[name="q"]').fill('my private question 4711');
    await box.locator('input[name="q"]').press('Enter');
    await expect.poll(async () => (await ctaCalls(page)).map((c) => `${c.label}|${c.location}`)).toEqual(['Prompt chip|footer', 'Prompt submit|footer']);
    expect(JSON.stringify(await calls(page))).not.toContain('4711');
  });

  test('before consent the prompt submit sends nothing', async ({ page }) => {
    const wire = await serveReactHomeAtRoot(page);
    await page.route('**/api/ask', (route) => route.fulfill({ status: 503, body: 'off' }));
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    const box = page.locator('.ask--big');
    await box.scrollIntoViewIfNeeded();
    await box.locator('input[name="q"]').fill('hello');
    await box.locator('input[name="q"]').press('Enter');
    await expect(box.locator('.chat')).toBeVisible();
    await page.waitForTimeout(1000);
    expect(await calls(page)).toEqual([]);
    expect(wire.analyticsChunk).toEqual([]);
  });

  test('case links on the Cases page and the lens pages are counted after consent', async ({ page }) => {
    await serveReactHomeAtRoot(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    for (const [path, expected] of [
      ['/revolution/cases.html', [/^Case\|cases_feature$/, /^Case\|cases_grid_[\w-]+$/]],
      ['/revolution/gtm.html', [/^Case\|lens_(link|related)$/]],
    ] as const) {
      const shell = await (await page.request.get(path)).text();
      await page.unroute(/^https?:\/\/[^/]+\/$/);
      await page.route(/^https?:\/\/[^/]+\/$/, (route) =>
        route.request().resourceType() === 'document' ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: shell }) : route.fallback(),
      );
      await page.goto('/');
      await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
      const tagged = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('[data-mp-cta="Case"]')].map((a) => `${a.dataset.mpCta}|${a.dataset.mpLocation}`));
      for (const re of expected) expect(tagged.some((t) => re.test(t)), `${path}: ${re} in ${tagged.join(', ')}`).toBe(true);

      await swallowNavigation(page);
      await page.evaluate(() => {
        for (const a of document.querySelectorAll('[data-mp-cta="Case"]')) a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      });
      const seen = (await ctaCalls(page)).filter((c) => c.label === 'Case').map((c) => `${c.label}|${c.location}`);
      expect(seen.sort()).toEqual([...tagged].sort());
      await page.evaluate(() => { (window as any).__calls = []; });
    }
  });
});
