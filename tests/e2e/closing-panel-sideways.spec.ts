import { test, expect } from '@playwright/test';

/** A link to words in the footer centres them, sideways too: the closing panel must have nowhere to slide (28.12.2026). */
test.use({ viewport: { width: 402, height: 760 } });

test('the closing panel does not slide sideways on a phone', async ({ page }) => {
  await page.goto('/pl/');
  await expect(page.locator('.end--dark .pf__ck')).toBeVisible();
  const slid = await page.evaluate(() => {
    const panel = document.querySelector('.end--dark')!;
    document.querySelector('.pf__ck')!.scrollIntoView({ inline: 'center', block: 'center', behavior: 'instant' });
    const byLink = panel.scrollLeft;
    panel.scrollLeft = 999;
    return { byLink, byHand: panel.scrollLeft, page: scrollX };
  });
  expect(slid).toEqual({ byLink: 0, byHand: 0, page: 0 });
});
