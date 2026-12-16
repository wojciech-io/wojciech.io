// Tier 5a: Visual regression baseline
//
// Threshold rationale: 0.1 maxDiffPixelRatio is lenient initially. Tighten to 0.02
// after 2-3 weeks of stable runs. Mask animated/dynamic regions (live counters,
// recent-activity sections, auto-advancing sliders) with `mask: [page.locator(...)]`.
//
// Why a separate spec file: visual specs run slower and are environment-sensitive
// (font rendering varies between local macOS and Linux CI). Keeping them apart from
// smoke.spec.ts lets us run smoke fast on every PR while visual runs nightly.

import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });
// long pages, walked from top to bottom before the capture
test.setTimeout(90_000);

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-desktop', 'Visual baselines are captured in Chromium only.');
  // Only darwin baselines are committed. Skip on Linux CI until linux baselines are generated.
  // To generate: npx playwright test --update-snapshots  (on Linux runner, then commit the -linux.png files)
  test.skip(process.platform !== 'darwin', 'Visual baselines are macOS-only — linux snapshots not yet generated.');
});

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'about', path: '/about/' },
  { name: 'work', path: '/work/' },
  { name: 'ai-systems', path: '/ai-systems/' },
  { name: 'contact', path: '/contact/' },
  { name: 'insights', path: '/insights/' },
];

for (const viewport of VIEWPORTS) {
  for (const page of PAGES) {
    test(`visual: ${page.name} @ ${viewport.name}`, async ({ page: pwPage }) => {
      await pwPage.setViewportSize({ width: viewport.width, height: viewport.height });
      await pwPage.emulateMedia({ reducedMotion: 'reduce' });
      // An answered consent question: the bar, and the room the footer makes for it, stay out of the picture.
      await pwPage.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
      await pwPage.goto(page.path);
      await pwPage.waitForLoadState('networkidle');
      // Sections appear and images load as they scroll into view, and a fullPage screenshot does not scroll.
      // Without this walk half of the Home is blank in the baseline and a section could vanish unnoticed.
      await pwPage.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 100));
        }
        window.scrollTo(0, 0);
      });
      await pwPage.waitForLoadState('networkidle');
      await pwPage.waitForTimeout(500);

      await expect(pwPage).toHaveScreenshot(`${page.name}-${viewport.name}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.1,
        animations: 'disabled',
        mask: [pwPage.locator('#testimonial-slider-mobile')],
      });
    });
  }
}
