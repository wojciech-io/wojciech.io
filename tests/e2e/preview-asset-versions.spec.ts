import { test, expect } from '@playwright/test';

/**
 * Cloudflare keeps CSS and JS in browsers for at least four hours whatever `_headers` says (zone setting
 * "Browser Cache TTL"), so the /revolution/ preview asks for every stylesheet and script by content hash.
 * The static pages get it from the build; the files the shared UI script loads at run time get it from
 * that script. This reads what a real browser requests.
 */
test('the /revolution/ preview requests every stylesheet and script with a content hash, run-time ones included', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', (route) =>
    ['image', 'media', 'font'].includes(route.request().resourceType()) ? route.abort() : route.fallback(),
  );
  const seen: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.startsWith('/revolution/') && /\.(css|js)$/.test(u.pathname)) seen.push(u.pathname + u.search);
  });

  await page.goto('/revolution/');
  // ui.js adds motion.css, ui.css and rhythm.css after the page has loaded.
  await expect.poll(() => seen.some((u) => u.includes('/assets/motion/motion.css')), { timeout: 15_000 }).toBe(true);

  const bare = seen.filter((u) => !/\?v=[0-9a-f]{10}$/.test(u));
  expect(bare, `requested without a version:\n${bare.join('\n')}`).toEqual([]);
  expect(seen.length).toBeGreaterThan(12);

  // The run-time files carry the version of ui.js itself.
  const ui = seen.find((u) => u.startsWith('/revolution/assets/motion/ui.js'))!;
  const version = ui.split('?v=')[1];
  expect(seen).toContain(`/revolution/assets/motion/motion.css?v=${version}`);
});
