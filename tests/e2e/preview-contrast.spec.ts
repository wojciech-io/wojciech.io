import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Contrast of every text node on the /revolution/ preview pages, in both modes (WCAG 2.x: 4.5:1, large text 3:1).
 * Catches the family of bug where a block keeps the ink colour of the other mode: dark ink on a near-black section
 * (a cream block inside a dark page, or a light-mode ink rule left on a dark band).
 *
 * Static pages: effective colours are computed here: opacity of the text and of every ancestor, background of the
 * first opaque ancestor. Text on images (photo heroes, .lb), gradients drawn by pseudo-elements and the app screens
 * inside mock-ups is skipped. maintenance.html is the one static page left; its mode is `ws-theme`, like the React pages'.
 *
 * React pages (the new Home, About, Insights ...): their backgrounds are often a sibling layer or an <img> under the
 * text, which the ancestor walk above cannot see, so they are measured with axe-core's color-contrast rule, which
 * resolves the paint stack. Decorative text (aria-hidden) is left out, as on the static pages. The violations the
 * new pages shipped with are listed in preview-contrast.known.json: a design fix removes an entry (the test fails
 * until it is removed, so the list only shrinks), and any violation not in the list fails. Their mode is `ws-theme`.
 *
 * Which kind a page is gets decided in the browser, so a page that moves to React changes method by itself.
 */
const PAGES = [
  // The Home opens with one of three heroes (apps/revolution-home/src/hero-test.ts): each one is measured.
  '/revolution/?hero=a',
  '/revolution/?hero=b',
  '/revolution/?hero=c',
  '/revolution/about.html',
  '/revolution/insights.html',
  '/revolution/cases.html',
  '/revolution/contact.html',
  '/revolution/stack.html',
  '/revolution/library.html',
  '/revolution/insight.html',
  '/revolution/app.html',
  // work.html, article.html, work/content-studio.html and apps/adsai.html only forward to pages measured here.
  '/revolution/work/website-migration.html',
  '/revolution/apps/team-task-board.html',
  '/revolution/insights/measure-mature-cohorts.html',
  '/revolution/newsletter.html',
  '/revolution/privacy.html',
  '/revolution/gtm.html',
  '/revolution/marketing.html',
  '/revolution/growth.html',
  '/revolution/maintenance.html',
];

const KNOWN: string[] = JSON.parse(readFileSync(new URL('./preview-contrast.known.json', import.meta.url), 'utf8'));

/** axe on a rendered React page: the violations, as `<path> <mode>: <text>` keys like those in the known list. */
async function reactViolations(page: Page, path: string, mode: string): Promise<{ keys: string[]; detail: string[] }> {
  await page.waitForFunction(() => (document.getElementById('root')?.childElementCount ?? 0) > 0);
  await page.waitForTimeout(400);
  const r = await new AxeBuilder({ page }).withRules(['color-contrast']).exclude('[aria-hidden="true"]').analyze();
  const keys: string[] = [];
  const detail: string[] = [];
  for (const v of r.violations) {
    for (const n of v.nodes) {
      const text = n.html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const d = (n.any[0]?.data ?? {}) as { contrastRatio?: number; fgColor?: string; bgColor?: string };
      keys.push(`${path} ${mode}: ${text}`);
      detail.push(`${d.contrastRatio}:1 fg=${d.fgColor} bg=${d.bgColor} ${n.target.join(' ')} "${text}"`);
    }
  }
  return { keys: [...new Set(keys)], detail };
}

for (const mode of ['light', 'dark'] as const) {
  for (const path of PAGES) {
    test(`text contrast, ${mode} mode: ${path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'chromium-desktop', 'Measured once, at desktop width.');
      await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
      await page.addInitScript((m) => {
        try { localStorage.setItem('wl-mode', m); localStorage.setItem('v4theme', m); localStorage.setItem('ws-theme', m); } catch { /* storage blocked */ }
      }, mode);
      await page.goto(path, { waitUntil: 'load' });

      if (await page.locator('script[src*="/revolution/assets/home/home.js"]').count()) {
        const { keys, detail } = await reactViolations(page, path, mode);
        const known = KNOWN.filter((k) => k.startsWith(`${path} ${mode}: `));
        const fresh = keys.filter((k) => !known.includes(k));
        const fixed = known.filter((k) => !keys.includes(k));
        expect(fresh, `${path} (${mode}) has text under the WCAG ratio:\n${detail.join('\n')}`).toEqual([]);
        expect(fixed, `${path} (${mode}): fixed, remove from tests/e2e/preview-contrast.known.json`).toEqual([]);
        return;
      }

      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 600) await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(400);

      const fails = await page.evaluate(() => {
        type C = { r: number; g: number; b: number; a: number };
        const parse = (s: string): C => { const m = (s.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
        const lum = ({ r, g, b }: C) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const over = (top: C, bot: C): C => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
        const out: string[] = [];
        const seen = new Set<string>();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n: Node | null;
        while ((n = walker.nextNode())) {
          const t = (n.nodeValue ?? '').trim();
          const el = n.parentElement;
          if (t.length < 2 || !el) continue;
          if (el.closest('script,style,noscript,template,svg,[hidden],[aria-hidden="true"],picture,.scr,[data-ui],.u-app,.doc,.cv,.lb,.hero__obj')) continue;
          const box = el.getBoundingClientRect();
          if (box.width < 2 || box.height < 2) continue;
          let op = 1, hidden = false, image = false;
          const chain: CSSStyleDeclaration[] = [];
          for (let node: Element | null = el; node; node = node.parentElement) {
            const c = getComputedStyle(node);
            op *= Number(c.opacity);
            if (c.display === 'none' || c.visibility === 'hidden') hidden = true;
            if (c.backgroundImage !== 'none') image = true;
            chain.push(c);
          }
          if (hidden || op < 0.05 || image) continue;
          const layers: C[] = [];
          for (const c of chain) { const col = parse(c.backgroundColor); if (col.a > 0) layers.push(col); if (col.a >= 1) break; }
          let bg: C = { r: 255, g: 255, b: 255, a: 1 };
          for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
          const cs = getComputedStyle(el);
          const fg0 = parse(cs.color);
          const fg = over({ ...fg0, a: fg0.a * op }, bg);
          const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
          const size = parseFloat(cs.fontSize);
          const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
          if (ratio < (large ? 3 : 4.5)) {
            const key = `${el.tagName}.${el.className}${t.slice(0, 20)}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push(`${ratio.toFixed(2)}:1 ${size}px <${el.tagName.toLowerCase()} class="${String(el.className).slice(0, 40)}"> "${t.slice(0, 40)}" fg=${cs.color} bg=rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`);
          }
        }
        return out;
      });
      expect(fails, `${path} (${mode}) has text under the WCAG ratio:\n${fails.join('\n')}`).toEqual([]);
    });
  }
}

/**
 * Logos are drawn with filter:brightness(0) in light mode. A background on the <img> turns into a solid black box under that filter
 * (the IVISKIN and Neatsvor row on About did exactly that when a "white ground for every .s" rule matched img.s).
 */
for (const mode of ['light', 'dark'] as const) {
  for (const path of ['/revolution/about.html', '/revolution/work.html', '/revolution/gtm.html', '/revolution/marketing.html', '/revolution/growth.html']) {
    test(`logo images have no background, ${mode} mode: ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
      await page.addInitScript((m) => {
        try { localStorage.setItem('wl-mode', m); localStorage.setItem('v4theme', m); } catch { /* storage blocked */ }
      }, mode);
      await page.goto(path, { waitUntil: 'load' });
      const boxed = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLImageElement>('img[src*="logos/"]')]
          .filter((img) => {
            const m = getComputedStyle(img).backgroundColor.match(/[\d.]+/g) ?? [];
            return (m.length > 3 ? Number(m[3]) : 1) > 0;
          })
          .map((img) => img.getAttribute('src')),
      );
      expect(boxed, `${path} (${mode}): logo <img> with a background`).toEqual([]);
    });
  }
}

/**
 * axe leaves the footer of the React pages "incomplete" (it cannot resolve the band behind the column headings),
 * so the headings are measured directly: ink at the opacity it is drawn with, over the colour of the band.
 * Fixed: the headings are drawn at .72 of the ink (was .5, 3.59:1).
 */
test('footer column headings of the React pages meet 4.5:1 on their band', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-desktop', 'Measured once, at desktop width.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/revolution/');
  await page.locator('.pf__cols h3').first().scrollIntoViewIfNeeded();
  const ratios = await page.evaluate(() => {
    const parse = (s: string) => { const m = (s.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
    const lum = (c: { r: number; g: number; b: number }) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    return [...document.querySelectorAll<HTMLElement>('.pf__cols h3')].map((h) => {
      let bg = { r: 255, g: 255, b: 255, a: 1 };
      for (let n: HTMLElement | null = h; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a >= 1) { bg = c; break; } }
      const f0 = parse(getComputedStyle(h).color);
      const fg = { r: f0.r * f0.a + bg.r * (1 - f0.a), g: f0.g * f0.a + bg.g * (1 - f0.a), b: f0.b * f0.a + bg.b * (1 - f0.a) };
      const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
      return { text: h.textContent?.trim(), ratio: Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100 };
    });
  });
  expect(ratios.length).toBeGreaterThan(0);
  for (const { text, ratio } of ratios) expect(ratio, `footer heading "${text}"`).toBeGreaterThanOrEqual(4.5);
});
