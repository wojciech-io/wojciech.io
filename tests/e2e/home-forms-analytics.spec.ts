import { test, expect, type Page, type Route } from '@playwright/test';

/**
 * Measurement on `/` and the forms of the new Home have to work, and neither shows in a green build:
 *
 * - `/` serves the previous Home (Layout.astro) while the new Home is polished at /revolution/. The
 *   consent gate and the click delegation (ConsentAnalytics.astro) are shared by both, so those tests
 *   run on whatever is on `/`. The checks that depend on the new Home's own markup (its home script
 *   handles every "Book a call" click in the capture phase and stops it, so a bubble-phase tracker never
 *   saw one) run when `/` is the new Home and are skipped, with the reason, otherwise.
 * - The booking window and the newsletter form of the new Home are tested on /revolution/, where they live.
 *   The form only posts when the page runs on wojciech.io, so the page is shown to the browser as
 *   https://wojciech.io (served from the local build) and every third party is answered by a stub.
 *   Nothing leaves the machine and no real address is used.
 *
 * PostHog has no project key in CI, so the analytics module is replaced by a
 * recorder with the same exports. That keeps the check on what this repo owns:
 * the tags, the consent gate and the click delegation.
 */

const ORIGIN = 'https://wojciech.io';
const FAKE_EMAIL = 'forms-check@example.invalid';

type Call = [string, Record<string, unknown>?];

// The Home animates a lot (WebGL, pinned sections). Reduced motion turns that off, which keeps these
// checks fast and deterministic on a CI runner without a GPU; clicks, forms and consent behave the same.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});
// The Home is a large page and a shared CI runner is slow; the default 30 s is tight for a page load plus clicks.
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
  subscribe: Array<Record<string, unknown>>;
}

/** Answer every third party with a stub and replace the analytics module with a recorder. */
async function stubThirdParties(page: Page): Promise<Wire> {
  const wire: Wire = { gtm: [], thirdParty: [], subscribe: [] };

  // Registered first, so it has the lowest priority. The Home carries hundreds of images, video and
  // fonts that none of these checks need, and loading them makes a busy runner miss the timeouts.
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

  await page.route(/\/_astro\/analytics\.[\w-]+\.js$/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: RECORDER }),
  );
  return wire;
}

/**
 * The same, and the page is shown to the browser as https://wojciech.io, served from the local
 * build. Needed only where the page checks its host (the newsletter form posts on wojciech.io
 * and nowhere else). Images, video and fonts are skipped: the form does not need them.
 */
async function asProduction(
  page: Page,
  baseURL: string,
  api?: (route: Route) => Promise<void> | void,
): Promise<Wire> {
  const wire = await stubThirdParties(page);

  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/subscribe') {
      wire.subscribe.push(JSON.parse(route.request().postData() ?? '{}'));
      return api
        ? api(route)
        : route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    }
    if (url.pathname.startsWith('/cdn-cgi/')) return route.fulfill({ status: 204 });
    if (/^\/_astro\/analytics\.[\w-]+\.js$/.test(url.pathname)) return route.fulfill({ status: 200, contentType: 'application/javascript', body: RECORDER });
    if (['image', 'media', 'font'].includes(route.request().resourceType())) return route.abort();
    const local = new URL(url.pathname + url.search, baseURL).toString();
    // A test can end while files are still on their way; the page is gone by then and the late
    // answer is not an error worth failing on.
    try {
      return await route.fulfill({ response: await route.fetch({ url: local }) });
    } catch {
      return route.abort().catch(() => {});
    }
  });

  return wire;
}

const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);

/** The new Home (built from the preview) has a `.c3h` section; the previous Home does not. */
const newHomeOnRoot = async (page: Page) => (await page.locator('.c3h').count()) > 0;

test.describe('`/`: click tracking and consent', () => {
  test('every tagged CTA on `/` reaches the click tracker after consent', async ({ page }) => {
    await stubThirdParties(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed'), {
      message: 'page view never reached the tracker',
    }).toBe(true);

    const tagged = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('[data-mp-cta]')].map((a) => ({
        label: a.dataset.mpCta,
        location: a.dataset.mpLocation,
      })),
    );
    if (await newHomeOnRoot(page)) {
      // Booking in the header, the footer band (button and text link) and the menu; newsletter in
      // the menu, the footer, the sign-up section and the reel card.
      expect(tagged.filter((t) => t.label === 'Book a call').length).toBeGreaterThanOrEqual(4);
      expect(tagged.filter((t) => t.label === 'AI Espresso').length).toBeGreaterThanOrEqual(4);
    } else {
      expect(tagged.length, 'the previous Home has no tagged CTA at all').toBeGreaterThanOrEqual(1);
    }

    // The page navigates and opens the booking window on these clicks. Neither matters here.
    await page.evaluate(() => {
      window.addEventListener('click', (e) => e.preventDefault(), true);
      for (const a of document.querySelectorAll('[data-mp-cta]')) {
        a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      }
    });

    const seen = (await calls(page))
      .filter((c) => c[0] === 'trackCtaClicked')
      .map((c) => `${c[1]!.label}|${c[1]!.location}`);
    for (const t of tagged) {
      expect(seen, `${t.label} / ${t.location} was clicked and not counted`).toContain(`${t.label}|${t.location}`);
    }
  });

  test('a real click on the footer "Book a call" button is counted and opens the booking window', async ({ page }) => {
    await stubThirdParties(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    test.skip(!(await newHomeOnRoot(page)), 'The new Home is at /revolution/ for now; this click is on its footer band.');
    const button = page.locator('a.ft__lap');
    await button.scrollIntoViewIfNeeded();
    await button.click();

    await expect(page.locator('#bk')).toBeVisible();
    await expect
      .poll(async () => (await calls(page)).filter((c) => c[0] === 'trackCtaClicked').map((c) => c[1]))
      .toContainEqual({ label: 'Book a call', href: '#book', location: 'cta_band' });
  });

  test('before consent nothing is requested, and declining keeps it that way', async ({ page }) => {
    const wire = await stubThirdParties(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await page.waitForTimeout(1500);
    expect(wire.gtm, 'gtag requested before consent').toEqual([]);
    expect(wire.thirdParty.filter((h) => /google|posthog/.test(h))).toEqual([]);

    await page.locator('#cookie-decline').click();
    await page.waitForTimeout(1500);
    expect(wire.gtm).toEqual([]);
    expect(wire.thirdParty.filter((h) => /google|posthog/.test(h))).toEqual([]);
  });

  test('accepting loads GA4 with the configured id and sends the page view', async ({ page }) => {
    const wire = await stubThirdParties(page);
    await page.goto('/');
    await page.locator('#cookie-accept').click();

    await expect.poll(() => wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);
    // gtag.js reads dataLayer entries as `arguments` objects; an array is silently ignored.
    const layer = await page.evaluate(() =>
      ((window as any).dataLayer ?? []).map((e: any) => [Object.prototype.toString.call(e), e[0], e[1] instanceof Date ? 'Date' : e[1]]),
    );
    expect(layer).toEqual([
      ['[object Arguments]', 'js', 'Date'],
      ['[object Arguments]', 'config', 'G-4ED804XJLP'],
    ]);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
  });

  test('the /revolution/ preview stays out of the index and measures nothing', async ({ page }) => {
    const wire = await stubThirdParties(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/revolution/');
    await page.waitForTimeout(1500);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('#cookie-banner')).toHaveCount(0);
    expect(wire.gtm).toEqual([]);
    expect(wire.thirdParty.filter((h) => /google|posthog/.test(h))).toEqual([]);
  });
});

test.describe('New Home (/revolution/): booking window', () => {
  test('keeps focus off the page behind, closes on Escape and gives focus back', async ({ page, browserName }) => {
    await stubThirdParties(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
    await page.goto('/revolution/');
    const button = page.locator('a.ft__lap');
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await expect(page.locator('#bk')).toBeVisible();

    // Inside the window, or out of the page altogether (Safari leaves links out of the Tab order, so
    // focus can fall to the browser). Never on the page behind it.
    const contained = () =>
      page.evaluate(() => {
        const a = document.activeElement;
        return !!a?.closest('#bk') || a === document.body || a === null;
      });
    expect(await page.evaluate(() => !!document.activeElement?.closest('#bk')), 'focus did not move into the window').toBe(true);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await contained(), `Tab ${i + 1} reached the page behind the window`).toBe(true);
    }
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await contained(), `Shift+Tab ${i + 1} reached the page behind the window`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(page.locator('#bk')).toBeHidden();
    // Safari does not focus a link on click, so there is nothing to give back to there.
    if (browserName !== 'webkit') await expect(page.locator('a.ft__lap')).toBeFocused();
  });
});

test.describe('New Home (/revolution/): newsletter form', () => {
  const form = (page: Page) => page.locator('form[data-nl]');

  async function open(page: Page, baseURL: string, api?: (route: Route) => Promise<void> | void) {
    const wire = await asProduction(page, baseURL, api);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
    await page.goto(`${ORIGIN}/revolution/`);
    await form(page).scrollIntoViewIfNeeded();
    return wire;
  }

  test('the fields are built for phones, password managers and screen readers', async ({ page, baseURL }) => {
    await open(page, baseURL!);
    const email = form(page).locator('input[name="email"]');
    await expect(email).toHaveAttribute('type', 'email');
    await expect(email).toHaveAttribute('autocomplete', 'email');
    await expect(email).toHaveAttribute('inputmode', 'email');
    await expect(email).toHaveAttribute('autocapitalize', 'off');
    await expect(email).toHaveAttribute('spellcheck', 'false');
    await expect(email).toHaveAttribute('aria-label', /email/i);
    const status = form(page).locator('.nlf__s');
    await expect(status).toHaveAttribute('role', 'status');
    const statusId = await status.getAttribute('id');
    expect(statusId).toBeTruthy();
    await expect(email).toHaveAttribute('aria-describedby', statusId!);

    // The honeypot is out of reach for people and assistive tech.
    const hp = form(page).locator('input[name="website"]');
    await expect(hp).toHaveAttribute('tabindex', '-1');
    await expect(hp).toHaveAttribute('aria-hidden', 'true');
    await expect(form(page).locator('input[name="consent"]')).toHaveAttribute('required', '');
  });

  test('explains an invalid address and a missing consent without sending anything', async ({ page, baseURL }) => {
    const wire = await open(page, baseURL!);
    const email = form(page).locator('input[name="email"]');
    const consent = form(page).locator('input[name="consent"]');
    const submit = form(page).locator('button[type="submit"]');
    const status = form(page).locator('.nlf__s');

    await submit.click();
    await expect(status).toHaveText('Please enter a valid email address.');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toBeFocused();

    await email.fill('not-an-email');
    await expect(email, 'typing clears the invalid mark').not.toHaveAttribute('aria-invalid', 'true');
    await submit.click();
    await expect(status).toHaveText('Please enter a valid email address.');

    await email.fill(FAKE_EMAIL);
    await submit.click();
    await expect(status).toContainText('consent box');
    await expect(consent).toHaveAttribute('aria-invalid', 'true');
    await expect(consent).toBeFocused();
    expect(wire.subscribe, 'nothing may be sent while the form is invalid').toEqual([]);
  });

  test('a valid submit posts the contract the endpoint expects and moves focus to the confirmation', async ({
    page,
    baseURL,
  }) => {
    const wire = await open(page, baseURL!);
    await form(page).locator('input[name="email"]').fill(FAKE_EMAIL);
    await form(page).locator('input[name="consent"]').check();
    await form(page).locator('button[type="submit"]').click();

    const done = page.locator('.nlf__ok');
    await expect(done).toBeVisible();
    await expect(done).toBeFocused();
    await expect(form(page)).toBeHidden();

    expect(wire.subscribe).toHaveLength(1);
    const body = wire.subscribe[0];
    expect(Object.keys(body).sort()).toEqual(['consent', 'elapsed', 'email', 'website']);
    expect(body.email).toBe(FAKE_EMAIL);
    expect(body.consent).toBe(true);
    expect(body.website, 'honeypot must stay empty for a person').toBe('');
    expect(typeof body.elapsed).toBe('number');
  });

  test('a failing endpoint shows the error and gives the button back', async ({ page, baseURL }) => {
    await open(page, baseURL!, (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"ok":false}' }),
    );
    await form(page).locator('input[name="email"]').fill(FAKE_EMAIL);
    await form(page).locator('input[name="consent"]').check();
    const submit = form(page).locator('button[type="submit"]');
    await submit.click();

    await expect(form(page).locator('.nlf__s')).toHaveText('Something went wrong. Try again.');
    await expect(submit).toBeEnabled();
    await expect(form(page)).not.toHaveAttribute('aria-busy', 'true');
    await expect(form(page)).toBeVisible();
  });

  test('while the request is out the form is busy and a second submit is ignored', async ({ page, baseURL }) => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const wire = await open(page, baseURL!, async (route) => {
      await gate;
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await form(page).locator('input[name="email"]').fill(FAKE_EMAIL);
    await form(page).locator('input[name="consent"]').check();
    const submit = form(page).locator('button[type="submit"]');
    await submit.click();

    await expect(form(page)).toHaveAttribute('aria-busy', 'true');
    await expect(submit).toBeDisabled();
    await form(page).locator('input[name="email"]').press('Enter');
    release();
    await expect(page.locator('.nlf__ok')).toBeVisible();
    expect(wire.subscribe, 'Enter while busy must not send a second request').toHaveLength(1);
  });
});
