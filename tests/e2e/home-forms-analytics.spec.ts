import { test, expect, type Page } from '@playwright/test';
import { expectCookieless } from './consent-state';

/**
 * Measurement and the CTAs have to work on every page, and neither shows in a green build.
 *
 * The site has two kinds of page with two copies of the same logic: the React pages (the Home, Work, About ...,
 * apps/revolution-home/src/consent-analytics.ts) and the Astro pages (the articles and their index ...,
 * ConsentAnalytics.astro). The consent gate and the click delegation are checked on one of each here; what only
 * the React pages have is in revolution-home-tracking.spec.ts.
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
  export const start = (consented) => c.push(['start', consented]);
  export const optOut = () => c.push(['optOut']);
  export const trackPageViewed = (p) => c.push(['trackPageViewed', p]);
  export const trackCtaClicked = (p) => c.push(['trackCtaClicked', p]);
  export const trackHeroViewed = (p) => c.push(['trackHeroViewed', p]);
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
  // Tracking is switched off on every host but production (utils/measurement.ts). These tests stub every third party,
  // so they may measure on localhost.
  await page.addInitScript(() => localStorage.setItem('wio-measure-anywhere', '1'));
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

  // the module of the Astro pages and the chunk of the React bundle
  await page.route(/\/(?:_astro\/analytics\.|revolution\/assets\/home\/chunks\/analytics-)[\w-]+\.js$/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: RECORDER }),
  );
  return wire;
}

const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);

const PAGES = [
  // Booking in the footer button and the footer link list; newsletter in the footer card and the footer link list.
  // The header menu renders its links only while open.
  { path: '/', least: { 'Book a call': 2, newsletter: 2 } },
  // Booking in the header and the phone menu, newsletter in the phone menu.
  { path: '/insights/', least: { 'Book a call': 2, newsletter: 1 } },
] as const;

for (const { path, least } of PAGES) test.describe(`${path}: click tracking and consent`, () => {
  test('every tagged CTA reaches the click tracker after consent', async ({ page }) => {
    await stubThirdParties(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto(path);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed'), {
      message: 'page view never reached the tracker',
    }).toBe(true);

    const tagged = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('[data-mp-cta]')].map((a) => ({
        label: a.dataset.mpCta,
        location: a.dataset.mpLocation,
      })),
    );
    for (const [label, n] of Object.entries(least)) expect(tagged.filter((t) => t.label === label).length, label).toBeGreaterThanOrEqual(n);

    // The page navigates and opens the booking window on these clicks. Neither matters here.
    await page.evaluate(() => {
      window.addEventListener('click', (e) => e.preventDefault(), true);
      for (const a of document.querySelectorAll('[data-mp-cta]')) {
        a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      }
    });

    const seen = (await calls(page))
      .filter((c) => c[0] === 'trackCtaClicked' || c[0] === 'trackNewsletterCtaClicked')
      // the newsletter button has an event of its own, without a label
      .map((c) => `${c[0] === 'trackNewsletterCtaClicked' ? 'newsletter' : c[1]!.label}|${c[1]!.location}`);
    for (const t of tagged) {
      expect(seen, `${t.label} / ${t.location} was clicked and not counted`).toContain(`${t.label}|${t.location}`);
    }
  });

  test('before consent the visit is counted cookieless, and declining keeps it that way', async ({ page }) => {
    const wire = await stubThirdParties(page);
    await page.goto(path);
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' })); // the consent bar waits while it would sit on the Home prompt
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
    expect(wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);
    await expectCookieless(page);

    await page.locator('#cookie-decline').click();
    await page.waitForTimeout(800);
    await expectCookieless(page);
    expect((await calls(page)).filter((c) => c[0] === 'trackPageViewed')).toHaveLength(1);
  });

  test('accepting loads GA4 with the configured id and sends the page view', async ({ page }) => {
    const wire = await stubThirdParties(page);
    await page.goto(path);
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' })); // the consent bar waits while it would sit on the Home prompt
    await expect.poll(() => wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);
    await page.locator('#cookie-accept').click();

    await expect.poll(() => wire.gtm).toEqual(['/gtag/js?id=G-4ED804XJLP']);
    // gtag.js reads dataLayer entries as `arguments` objects; an array is silently ignored.
    const layer = await page.evaluate(() =>
      ((window as any).dataLayer ?? []).map((e: any) => [Object.prototype.toString.call(e), e[0], e[1] instanceof Date ? 'Date' : e[1]]),
    );
    expect(layer).toEqual([
      ['[object Arguments]', 'consent', 'default'],
      ['[object Arguments]', 'js', 'Date'],
      ['[object Arguments]', 'config', 'G-4ED804XJLP'],
      ['[object Arguments]', 'consent', 'update'],
    ]);
    await expect.poll(async () => (await calls(page)).some((c) => c[0] === 'trackPageViewed')).toBe(true);
  });
});

test('a real click on the footer "Book a call" button of the Home is counted', async ({ page }) => {
  await stubThirdParties(page);
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
  await page.goto('/');
  // The button opens the booking dialog; only the count matters here.
  await page.evaluate(() => window.addEventListener('click', (e) => e.preventDefault(), true));
  const button = page.locator('a.pf__btn[href*="cal.com"]');
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect
    .poll(async () => (await calls(page)).filter((c) => c[0] === 'trackCtaClicked').map((c) => (c[1] as { label?: string })?.label))
    .toContain('Book a call');
});

test('every "Book a call" link of the Home opens Cal.com in a new tab without handing it the page', async ({ page }) => {
  await stubThirdParties(page);
  await page.goto('/');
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

test.describe('AI Espresso form on the newsletter page', () => {
  // SignUp (pages3.tsx) calls /api/subscribe only on wojciech.io; a local copy of the site shows the next step and
  // sends nothing, so these tests cover the form, not the request.
  async function openForm(page: Page) {
    await stubThirdParties(page);
    const posts: unknown[] = [];
    await page.route('**/api/subscribe', async (route) => { posts.push(route.request().postDataJSON()); await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
    await page.goto('/newsletter/');
    const form = page.locator('#root main form.q-nlf').first();
    await form.getByRole('textbox', { name: 'Email address' }).fill('reader@example.com');
    return { form, posts };
  }

  test('without consent nothing is sent, the reader is told why and the message is on screen', async ({ page }) => {
    const { form, posts } = await openForm(page);
    await form.getByRole('button', { name: /Subscribe free/ }).click();
    await expect(form.getByRole('status')).toContainText('consent');
    await expect(form.getByRole('status')).toBeInViewport();
    expect(posts).toEqual([]);
  });

  test('with consent it shows the confirm-by-email step', async ({ page }) => {
    const { form } = await openForm(page);
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: /Subscribe free/ }).click();
    await expect(page.locator('#root main').getByText('One click left')).toBeVisible();
  });
});
