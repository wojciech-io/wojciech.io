import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

/**
 * Cloudflare keeps CSS and JS in browsers for at least four hours whatever `_headers` says (zone setting
 * "Browser Cache TTL"), so the /revolution/ preview asks for every stylesheet and script by content: a
 * ?v=<hash> the build adds (static pages, and the React bundle's entry and stylesheet, whose names Vite
 * keeps stable), or a hash in the file name (the chunks Vite splits off). The files the shared UI script
 * of the static pages loads at run time carry that script's version. This reads what a real browser requests.
 */

const VERSIONED = /\?v=[0-9a-f]{10}$/;
// Vite names split chunks `<name>-<8+ char hash>.js`.
const HASHED_NAME = /\/chunks\/[\w.-]+-[\w-]{8,}\.(?:js|css)$/;

function record(page: Page): string[] {
  const seen: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.startsWith('/revolution/') && /\.(css|js)$/.test(u.pathname)) seen.push(u.pathname + u.search);
  });
  return seen;
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', (route) =>
    ['image', 'media', 'font'].includes(route.request().resourceType()) ? route.abort() : route.fallback(),
  );
});

test('the new Home (React) requests its bundle and stylesheet by content', async ({ page }) => {
  const seen = record(page);
  await page.goto('/revolution/');
  await page.waitForFunction(() => (document.getElementById('root')?.childElementCount ?? 0) > 0);

  expect(seen.some((u) => /^\/revolution\/assets\/home\/home\.js\?v=[0-9a-f]{10}$/.test(u)), seen.join('\n')).toBe(true);
  expect(seen.some((u) => /^\/revolution\/assets\/home\/home\.css\?v=[0-9a-f]{10}$/.test(u)), seen.join('\n')).toBe(true);
  const bare = seen.filter((u) => !VERSIONED.test(u) && !HASHED_NAME.test(u.split('?')[0]));
  expect(bare, `requested without a version:\n${bare.join('\n')}`).toEqual([]);
});

test('a static preview page requests every stylesheet and script with a content hash, run-time ones included', async ({ page }) => {
  // gtm.html is a React page now; the check runs again if a static content page comes back.
  test.skip(readFileSync(new URL('../../public/revolution/gtm.html', import.meta.url), 'utf8').includes('/revolution/assets/home/home.js'), 'No static content page is left in the preview.');
  const seen = record(page);
  await page.goto('/revolution/gtm.html');
  // ui.js adds ui.css (and motion.css, rhythm.css where the page does not link them) after the page has loaded.
  await expect.poll(() => seen.some((u) => u.includes('/assets/motion/ui.css')), { timeout: 15_000 }).toBe(true);

  const bare = seen.filter((u) => !VERSIONED.test(u));
  expect(bare, `requested without a version:\n${bare.join('\n')}`).toEqual([]);
  expect(seen.length).toBeGreaterThan(8);

  // The run-time files carry the version of ui.js itself.
  const ui = seen.find((u) => u.startsWith('/revolution/assets/motion/ui.js'))!;
  const version = ui.split('?v=')[1];
  expect(seen).toContain(`/revolution/assets/motion/ui.css?v=${version}`);
});
