import { test, expect } from '@playwright/test';

const ARTICLE = 'insights/gtm-ai-agent-four-layer-architecture-guide/';

test('the form under an article signs a reader up', async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  let sent: Record<string, unknown> | undefined;
  await page.route('**/api/subscribe', async (r) => {
    sent = r.request().postDataJSON();
    await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto(`/${ARTICLE}`);
  const box = page.locator('.nls [data-nlf]');
  await expect(box).toHaveAttribute('data-wired', '1');
  await box.locator('input[name="email"]').fill('reader@example.com');
  await box.locator('button[type="submit"]').click();
  await expect(box.locator('.q-nlf__s')).not.toBeEmpty();
  expect(sent).toBeUndefined();
  await box.locator('input[name="consent"]').check();
  await box.locator('button[type="submit"]').click();
  await expect(box.locator('.q-nlok')).toBeVisible();
  expect(sent).toMatchObject({ email: 'reader@example.com', consent: true, website: '' });
  // One invitation on a page: the footer leaves its own out.
  await expect(page.locator('.fnl')).toBeHidden();
});

for (const lang of ['', 'pl/', 'de/', 'es/', 'it/', 'dk/', 'no/', 'jp/', 'ar/']) {
  test(`the strip under an article fits a phone (${lang || 'en/'})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await page.goto(`/${lang}${ARTICLE}`);
    const wide = await page.locator('.nls').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll('h2, p, li, time, input[type=email], button, label')]
        .filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && (r.left < box.left || r.right > box.right || n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== 'inline'); })
        .map((n) => n.textContent);
    });
    expect(wide).toEqual([]);
  });
}
