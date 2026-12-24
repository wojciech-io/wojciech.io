import { expect, test, type Page } from '@playwright/test';

// The job board at the top of /models/. A link that names a job, /models/#slides, once threw while the page wired
// itself and left everything after that line dead (Sentry JAVASCRIPT-ASTRO-N and -P). The board writes that hash
// itself when somebody picks a job, so a reload or a shared link after one click lands on the same code.

function uncaught(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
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
      const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
      const tab = board.locator(`[role=tab][data-job="${job}"]`);
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(board.locator('[role=tab][aria-selected=true]')).toHaveCount(1);
      await expect(board.locator('[data-facts]')).toHaveAttribute('aria-labelledby', `tab-${job}`);

      // the board still answers: another job changes the name in the heading and the picks under it
      const id = await board.locator('[role=tab]:not([aria-selected=true])').first().getAttribute('data-job'); const other = board.locator(`[role=tab][data-job="${id}"]`);
      await other.click();
      await expect(other).toHaveAttribute('aria-selected', 'true');
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(board.locator('[data-facts] li').first()).toHaveClass(/is-win/);
      expect(errors).toEqual([]);
    });
  }

  test('a reload after choosing a job keeps it, because choosing writes the hash', async ({ page }) => {
    const errors = uncaught(page);
    await page.goto('/models/');
    const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
    await board.getByRole('tab', { name: 'Marketing copy' }).click();
    await expect(page).toHaveURL(/\/models\/#copy$/);
    const model = await board.locator('[data-model]').textContent();
    await page.reload();
    await expect(page.locator('[data-switch][data-ready] [role=tab][aria-selected=true]')).toHaveText(/Marketing copy/);
    await expect(page.locator('[data-switch] [data-model]')).toHaveText(model!);
    expect(errors).toEqual([]);
  });

  test('an address that names no job still opens the page', async ({ page }) => {
    const errors = uncaught(page);
    await page.goto('/models/#nonsense');
    const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
    await expect(board.locator('[role=tab][aria-selected=true]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});

test.describe('the job board', () => {
  test('names the best model of the job in the heading and links every pick to its page', async ({ page }) => {
    await page.goto('/models/#finance');
    const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
    const name = (await board.locator('[data-model]').textContent())!;
    await expect(board.locator('h1')).toHaveText(new RegExp(`^For\\s*finance\\s*use\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    const facts = board.locator('[data-facts] li');
    await expect(facts.first()).toContainText(name); await expect(facts.first()).toContainText(/\d+ of 100/); await expect(facts.first()).toContainText(/\$[\d.,]+/);
    for (const link of await facts.locator('b a').all()) await expect(link).toHaveAttribute('href', /^\/models\/[a-z0-9-]+\/$/);
    await expect(board.locator('.sw__mk .is-on')).toHaveCount(1); await expect(board.locator('.sw__mk .is-on b')).toHaveText(name);
  });

  test('moves between jobs with the arrow keys', async ({ page }) => {
    await page.goto('/models/#images');
    const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
    await board.locator('[role=tab][aria-selected=true]').focus(); await page.keyboard.press('ArrowRight');
    const second = board.locator('[role=tab]').nth(1);
    await expect(second).toHaveAttribute('aria-selected', 'true'); await expect(second).toBeFocused();
    await page.keyboard.press('ArrowLeft'); await expect(board.locator('[role=tab]').first()).toHaveAttribute('aria-selected', 'true');
  });

  test('turns the jobs over by itself until it is touched, and stands still for a reader who asked for less motion', async ({ page }) => {
    await page.goto('/models/');
    const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
    const first = await board.locator('[data-model]').textContent(); const on = board.locator('[role=tab][aria-selected=true]'); const job = await on.getAttribute('data-job');
    await page.mouse.move(2, 2);
    await expect.poll(() => on.getAttribute('data-job'), { timeout: 9000 }).not.toBe(job);
    await board.locator('[role=tab]').nth(4).click(); const held = await on.getAttribute('data-job');
    await page.mouse.move(2, 2); await page.waitForTimeout(4200); expect(await on.getAttribute('data-job')).toBe(held);

    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/models/'); await expect(board).toBeAttached();
    await page.mouse.move(2, 2); await page.waitForTimeout(4200);
    expect(await on.getAttribute('data-job')).toBe(job); await expect(board.locator('[data-model]')).toHaveText(first!);
  });

  test('a job named under the board opens on the board', async ({ page }) => {
    await page.goto('/models/');
    await expect(page.locator('[data-switch][data-ready]')).toBeAttached();
    await page.locator('[data-hub] [data-job-link="finance"]').click();
    await expect(page.locator('[role=tab][data-job="finance"]')).toHaveAttribute('aria-selected', 'true'); await expect(page).toHaveURL(/#finance$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(200);
  });

  for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]]) {
    test(`fits a window ${width} wide in every job`, async ({ page }) => {
      await page.setViewportSize({ width, height }); await page.goto('/pl/models/');
      const board = page.locator('[data-switch][data-ready]'); await expect(board).toBeAttached();
      for (const tab of await board.locator('[role=tab]').all()) {
        await tab.click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      }
    });
  }
});
