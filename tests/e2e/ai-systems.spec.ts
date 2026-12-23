import { expect, test } from '@playwright/test';

test.describe('AI Systems', () => {
  for (const path of ['/ai-systems/', '/ar/ai-systems/', '/pl/ai-systems/', '/jp/ai-systems/']) {
    test(`${path}: the tabs and the approve button work`, async ({ page }) => {
      await page.goto(path);
      const box = page.locator('.ax');
      await box.scrollIntoViewIfNeeded();
      const tabs = box.getByRole('tab');
      await tabs.nth(1).click();
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
      await expect(box.getByRole('tabpanel')).toHaveCount(1);

      const win = box.locator('.aw-ui.aw-on');
      await expect(win.locator('.aw-num')).toContainText('166');
      await win.locator('.aw-btn').click();
      await expect(win.locator('.aw-win')).toHaveClass(/is-ok/);
      await expect(win.locator('.aw-done button')).toBeFocused();
      await expect(win.getByRole('status')).not.toBeEmpty();
      await win.locator('.aw-done button').click();
      await expect(win.locator('.aw-win')).not.toHaveClass(/is-ok/);
    });
  }

  test('the arrow keys move between the apps', async ({ page }) => {
    await page.goto('/ai-systems/');
    const tabs = page.locator('.ax').getByRole('tab');
    await tabs.first().focus();
    await page.keyboard.press('ArrowLeft');
    await expect(tabs.last()).toBeFocused();
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  });

  test('with less motion there is no film, with motion it leaves after one round', async ({ page }) => {
    const film = page.locator('[data-arches] video');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-systems/');
    await page.waitForLoadState('load');
    await expect(film).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const asked = page.waitForRequest(/ai-systems\/arches\.(webm|mp4)/);
    await page.reload();
    await asked;
    await expect(film).toHaveCount(0, { timeout: 10_000 });
    await expect(page.locator('[data-arches] img')).toBeVisible();
  });
});
