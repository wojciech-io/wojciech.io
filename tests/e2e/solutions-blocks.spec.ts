import { test, expect, type Page } from '@playwright/test';

// The opening of Solutions: six blocks with the names of the problems. Each is a link, and the one you point at breaks.
const blocks = (page: Page) => page.locator('.s-brk a');
const picture = (page: Page) => page.locator('.s-brk .is-rest');

async function open(page: Page, size: { width: number; height: number }, path = '/solutions/') {
  await page.setViewportSize(size);
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  await page.goto(path);
  await expect(blocks(page)).toHaveCount(6);
}

test('every block leads to its own problem page', async ({ page }) => {
  await open(page, { width: 1440, height: 900 });
  const hrefs = await blocks(page).evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).pathname));
  expect(new Set(hrefs).size).toBe(6);
  for (const h of hrefs) expect((await page.request.get(h)).ok()).toBe(true);
});

test('a block breaks when the keyboard reaches it', async ({ page }) => {
  await open(page, { width: 1440, height: 900 });
  await expect(picture(page)).toHaveAttribute('src', /block-2-rest/);
  // The script draws the page again over the ready HTML, so the first focus can land on a block that goes away.
  await expect(async () => {
    await blocks(page).nth(0).focus();
    await blocks(page).nth(3).focus();
    await expect(picture(page)).toHaveAttribute('src', /block-4-rest/, { timeout: 3_000 });
  }).toPass({ timeout: 20_000 });
  await expect(blocks(page).nth(3)).toHaveClass(/is-on/);
});

for (const lang of ['', 'de/', 'es/', 'jp/', 'ar/']) for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
  test(`the names stay on their blocks (/${lang}solutions/ at ${size.width})`, async ({ page }) => {
    await open(page, size, `/${lang}solutions/`);
    await page.evaluate(() => document.fonts.ready);
    const out = await blocks(page).evaluateAll((all) => all.filter((a) => {
      const box = a.getBoundingClientRect(), name = a.querySelector('b')!.getBoundingClientRect();
      return name.left < box.left - 1 || name.right > box.right + 1 || name.top < box.top || name.bottom > box.bottom + 1;
    }).map((a) => a.textContent));
    expect(out).toEqual([]);
    const at = await blocks(page).evaluateAll((all) => all.map((a) => Math.round(a.getBoundingClientRect().left)));
    expect(at).toEqual([...at].sort((a, b) => (lang === 'ar/' ? b - a : a - b)));
    expect(new Set(at).size).toBe(6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

// A sticky left column once slid over the Proof block, which sits below it in the same grid.
for (const slug of ['leads-go-cold', 'ad-budget-leaks', 'funnel-drops', 'nobody-trusts-the-number', 'crm-is-a-mess', 'internal-tool']) {
  test(`the product screen never covers Proof (${slug})`, async ({ page }) => {
    // 44 frames at three times the pixels: Safari on the CI machine needs 18 to 26 s for any of these pages
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await page.goto(`/solutions/${slug}/`);
    await expect(page.locator('#build .s-proof')).toBeVisible();
    const covered = await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto';
      const left = document.querySelector('#build > .q-sec__l')!, proof = document.querySelector('#build .s-proof')!;
      const start = document.querySelector('#build')!.getBoundingClientRect().top + scrollY - innerHeight;
      let most = -Infinity;
      for (let y = start; y < start + 2600; y += 60) {
        scrollTo(0, y);
        await new Promise(requestAnimationFrame);
        most = Math.max(most, left.getBoundingClientRect().bottom - proof.getBoundingClientRect().top);
      }
      return most;
    });
    expect(covered).toBeLessThanOrEqual(0);
  });
}
