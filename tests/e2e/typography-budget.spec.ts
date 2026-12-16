import { test, expect } from '@playwright/test';

// Before the type roles (global.css, t-*), 14 pages rendered 103 distinct text
// styles between them. After: 12-21 per page on desktop. This fails a page that
// drifts past the budget, which is how the sprawl came back last time: one
// hand-tuned size or weight per component, each harmless on its own.
const BUDGET = 24;

// The new Home (the React page at /revolution/) has its own type scale and a longer page, so it gets its
// own ceiling instead of the 24 of the other pages. The static Home it replaced measured 53 under a
// ceiling of 56; the React Home is held to the same ceiling. Raise it only on purpose, the same way as BUDGET.
const BUDGET_BY_PATH: Record<string, number> = { '/revolution/?hero=a': 56, '/revolution/?hero=b': 56, '/revolution/?hero=c': 56 };

const PAGES = [
  '/',
  // one of three openings is drawn per visitor (hero-test.ts), so each one is held to the ceiling
  '/revolution/?hero=a',
  '/revolution/?hero=b',
  '/revolution/?hero=c',
  '/about/',
  '/work/',
  '/insights/',
  '/insights/claude-code-vs-clay/',
  '/contact/',
  '/subscribe/',
  '/apps/notch/',
] as const;

for (const path of PAGES) {
  test(`type budget: ${path}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium-desktop', 'Measured once, at desktop width.');
    await page.route(/https:\/\/.*cal\.com\/.*/, (route) => route.abort());
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    // A React page has no text until its bundle renders; measuring the empty shell would always pass.
    await page.waitForFunction(() => { const r = document.getElementById('root'); return !r || r.childElementCount > 0; });

    const styles = await page.evaluate(() => {
      const seen = new Map<string, string>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent?.trim() ?? '';
        const el = node.parentElement;
        if (text.length < 2 || !el) continue;
        // Decorative text (aria-hidden), the wordmark, and illustration art
        // inside covers are drawings, not copy.
        if (el.closest('script,style,noscript,svg,[aria-hidden="true"],.wordmark-brand,[data-type-exempt]')) continue;
        const box = el.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden') continue;
        const key = [
          cs.fontFamily.includes('Mono') ? 'mono' : 'sans',
          `${Math.round(parseFloat(cs.fontSize) * 2) / 2}px`,
          cs.fontWeight,
          cs.letterSpacing,
          cs.textTransform,
        ].join(' ');
        if (!seen.has(key)) seen.set(key, text.slice(0, 40));
      }
      return [...seen.entries()].map(([k, v]) => `${k} "${v}"`);
    });

    expect(styles.length, `${path} renders ${styles.length} text styles:\n${styles.join('\n')}`).toBeLessThanOrEqual(BUDGET_BY_PATH[path] ?? BUDGET);
  });
}
