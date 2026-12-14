import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pages as syncedPages } from '../../scripts/sync-preview-chrome.mjs';
import { staticPages } from './revolution-pages';

/*
 * While the menu of a preview page is open it is a modal layer: the page behind it is inert, Tab cycles through the header and the
 * menu only, the page does not scroll behind it, and the footer links are 44px targets on touch. The script is shared
 * (assets/g22/menu-a11y.js) and follows html.mn-open, so no page script has to change.
 */

const dir = join(__dirname, '..', '..', 'public', 'revolution');
const css = readFileSync(join(dir, 'assets', 'g22', 'g22.css'), 'utf8');
const js = readFileSync(join(dir, 'assets', 'g22', 'menu-a11y.js'), 'utf8');
const pages = readdirSync(dir).filter((f) => f.endsWith('.html'));
const withMenu = pages.filter((f) => readFileSync(join(dir, f), 'utf8').includes('id="mn"'));

describe('menu as a modal layer', () => {
  it('finds the menu on every static top-level page (the React pages render their own)', () => {
    const synced = (syncedPages() as Array<{ path: string }>).map((p) => p.path).filter((p) => !p.includes('/'));
    expect(synced.length).toBeGreaterThan(0);
    expect([...withMenu].sort()).toEqual([...synced].sort());
  });

  it.each(withMenu)('%s loads the shared script once', (page) => {
    const html = readFileSync(join(dir, page), 'utf8');
    expect(html.split('assets/g22/menu-a11y.js').length - 1).toBe(1);
    expect(html).toContain('<script src="assets/g22/menu-a11y.js" defer></script>');
  });

  // The detail pages moved to React (they render their own menu) or forward to their replacement; any static one left keeps this menu.
  const detail = staticPages().map((p) => p.page).filter((p) => p.includes('/'));

  it.skipIf(detail.length > 0)('no static detail page is left: work, apps and insights are React pages', () => { expect(detail).toEqual([]); });

  it.each(detail)('%s has the menu, loads the shared focus trap once, and runs the chrome script', (page) => {
    const html = readFileSync(join(dir, page), 'utf8');
    expect(html).toContain('id="mn"');
    expect(html.split('assets/g22/menu-a11y.js').length - 1).toBe(1);
    expect(html).toContain('<script src="../assets/g22/menu-a11y.js" defer></script>');
    expect(html.split('assets/g22/chrome.js').length - 1).toBe(1);
    expect(html).toContain('<link rel="stylesheet" href="../assets/g22/chrome.css">');
    // the old header, menu and footer built at runtime are gone
    expect(html).not.toContain('data-nav');
    expect(html).not.toContain('data-ftr');
    expect(html).not.toContain('assets/g22/modes4.js');
  });

  it('the script isolates everything but the header and the menu, and traps Tab', () => {
    expect(js).toContain('sib.inert = true');
    expect(js).toContain('el.inert = false');
    expect(js).toContain('classList.contains("mn-open")');
    expect(js).toContain('attributeFilter: ["class"]');
    expect(js).toContain('e.key !== "Tab"');
    expect(js).toMatch(/e\.shiftKey && at === first/);
    expect(js).toMatch(/!e\.shiftKey && at === last/);
  });

  it('the page does not scroll behind the open menu', () => {
    expect(css).toMatch(/html\.mn-open\{overflow:hidden;overscroll-behavior:none\}/);
  });

  it('one reading progress line: the header keeps its own, the fixed one from ui.js is hidden', () => {
    expect(css).toContain('html:has(.nav__pg) .m-prog{display:none}');
  });

  it('the closed search layer of /work is out of reach (the hidden attribute lost to its display:grid)', () => {
    expect(css).toContain('.sx[hidden]{visibility:hidden}');
  });

  it('footer links and language chips of the menu are 44px targets on touch and tablets', () => {
    expect(css).toMatch(/@media \(pointer:coarse\),\(max-width:1024px\)\{\s*html \.mn \.mn__so a,html \.mn \.mn__set a\{[^}]*min-height:44px/);
    expect(css).toMatch(/html \.mn \.mn__lang a\{min-width:44px;min-height:44px\}/);
  });
});
