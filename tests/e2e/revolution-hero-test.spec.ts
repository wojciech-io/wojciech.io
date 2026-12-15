import { test, expect, type Page } from '@playwright/test';

/**
 * The A/B/C test of the Home hero (apps/revolution-home/src/hero-test.ts) as a visitor meets it: one version before the
 * first paint, nothing stored and nothing sent before consent, the same version on the next visit after it, and the
 * version on every event that counts. Served at `/` like revolution-home-tracking.spec.ts, because the /revolution/
 * preview measures nothing; PostHog's chunk is replaced by a recorder.
 */
type Call = [string, Record<string, unknown>?];
const KEY = 'wio-hero';
const SELECTOR: Record<string, string> = { a: '#root .hero, #root .mhero', b: '#root .hb', c: '#root .hc' };
const CLAIM: Record<string, RegExp> = { a: /I build revenue systems\.\s*Then I run them\./, b: /20 years in growth,\s*now built into software\./, c: /Show me the leak\.\s*I’ll build the fix\./ };

const NAMES = ['initAfterConsent', 'optOut', 'trackPageViewed', 'trackCtaClicked', 'trackHeroViewed', 'trackNewsletterCtaClicked', 'trackOutboundClicked', 'trackArticleViewed', 'trackArticleScrollDepth', 'trackBookStep1Submitted', 'trackBookBooked'];
const RECORDER = `const c = (window.__calls = window.__calls || []);\n${NAMES.map((n) => `export const ${n} = (p) => c.push(['${n}', p]);`).join('\n')}`;

test.setTimeout(60_000);
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });

async function serveHomeAtRoot(page: Page): Promise<void> {
  const shell = await (await page.request.get('/revolution/index.html')).text();
  await page.route('**/*', (route) => (['image', 'media', 'font'].includes(route.request().resourceType()) ? route.abort() : route.fallback()));
  await page.route(/^https?:\/\/(?!wojciech\.io|localhost|127\.0\.0\.1)/, (route) =>
    new URL(route.request().url()).hostname === 'www.googletagmanager.com'
      ? route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* stub */' })
      : route.fulfill({ status: 204 }));
  await page.route(/\/revolution\/assets\/home\/chunks\/analytics-[\w-]+\.js$/, (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: RECORDER }));
  await page.route(/^https?:\/\/[^/]+\/(\?.*)?$/, (route) =>
    route.request().resourceType() === 'document' ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: shell }) : route.fallback());
}

const hero = (page: Page) => page.evaluate(() => document.documentElement.dataset.hero!);
const calls = (page: Page): Promise<Call[]> => page.evaluate(() => (window as any).__calls ?? []);
const named = async (page: Page, name: string) => (await calls(page)).filter((c) => c[0] === name).map((c) => c[1]!);
const ga = (page: Page): Promise<unknown[][]> => page.evaluate(() => ((window as any).dataLayer ?? []).map((a: ArrayLike<unknown>) => Array.from(a)));
const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KEY);

test.describe('the version a visitor sees', () => {
  for (const h of ['a', 'b', 'c']) {
    test(`?hero=${h} shows that version alone, before and after React`, async ({ page }) => {
      // the page as it stands before the bundle runs
      let go = () => {};
      const gate = new Promise<void>((r) => { go = r; });
      await page.route('**/assets/home/home.js*', async (route) => { await gate; await route.continue(); });
      await page.addInitScript(() => {
        (window as any).__shift = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as any).__shift += (e as any).value; }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(`/revolution/?hero=${h}`, { waitUntil: 'commit' });
      const h1 = page.locator('#root h1').filter({ visible: true });
      await expect(h1).toHaveCount(1);
      await expect(h1).toHaveText(CLAIM[h]);
      const before = await h1.boundingBox();
      await page.locator('#root').evaluate((r) => { (r.firstElementChild as any).__pre = true; });
      go();
      await page.waitForFunction(() => !(document.getElementById('root')!.firstElementChild as any).__pre);
      await expect(h1).toHaveCount(1);
      await expect(h1).toHaveText(CLAIM[h]);
      const after = await h1.boundingBox();
      expect(Math.abs(after!.y - before!.y), 'the headline moved when React started').toBeLessThanOrEqual(1);
      expect(Math.abs(after!.height - before!.height)).toBeLessThanOrEqual(1);
      for (const [k, s] of Object.entries(SELECTOR)) await expect(page.locator(s)).toHaveCount(k === h ? 1 : 0);
      await page.waitForTimeout(500);
      // WebKit has no layout-shift entries; there the boxes above are the check
      expect(await page.evaluate(() => (window as any).__shift)).toBeLessThan(0.02);
    });
  }

  test('without a flag one of the three is drawn, and all three come up', async ({ page }) => {
    const seen = new Set<string>();
    for (const r of [0.1, 0.5, 0.9]) {
      await page.addInitScript((v) => { Math.random = () => v; }, r);
      await page.goto('/revolution/');
      const h = await hero(page);
      await expect(page.locator(SELECTOR[h]).filter({ visible: true })).toHaveCount(1);
      seen.add(h);
    }
    expect([...seen].sort()).toEqual(['a', 'b', 'c']);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('version a is there', async ({ page }) => {
      await page.goto('/revolution/');
      await expect(page.locator('#root h1').filter({ visible: true })).toHaveText(CLAIM.a);
    });
  });

  test('a translated page shows the translated claim of every version', async ({ page }) => {
    for (const h of ['a', 'b', 'c']) {
      await page.goto(`/revolution/pl/?hero=${h}`);
      const h1 = page.locator('#root h1').filter({ visible: true });
      await expect(h1).toHaveCount(1);
      await expect(h1).not.toHaveText(CLAIM[h]);
      await expect(h1).toHaveText(/\p{L}{3,}/u);
    }
  });
});

test.describe('what is stored and sent', () => {
  test('before consent nothing is stored or sent; declining keeps it that way', async ({ page }) => {
    await serveHomeAtRoot(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    expect(await stored(page)).toBeNull();
    await page.locator('#cookie-decline').click();
    await page.waitForTimeout(800);
    expect(await stored(page)).toBeNull();
    expect(await calls(page)).toEqual([]);
    expect(await ga(page)).toEqual([]);
  });

  test('accepting sends one hero_viewed with the version on screen, and the next visits keep it', async ({ page }) => {
    await serveHomeAtRoot(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toHaveAttribute('data-state', 'shown');
    const h = await hero(page);
    await page.locator('#cookie-accept').click();
    await expect.poll(() => named(page, 'trackHeroViewed')).toEqual([{ hero_variant: h }]);
    expect((await ga(page)).filter((e) => e[1] === 'hero_viewed')).toEqual([['event', 'hero_viewed', { hero_variant: h }]]);
    expect(await ga(page)).toContainEqual(['set', 'user_properties', { hero_variant: h }]);
    expect(await stored(page)).toBe(h);
    for (let i = 0; i < 5; i += 1) {
      await page.reload();
      expect(await hero(page)).toBe(h);
    }
    await expect.poll(async () => (await named(page, 'trackHeroViewed')).length).toBe(1);
  });

  test('CTA clicks, the prompt and the booking form carry the version', async ({ page }) => {
    await serveHomeAtRoot(page);
    await page.route('**/api/ask', (route) => route.fulfill({ status: 503, body: 'off' }));
    await page.addInitScript((k) => { localStorage.setItem('cookie-consent', 'accepted'); localStorage.setItem(k, 'c'); }, KEY);
    await page.goto('/');
    expect(await hero(page)).toBe('c');
    await expect.poll(async () => (await named(page, 'trackHeroViewed')).length).toBe(1);

    const box = page.locator('.hc .ask');
    await box.locator('input[name="q"]').fill('Leads go cold');
    await box.locator('input[name="q"]').press('Enter');
    await expect.poll(async () => (await named(page, 'trackCtaClicked')).map((c) => `${c.label}|${c.hero_variant}`)).toEqual(['Prompt submit|c']);

    await page.evaluate(() => {
      for (const event of ['book_step1_submitted', 'book_booked']) window.dispatchEvent(new CustomEvent('wio:book', { detail: { event, problem: 'leads-go-cold' } }));
    });
    await expect.poll(async () => (await named(page, 'trackBookStep1Submitted'))[0]?.hero_variant).toBe('c');
    await expect.poll(async () => (await named(page, 'trackBookBooked'))[0]?.hero_variant).toBe('c');
    const sent = (await ga(page)).filter((e) => String(e[1]).startsWith('book_'));
    expect(sent.map((e) => [e[1], (e[2] as Record<string, unknown>).hero_variant])).toEqual([['book_step1_submitted', 'c'], ['book_booked', 'c']]);
  });

  test('a forced version is neither counted nor stored', async ({ page }) => {
    await serveHomeAtRoot(page);
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'accepted'));
    await page.goto('/?hero=b');
    await expect.poll(async () => (await named(page, 'trackPageViewed')).length).toBe(1);
    await page.waitForTimeout(500);
    expect(await hero(page)).toBe('b');
    expect(await named(page, 'trackHeroViewed')).toEqual([]);
    expect(JSON.stringify(await ga(page))).not.toContain('hero_v');
    expect(await stored(page)).toBeNull();
  });
});

test('Escape closes an open menu panel and gives focus back to its button', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-desktop', 'The panels open on wide screens only.');
  await page.goto('/revolution/?hero=a');
  const work = page.locator('.nav__groups > button').first();
  await work.focus();
  await page.keyboard.press('Enter');
  await expect(work).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.nav__groups .mp a').first().focus();
  await page.keyboard.press('Escape');
  await expect(work).toHaveAttribute('aria-expanded', 'false');
  await expect(work).toBeFocused();
});
