import { expect, test, type Page, type Request } from '@playwright/test';

// A link that names a job, /models/#slides, used to throw "Cannot access 'x' before initialization" while the page
// wired itself, and everything after that line stayed dead: the prompt and the sorting (Sentry
// JAVASCRIPT-ASTRO-N and -P). The page writes that hash itself when somebody picks a tab, so a reload or a shared
// link after one click hit it too. Waiting for `[data-ready]` is not enough here: it is set before the failure.

function uncaught(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

/** Counts the requests in flight. Call it before the page opens. */
function requestsInFlight(page: Page) {
  const open = new Set<Request>();
  page.on('request', (r) => open.add(r));
  page.on('requestfinished', (r) => open.delete(r));
  page.on('requestfailed', (r) => open.delete(r));
  return () => open.size;
}

const AS_LINKED = [
  ['/models/#slides', 'slides'],
  ['/models/#job-slides', 'slides'],
  ['/models/#backend', 'backend'],
  ['/pl/models/#slides', 'slides'],
] as const;

test.describe('/models/ opened on an address that names a job', () => {
  for (const [path, job] of AS_LINKED) {
    test(`${path} opens the job and the page stays wired`, async ({ page }) => {
      const errors = uncaught(page);
      await page.goto(path);
      await expect(page.locator('[data-ask][data-ready]')).toBeAttached();

      // the job is open and its first question is on screen: init() reached the end
      await expect(page.locator(`[role=tab][data-job="${job}"]`)).toHaveAttribute('aria-selected', 'true');
      const card = page.locator('[data-re]');
      await expect(card.getByRole('slider')).toBeVisible();

      // code that comes after the old failure point: the sorting and the rest of the answer
      const byPrice = page.locator('[data-by="p"]:visible').first();
      await byPrice.click();
      await expect(byPrice).toHaveAttribute('aria-pressed', 'true');
      await card.locator('.m-re__f .btnx').first().click();
      await card.locator('.m-plan button:not([disabled])').first().click();
      await expect(card.locator('.m-re__a')).toHaveText(/^(Take|Weź) .+\.$/);

      expect(errors).toEqual([]);
    });
  }

  test('a reload after choosing a tab keeps working, because choosing writes the hash', async ({ page }) => {
    const errors = uncaught(page);
    const inFlight = requestsInFlight(page);
    await page.goto('/models/');
    await expect(page.locator('[data-ask][data-ready]')).toBeAttached();
    await page.getByRole('tab', { name: 'Marketing copy' }).click();
    await expect(page).toHaveURL(/\/models\/#[a-z-]+$/);
    // The page prefetches the links on screen. WebKit reports a prefetch that the reload cuts off as an error of the page.
    await expect.poll(inFlight).toBe(0);
    await page.reload();
    await expect(page.locator('[role=tab][aria-selected=true]')).toHaveText(/Marketing copy/);
    await expect(page.locator('[data-re]').getByRole('slider')).toBeVisible();
    await page.getByRole('combobox', { name: 'I need' }).fill('cheap copy with claude');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-re] .m-re__a')).toHaveText(/^Take Claude .+\.$/);
    expect(errors).toEqual([]);
  });

  test('an address that names no job still opens the page', async ({ page }) => {
    const errors = uncaught(page);
    await page.goto('/models/#nonsense');
    await expect(page.locator('[data-ask][data-ready]')).toBeAttached();
    await page.getByRole('combobox', { name: 'I need' }).fill('cheap copy with claude');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-re] .m-re__a')).toHaveText(/^Take Claude .+\.$/);
    expect(errors).toEqual([]);
  });
});
