import { test, expect, type Page } from '@playwright/test';

/**
 * The interactive demos of the /revolution/ preview (built from apps/revolution-demos into a shadow root).
 * One real click path per demo, plus the things that break when a demo is dropped into a page: script errors,
 * sideways scroll, text below 11.5px and menus that open outside the shadow root.
 */
type Demo = { name: string; path: string; play: (page: Page) => Promise<void> };

const demos: Demo[] = [
  // adsai: apps/adsai.html now forwards to app.html?app=adsai, which links the full AdsAI app instead of the embedded demo.
  {
    name: 'lead',
    path: '/revolution/apps/inbound-lead-review-agent.html',
    play: async (page) => {
      const d = page.locator('[data-rev-demo="lead"]');
      await d.locator('[data-ask="0"]').click();
      await expect(d.locator('#ta')).toHaveValue(/How many people would join the trial\?/);
      await d.locator('.owner').click();
      await d.locator('.opt').nth(1).click();
      await d.locator('[data-ok]').click();
      await expect(d.locator('#crm .rec')).toContainText('Solutions engineer');
    },
  },
  {
    name: 'search',
    path: '/revolution/insights/evaluate-ai-search-visibility.html',
    play: async (page) => {
      const d = page.locator('[data-rev-demo="search"]');
      await d.locator('[data-run="1"]').click();
      await d.locator('[data-cell="0-1"]').click();
      await expect(d.locator('[data-cell="0-1"]')).toContainText('Yes');
    },
  },
  {
    name: 'hub',
    path: '/revolution/apps/marketing-performance-hub.html',
    play: async (page) => {
      const d = page.locator('[data-rev-demo="hub"]');
      await d.locator('[data-seg="rule"] [data-v="est"]').click();
      await expect(d.locator('[data-kpi="status"]')).toContainText('Provisional');
      await d.locator('[data-publish]').click();
      await expect(d.locator('[data-undo]')).toBeVisible();
    },
  },
  {
    name: 'board',
    path: '/revolution/apps/team-task-board.html',
    play: async (page) => {
      const d = page.locator('[data-rev-demo="board"]');
      await d.locator('[data-card="call"] .status').click();
      await d.locator('.opt', { hasText: 'Done' }).click();
      await expect(d.locator('[data-col="Done"] [data-card="call"]')).toBeVisible();
    },
  },
  {
    name: 'cohorts',
    path: '/revolution/apps/service-growth-analytics.html',
    play: async (page) => {
      const d = page.locator('[data-rev-demo="cohorts"]');
      await expect(d.locator('[data-save]')).toBeDisabled();
      await d.locator('[data-seg="rule"] [data-v="full"]').click();
      await expect(d.locator('[data-kpi="months"]')).toHaveText('Oct to Jun');
      await d.locator('[data-save]').click();
      await expect(d.locator('[data-undo]')).toBeVisible();
    },
  },
];

for (const demo of demos) {
  test(`revolution demo works on its page: ${demo.name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(demo.path, { waitUntil: 'load' });
    const host = page.locator(`[data-rev-demo="${demo.name}"]`);
    await expect(host).toHaveAttribute('data-ready', '');
    await host.scrollIntoViewIfNeeded();
    await demo.play(page);

    const found = await host.evaluate((el) => {
      const small: string[] = [];
      for (const node of el.shadowRoot!.querySelectorAll<HTMLElement>('*')) {
        const own = [...node.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim());
        if (own && node.getBoundingClientRect().width > 1 && parseFloat(getComputedStyle(node).fontSize) < 11.5) small.push(node.textContent!.trim().slice(0, 30));
      }
      return { small, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(found.small, 'text below 11.5px').toEqual([]);
    expect(found.sideways, 'the page must not scroll sideways').toBeLessThanOrEqual(1);
    expect(errors, 'script errors').toEqual([]);
  });
}

test('revolution demo: a task card can be dragged to another column', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-desktop', 'Columns sit side by side only on a wide screen.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/revolution/apps/team-task-board.html', { waitUntil: 'load' });
  const d = page.locator('[data-rev-demo="board"]');
  await d.locator('[data-col="Queued"]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const grip = (await d.locator('[data-card="mapping"] .grip').boundingBox())!;
  const target = (await d.locator('[data-col="In progress"]').boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, grip.y + 60, { steps: 12 });
  await expect(d.locator('[data-col="In progress"]')).toHaveClass(/target/);
  await page.mouse.up();
  await expect(d.locator('[data-col="In progress"] [data-card="mapping"]')).toBeVisible();
});
