import { test, expect, type Page } from '@playwright/test';

/**
 * Measurement on `/` and the CTAs of the new Home have to work, and neither shows in a green build:
 *
 * - `/` serves the previous Home (Layout.astro) while the new Home is polished at /revolution/. The
 *   consent gate and the click delegation (ConsentAnalytics.astro) are shared by both, so those tests
 *   run on whatever is on `/`. The checks that depend on the new Home's own markup run when `/` loads
 *   the React bundle and are skipped, with the reason, otherwise. They are what keeps the switch from
 *   shipping a Home whose booking and newsletter CTAs carry no data-mp-* tags.
 * - The new Home (React) has no booking window and no newsletter form: "Book a call" opens Cal.com in a
 *   new tab and AI Espresso links to the newsletter. The tests of the static Home's booking window
 *   (focus trap, Escape) and of its form (`form[data-nl]` posting to /api/subscribe) are retired with it;
 *   the new Home's booking links are checked on /revolution/ instead.
 *
 * PostHog has no project key in CI, so the analytics module is replaced by a
 * recorder with the same exports. That keeps the check on what this repo owns:
 * the tags, the consent gate and the click delegation.
 */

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
}

/** Answer every third party with a stub and replace the analytics module with a recorder. */
async function stubThirdParties(page: Page): Promise<Wire> {
  const wire: Wire = { gtm: [], thirdParty: [] };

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

const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);

/** The new Home loads the React bundle; the previous Home does not. */
const newHomeOnRoot = async (page: Page) => (await page.locator('script[src*="/revolution/assets/home/home.js"]').count()) > 0;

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
      // Booking in the footer button and the footer link list; newsletter in the footer card and the
      // footer link list. The header menu renders its links only while open.
      expect(tagged.filter((t) => t.label === 'Book a call').length).toBeGreaterThanOrEqual(2);
      expect(tagged.filter((t) => t.label === 'AI Espresso').length).toBeGreaterThanOrEqual(2);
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

  test('a real click on the footer "Book a call" button is counted', async ({ page }) => {
    await stubThirdParties(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/');
    test.skip(!(await newHomeOnRoot(page)), 'The new Home is at /revolution/ for now; this click is on its footer.');
    // The button opens Cal.com in a new tab; only the count matters here.
    await page.evaluate(() => window.addEventListener('click', (e) => e.preventDefault(), true));
    const button = page.locator('a.pf__btn[href*="cal.com"]');
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await expect
      .poll(async () => (await calls(page)).filter((c) => c[0] === 'trackCtaClicked').map((c) => (c[1] as { label?: string })?.label))
      .toContain('Book a call');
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

test.describe('New Home (/revolution/): booking links', () => {
  test('every "Book a call" link opens Cal.com in a new tab without handing it the page', async ({ page }) => {
    await stubThirdParties(page);
    await page.goto('/revolution/');
    const links = page.locator('a', { hasText: /book a call/i });
    await expect(links.first()).toBeAttached();
    const all = await links.evaluateAll((as) => as.map((a) => ({ href: (a as HTMLAnchorElement).href, target: (a as HTMLAnchorElement).target, rel: (a as HTMLAnchorElement).rel })));
    expect(all.length).toBeGreaterThanOrEqual(2);
    for (const a of all) {
      expect(a.href, 'a booking link').toMatch(/^https:\/\/cal\.com\/wojciech-luszczynski\//);
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    }
  });
});

test.describe('New Home (/revolution/): AI Espresso form on the article page', () => {
  async function openForm(page: Page) {
    await stubThirdParties(page);
    const posts: Array<Record<string, unknown>> = [];
    let reply = { status: 200, body: { ok: true, already: false } as Record<string, unknown> };
    await page.route('**/api/subscribe', async (route) => {
      posts.push(route.request().postDataJSON());
      await route.fulfill({ status: reply.status, contentType: 'application/json', body: JSON.stringify(reply.body) });
    });
    await page.goto('/revolution/insight.html');
    const form = page.locator('form.z-esp');
    await expect(form).toBeAttached();
    test.skip(!(await form.isVisible()), 'the article rail is hidden on this viewport');
    await form.getByRole('textbox', { name: 'Email for AI Espresso' }).fill('reader@example.com');
    return { form, posts, setReply: (status: number, body: Record<string, unknown>) => { reply = { status, body }; } };
  }

  test('without consent nothing is sent and the reader is told why', async ({ page }) => {
    const { form, posts } = await openForm(page);
    await form.getByRole('button', { name: 'Grab an espresso' }).click();
    await expect(form.getByRole('status')).toContainText('consent');
    expect(posts).toEqual([]);
    // The message is on screen even when the open form makes the sticky rail taller than the window.
    await expect.poll(() => page.evaluate(() => {
      const rail = document.querySelector('.z-rail')!.getBoundingClientRect();
      const msg = document.querySelector('.z-esp__status')!.getBoundingClientRect();
      return msg.bottom <= Math.min(rail.bottom, innerHeight) + 1;
    })).toBe(true);
  });

  test('with consent it posts what /api/subscribe expects and asks to confirm by email', async ({ page }) => {
    const { form, posts } = await openForm(page);
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: 'Grab an espresso' }).click();
    await expect(page.getByText('One click left')).toBeVisible();
    await expect(page.getByText('reader@example.com')).toBeVisible();
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({ email: 'reader@example.com', consent: true, website: '' });
    expect(typeof posts[0].elapsed).toBe('number');
  });

  test('a server error is shown and the form stays usable', async ({ page }) => {
    const { form, setReply } = await openForm(page);
    setReply(400, { ok: false, error: 'Please enter a valid email address.' });
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: 'Grab an espresso' }).click();
    await expect(form.getByRole('status')).toHaveText('Please enter a valid email address.');
    await expect(form.getByRole('button', { name: 'Grab an espresso' })).toBeEnabled();
  });
});
