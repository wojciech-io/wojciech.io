import { test, expect, type Page } from '@playwright/test';

/**
 * Cloudflare keeps CSS and JS in browsers for at least four hours whatever `_headers` says (zone setting
 * "Browser Cache TTL"), so the React pages ask for every stylesheet and script under /revolution/assets/ by content: a
 * ?v=<hash> the build adds (the bundle's entry and stylesheet, whose names Vite keeps stable), or a hash
 * in the file name (the chunks Vite splits off). This reads what a real browser requests.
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

for (const path of ['/', '/gtm/', '/pl/about/']) test(`${path} requests its bundle and stylesheet by content`, async ({ page }) => {
  const seen = record(page);
  await page.goto(path);
  await page.waitForFunction(() => (document.getElementById('root')?.childElementCount ?? 0) > 0);

  // The module entry once, by its plain address: the chunks import it so, and a second address is a second React.
  expect(seen.filter((u) => u.startsWith('/revolution/assets/home/home.js')), seen.join('\n')).toEqual(['/revolution/assets/home/home.js']);
  expect(seen.some((u) => /^\/revolution\/assets\/home\/home\.css\?v=[0-9a-f]{10}$/.test(u)), seen.join('\n')).toBe(true);
  // home.js by its plain address (above); a string table carries its hash in its name (table.<lang>.<hash>.json).
  const bare = seen.filter((u) => u !== '/revolution/assets/home/home.js' && !/\/assets\/i18n\/table\.\w+\.[0-9a-f]{10}\.json$/.test(u) && !VERSIONED.test(u) && !HASHED_NAME.test(u.split('?')[0]));
  expect(bare, `requested without a version:\n${bare.join('\n')}`).toEqual([]);
});
