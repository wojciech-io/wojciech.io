import { expect, test, type Page } from '@playwright/test';

/**
 * Uncaught JavaScript exceptions on the surfaces that carry scripts. The file name starts with "smoke" on
 * purpose: `playwright test smoke` (smoke-prod.yml, the Deploy workflow's smoke job) runs it against the live site,
 * and the CI shards run it against the build.
 *
 * Sentry showed what the golden-path smoke could not: a page can answer 200, render its heading and still throw
 * while it wires itself (JAVASCRIPT-ASTRO-N and -P on /models/, -R and -M on /). This opens each surface, lets its
 * scripts run, scrolls through it and fails on any exception that the page itself threw.
 */

const SURFACES = [
  { path: '/', label: 'home' },
  { path: '/models/', label: 'models' },
  { path: '/models/#slides', label: 'models with a job in the address' },
  { path: '/apps/lekto/', label: 'Lekto' },
  { path: '/apps/notchcue/', label: 'NotchCue' },
  { path: '/insights/', label: 'insights index' },
  { path: '/wrapped/', label: 'AI Wrapped' },
] as const;

/**
 * Exceptions from another site's script (an embedded widget, an analytics tag) are not this site's to fix and
 * vary with the visitor's network. A stack that names a host other than the page's own is left out; one that
 * names the site, or none at all, counts.
 */
function isOwn(stack: string | undefined, origin: string) {
  const hosts = [...(stack ?? '').matchAll(/https?:\/\/([^/\s:)]+)/g)].map((m) => m[1]);
  return hosts.length === 0 || hosts.some((host) => host === new URL(origin).hostname);
}

function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    if (isOwn(error.stack, page.url() || 'http://localhost')) errors.push(`${error.name}: ${error.message}`);
  });
  return errors;
}

for (const { path, label } of SURFACES) {
  test(`${label} (${path}) throws no uncaught exception`, async ({ page }) => {
    const errors = watch(page);
    const response = await page.goto(path);
    expect(response?.ok(), `${path} answered ${response?.status()}`).toBe(true);
    await page.waitForLoadState('load');

    // scripts that start on idle, on scroll or on the first paint
    await page.waitForTimeout(1500);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(500);

    expect(errors, `uncaught exceptions on ${path}`).toEqual([]);
  });
}

test('the theme switch survives a skipped view transition', async ({ page, isMobile }) => {
  // Phones and touch screens switch the theme at once, without a transition (apps/revolution-home/src/main.tsx).
  test.skip(isMobile, 'the crossfade only runs with a fine pointer and hover');
  // Safari and older browsers reject the promises of document.startViewTransition (InvalidStateError) when the
  // transition is skipped, for instance when the tab is hidden. Nothing awaited them, so each skip was an unhandled
  // rejection (Sentry JAVASCRIPT-ASTRO-R, from Safari on /). This stubs the rejection; it does not reproduce Safari.
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`${error.name}: ${error.message}`));
  await page.addInitScript(() => {
    const rejected = () => Promise.reject(new DOMException('Transition was skipped', 'InvalidStateError'));
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (run?: () => void) => {
        run?.();
        const ready = rejected();
        const finished = rejected();
        const updateCallbackDone = Promise.resolve();
        return { ready, finished, updateCallbackDone, skipTransition() {} };
      },
    });
  });
  await page.goto('/');
  const before = await page.locator('html').getAttribute('data-theme');
  await page.locator('.nav__theme').first().click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '');
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
