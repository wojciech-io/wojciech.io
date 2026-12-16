import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOP, chromeSource, pages } from '../../scripts/sync-preview-chrome.mjs';
import { HOME_BUNDLE, HOME_STYLES, standalonePages, staticPages } from './revolution-pages';

/**
 * The static preview pages under public/revolution/ share one chrome: the countdown bar, the header
 * with the language pill, the modal menu and the footer. scripts/sync-preview-chrome.mjs copies it
 * onto the static top-level pages and the detail pages in work/, apps/ and insights/. The Home used to
 * be the source; it is a React page now, so the source is the first static page of SOURCE_ORDER. Pages
 * that moved to React have their own chrome and leave this list by themselves. A page that drifted
 * fails here; fix it by running `node scripts/sync-preview-chrome.mjs` and committing the result.
 */
const root = process.cwd();
const rev = join(root, 'public', 'revolution');
const run = (...args: string[]) =>
  spawnSync(process.execPath, [join(root, 'scripts', 'sync-preview-chrome.mjs'), ...args], { encoding: 'utf8' });

const synced: string[] = (pages() as Array<{ path: string }>).map((p) => p.path);
const top = synced.filter((p) => !p.includes('/'));
const detail = synced.filter((p) => p.includes('/'));
const all = synced;
const html = (page: string) => readFileSync(join(rev, page), 'utf8');

describe('preview chrome', () => {
  it('every preview page carries the same chrome as the Home', () => {
    const r = run('--check');
    expect(r.stdout.trim(), r.stderr).toBe('chrome in sync');
    expect(r.status).toBe(0);
  });

  it('covers every static page, and only those', () => {
    // system.html is a design-system sheet with no site chrome; it was never synced.
    const expected = staticPages().map((p) => p.page).filter((p) => p !== 'system.html');
    expect([...all].sort()).toEqual(expected);
    // React pages (index.html among them) are left to their own chrome.
    expect(all).not.toContain('index.html');
    expect(top.every((p) => (TOP as string[]).includes(p.replace(/\.html$/, '')))).toBe(true);
    // work, apps and insights moved to React or forward to their replacement: no static detail page has to be left.
  });

  it('maintenance is the one page that stands alone: new styles, no bundle, no chrome, the three ways to reach him', () => {
    const alone = standalonePages();
    expect(alone.map((p) => p.page)).toEqual(['maintenance.html']);
    const doc = alone[0].html;
    expect(doc).toContain(`href="${HOME_STYLES}"`);
    expect(doc).not.toContain(HOME_BUNDLE);
    expect(doc).not.toMatch(/class="cdb"|id="mn"|assets\/g22\//);
    expect(doc).toContain('content="noindex, nofollow"');
    for (const href of ['https://cal.com/wojciech-luszczynski/30-minutes', 'https://subscribe.wojciech.io/', 'https://www.linkedin.com/in/wojciech-luszczynski/']) expect(doc).toContain(`href="${href}"`);
  });

  it('takes the chrome from a static page while one is left', () => {
    const source = chromeSource();
    if (!all.length) {
      expect(source).toBeNull();
      return;
    }
    expect(source, 'no static page left to take the chrome from').not.toBeNull();
    expect(all).toContain(`${source!.id}.html`);
  });

  it.each(all)('%s: bar above the header, grouped footer links with the RSS feed, menu, language pill, book dialog', (page) => {
    const doc = html(page);
    const up = page.includes('/') ? '../' : '';
    expect(doc).toContain('<b>Pages</b>');
    expect(doc).toContain('<b>Follow on</b>');
    expect(doc).toContain('<b class="g2">Subscribe</b>');
    expect(doc).toContain('href="/rss.xml"');
    expect(doc).toContain(`<a href="${up}gtm.html">GTM</a>`);
    expect(doc.indexOf('<aside class="cdb"')).toBeGreaterThan(-1);
    expect(doc.indexOf('<aside class="cdb"')).toBeLessThan(doc.indexOf('<nav class="nav" id="nav"'));
    expect(doc).toContain('id="mn"');
    expect(doc).toContain('id="bk"');
    expect(doc).toContain('data-lang-sel');
    expect(doc).toContain(`<a class="brand" href="${up}index.html"`);
    // the language pill links to the page itself
    expect(doc).toContain(`hreflang="en" lang="en" data-lang="en"`);
    expect(doc).toContain(`href="${page.split('/').pop()}" hreflang="en"`);
  });

  it.each(detail)('%s: every relative path of the chrome leads to a file that exists', (page) => {
    const doc = html(page);
    const dir = join(rev, page.split('/')[0]);
    const chrome = [doc.slice(doc.indexOf('<nav class="nav" id="nav"'), doc.indexOf('</nav>', doc.indexOf('<nav class="nav" id="nav"'))), doc.slice(doc.indexOf('<div class="mn" id="mn"'))].join('');
    const refs = [...chrome.matchAll(/\b(?:href|src|poster)="((?!https?:|\/|#|mailto:|data:|javascript:)[^"#?]+)/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThan(10);
    for (const ref of refs) {
      if (ref.endsWith('.html') && !ref.includes('/')) continue; // the page's own file in the language links
      expect(ref.startsWith('../'), `${page}: ${ref} must start from the site root`).toBe(true);
      expect(() => readFileSync(join(dir, ref)), `${page}: ${ref} is missing`).not.toThrow();
    }
  });

  it('the hero and the note header are never held back by a reveal that waits for a script', () => {
    const js = readFileSync(join(rev, 'assets', 'v4', 'motion4.js'), 'utf8');
    const groups = /const groups = \[([\s\S]*?)\];/.exec(js)?.[1] ?? '';
    expect(groups).not.toContain("'.hero__grid>*'");
    expect(groups).not.toContain('.art__hd');
    const css = readFileSync(join(rev, 'assets', 'v4', 'v4.css'), 'utf8');
    expect(css).toMatch(/\.mo :is\(\.hero__grid,\.art__hd\)>\*[^{]*\{animation:m4-rise/);
    // the safety net for whatever else is on the first screen
    expect(js).toContain("$$('.rv:not(.in)')");
  });
  it('from 900px the header shows the language pill, Book a call and the day/night switch; below that they live in the menu', () => {
    const css = readFileSync(join(rev, 'assets', 'g22', 'g22.css'), 'utf8');
    // the hiding rule is bounded to tablets (768 to 899) and to phones; nothing hides the controls from 900px up
    expect(css).toMatch(/@media \(min-width:768px\) and \(max-width:899px\)\{\s*\.nav \.btns>\.btn,\.nav \.btns>\.mode,\.nav \.btns>\.lang/);
    expect(css).not.toMatch(/@media \(min-width:768px\)\{[^}]*\.nav \.btns>\.lang[^}]*display:none/);
    // the footer logo strip must not widen the page on the detail pages, where body is the only clip
    expect(css).toContain('html .s.ft{overflow-x:clip}');
    for (const page of all) {
      const html = readFileSync(join(rev, page), 'utf8');
      expect(html, `${page}: language pill`).toContain('data-lang-sel');
      expect(html, `${page}: Book a call`).toContain('<a class="btn" href="#book">Book a call');
      expect(html, `${page}: mode switch`).toContain('data-mode-toggle');
    }
  });
});
