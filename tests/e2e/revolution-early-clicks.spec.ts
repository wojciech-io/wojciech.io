import { test, expect, type Page } from '@playwright/test';

// The prerendered page is on screen before home.js has loaded. What a visitor does in that time must not be lost:
// src/early-inline.js (inline in every shell) holds it and src/early.ts hands it to React after the mount.
// Here home.js waits until the test lets it go, so every click below lands before React exists.
const HOME_JS = /\/revolution\/assets\/home\/home\.js/;
const BOOKING = 'https://cal.com/wojciech-luszczynski/30-minutes';

type Script = { release: () => void; fail: () => void };
async function holdReact(page: Page, path = '/revolution/', size = { width: 1440, height: 900 }): Promise<Script> {
  let go!: (how: 'continue' | 'abort') => void;
  const gate = new Promise<'continue' | 'abort'>((r) => { go = r; });
  await page.setViewportSize(size);
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => (r.request().isNavigationRequest() ? r.fulfill({ contentType: 'text/html', body: 'Cal.com' }) : r.abort()));
  await page.route(HOME_JS, async (r) => ((await gate) === 'abort' ? r.abort() : r.continue()));
  await page.addInitScript(() => {
    const w = window as unknown as { __ctas: string[]; __toggles: number };
    w.__ctas = [];
    window.addEventListener('wio:cta-clicked', (e) => w.__ctas.push((e as CustomEvent<{ label: string }>).detail.label));
    // What the click tracking (consent-analytics.ts) would count: a click on a tagged link, seen in the capture phase.
    document.addEventListener('click', (e) => {
      const a = (e.target as Element).closest<HTMLElement>('a[data-mp-cta]');
      if (a && !(window as unknown as { __wioEarly?: unknown }).__wioEarly) w.__ctas.push(`${a.dataset.mpCta}|${a.dataset.mpLocation}`);
    }, true);
  });
  await page.goto(path, { waitUntil: 'commit' });
  await page.locator('#root header.nav').waitFor();
  return { release: () => go('continue'), fail: () => go('abort') };
}
const mounted = (page: Page) => page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly && Object.keys(document.querySelector('#root header.nav')!).some((k) => k.startsWith('__react')));
const ctas = (page: Page) => page.evaluate(() => (window as unknown as { __ctas: string[] }).__ctas);
const PHONE = { width: 390, height: 844 };
// The three heroes of the A/B/C test (src/hero-test.ts). b and c are put in place by a script, after the early one.
const HEROES = { a: '.hero, .mhero', b: '.hb', c: '.hc' };
const shows = (page: Page, hero: keyof typeof HEROES) => expect(page.locator('#root main').locator(HEROES[hero]).filter({ visible: true })).toHaveCount(1);

test.describe('Clicks before React', () => {
  for (const [device, size] of [['desktop', { width: 1440, height: 900 }], ['phone', PHONE]] as const) {
    test(`Book a call opens the dialog once React is ready, counted once (${device})`, async ({ page }) => {
      const js = await holdReact(page, '/revolution/', size);
      // A phone has no Book a call in its header; the footer link stands for the ones in the page.
      const link = page.locator(device === 'phone' ? '#root a.pf__btn[data-mp-cta]' : '#root header .nav__cta');
      await expect(link).toHaveAttribute('href', BOOKING);
      await link.click();
      await expect(link).toHaveClass(/is-early/);
      await expect(page.locator('.bk-dialog')).toHaveCount(0);
      js.release();
      await expect(page.locator('.bk-dialog')).toBeVisible();
      expect(page.context().pages()).toHaveLength(1);
      expect((await ctas(page)).filter((c) => c.startsWith('Book a call'))).toHaveLength(1);
      await expect(page.locator('.is-early')).toHaveCount(0);
    });

    test(`the theme toggle works at once and stays after the mount (${device})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      const js = await holdReact(page, '/revolution/', size);
      const html = page.locator('html');
      await page.locator('#root header .nav__theme').click();
      await expect(html).toHaveAttribute('data-theme', 'dark');
      js.release();
      await mounted(page);
      await expect(html).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('#root header .nav__theme')).toHaveAttribute('aria-label', 'Switch to light mode');
      expect(await page.evaluate(() => localStorage.getItem('ws-theme'))).toBe('dark');
    });

    for (const hero of ['a', 'b', 'c'] as const) {
      test(`the hero prompt keeps the typed text and the focus (${device}, hero ${hero})`, async ({ page }) => {
        const js = await holdReact(page, `/revolution/?hero=${hero}`, size);
        await shows(page, hero);
        const input = page.locator('#root main .ask:not(.ask--big) input:visible').first();
        await input.click();
        await page.keyboard.type('Leads go cold');
        js.release();
        await mounted(page);
        await expect(input).toHaveValue('Leads go cold');
        await expect(input).toBeFocused();
        await page.keyboard.type(' after the demo');
        await expect(input).toHaveValue('Leads go cold after the demo');
      });

      test(`the hero prompt sends an early question once (${device}, hero ${hero})`, async ({ page }) => {
        const asked: string[] = [];
        await page.route('**/api/ask', async (r) => { asked.push(r.request().postDataJSON().messages.at(-1).content); await r.fulfill({ contentType: 'text/plain', body: 'An answer.' }); });
        const js = await holdReact(page, `/revolution/?hero=${hero}`, size);
        await shows(page, hero);
        const input = page.locator('#root main .ask:not(.ask--big) input:visible').first();
        await input.fill('Leads go cold');
        await input.press('Enter');
        js.release();
        await expect(page.locator('.chat__a')).toHaveText('An answer.');
        expect(asked).toEqual(['Leads go cold']);
        expect(await ctas(page)).toEqual(['Prompt submit']);
        expect(new URL(page.url()).search).toBe(`?hero=${hero}`); // the form did not submit itself
      });
    }
  }

  for (const hero of ['a', 'b', 'c'] as const) test(`the phone Menu button opens the menu after the mount (hero ${hero})`, async ({ page }) => {
    const js = await holdReact(page, `/revolution/?hero=${hero}`, PHONE);
    const button = page.locator('#root header .nav__menu');
    await button.click();
    await button.click(); // an impatient second tap does not close it
    await expect(button).toHaveAttribute('aria-busy', 'true');
    js.release();
    await expect(page.locator('#menu')).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  for (const path of ['/revolution/?hero=a', '/revolution/?hero=b', '/revolution/?hero=c', '/revolution/about.html', '/revolution/library.html', '/revolution/pl/']) {
    test(`a desktop group opens after the mount on ${path}`, async ({ page }) => {
      const js = await holdReact(page, path);
      const group = page.locator('#root header .nav__groups > button').nth(1);
      await group.click();
      await page.mouse.move(700, 600);
      js.release();
      await expect(group).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#root .mm__wrap')).toHaveClass(/is-open/);
    });
  }

  test('the language list opens at once, its links work, and it is still open after the mount', async ({ page }) => {
    const js = await holdReact(page);
    const button = page.locator('#root header .lang__b'), polish = page.locator('#root .lang__p a[data-lang="pl"]');
    await button.click();
    await expect(polish).toBeVisible();
    js.release();
    await mounted(page);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await polish.click();
    await page.waitForURL(/\/revolution\/pl\/$/);
  });

  test('only the last click counts, and a click elsewhere or Escape drops it', async ({ page }) => {
    const js = await holdReact(page);
    const book = page.locator('#root header .nav__cta'), group = page.locator('#root header .nav__groups > button').first();
    await book.click();
    await group.click();
    await expect(book).not.toHaveClass(/is-early/);
    await page.keyboard.press('Escape');
    await book.click();
    await page.mouse.click(5, 500);
    await expect(page.locator('.is-early')).toHaveCount(0);
    js.release();
    await mounted(page);
    await page.waitForTimeout(400);
    await expect(page.locator('.bk-dialog')).toHaveCount(0);
    await expect(group).toHaveAttribute('aria-expanded', 'false');
    expect(await ctas(page)).toEqual([]);
  });

  test('a click is handed over only once', async ({ page }) => {
    const js = await holdReact(page);
    await page.locator('#root header .nav__cta').click();
    js.release();
    await page.locator('.bk-dialog .bk-close').click();
    await expect(page.locator('.bk-dialog')).toBeHidden();
    await page.waitForTimeout(500);
    await expect(page.locator('.bk-dialog')).toBeHidden();
  });

  test('Book a call follows its link when the script fails, before or after the click', async ({ page }) => {
    const js = await holdReact(page);
    await page.locator('#root header .nav__cta').click();
    js.fail();
    await page.waitForURL(`${BOOKING}**`);
    expect(page.context().pages()).toHaveLength(1);
  });

  for (const hero of ['a', 'b', 'c'] as const) test(`an early question goes to the contact page when the script fails (hero ${hero})`, async ({ page }) => {
    const js = await holdReact(page, `/revolution/?hero=${hero}`);
    const input = page.locator('#root main .ask:not(.ask--big) input:visible').first();
    await input.fill('Leads go cold');
    await input.press('Enter');
    js.fail();
    await page.waitForURL(/\/revolution\/contact(\.html)?\?q=Leads%20go%20cold$/);
  });

  for (const lang of ['pl', 'de', 'ar']) test(`that question stays in the language of the page (${lang})`, async ({ page }) => {
    const js = await holdReact(page, `/revolution/${lang}/`);
    const input = page.locator('#root main .ask:not(.ask--big) input:visible').first();
    await input.fill('Leads go cold');
    await input.press('Enter');
    js.fail();
    await page.waitForURL(new RegExp(`/revolution/${lang}/contact(\\.html)?\\?q=Leads%20go%20cold$`));
    await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${lang}`));
  });

  test('Book a call follows its link when the script takes longer than ten seconds', async ({ page }) => {
    await holdReact(page);
    await page.locator('#root header .nav__cta').click();
    await page.waitForURL(`${BOOKING}**`, { timeout: 15_000 });
  });

  test('after the script has failed, links, the theme and the language list still work', async ({ page }) => {
    const js = await holdReact(page);
    const failed = page.waitForEvent('requestfailed', (r) => HOME_JS.test(r.url()));
    js.fail();
    await failed;
    await page.locator('#root header .nav__theme').click();
    await page.locator('#root header .lang__b').click();
    await expect(page.locator('#root .lang__p a[data-lang="pl"]')).toBeVisible();
    const tab = page.context().waitForEvent('page');
    await page.locator('#root header .nav__cta').click();
    expect((await tab).url()).toMatch(/cal\.com|about:blank/);
  });

  test('a modifier click is left to the browser', async ({ page }) => {
    const js = await holdReact(page);
    const prevented = await page.locator('#root header .nav__cta').evaluate((a) => {
      const e = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
      a.addEventListener('click', (x) => { (window as unknown as { __p: boolean }).__p = x.defaultPrevented; x.preventDefault(); });
      a.dispatchEvent(e);
      return (window as unknown as { __p: boolean }).__p;
    });
    expect(prevented).toBe(false);
    js.release();
    await mounted(page);
    await page.waitForTimeout(300);
    await expect(page.locator('.bk-dialog')).toHaveCount(0);
  });
});
