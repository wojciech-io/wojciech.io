import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The static preview pages under public/revolution/ share one chrome: the countdown bar, the header
 * with the language pill, the modal menu and the footer. The Home (index.html) is the source and
 * scripts/sync-preview-chrome.mjs copies it onto the 12 top-level pages and the 19 detail pages in
 * work/, apps/ and insights/. A page that drifted fails here; fix it by running
 * `node scripts/sync-preview-chrome.mjs` and committing the result.
 */
const root = process.cwd();
const rev = join(root, 'public', 'revolution');
const run = (...args: string[]) =>
  spawnSync(process.execPath, [join(root, 'scripts', 'sync-preview-chrome.mjs'), ...args], { encoding: 'utf8' });

const top = ['404', 'about', 'article', 'cookies', 'growth', 'gtm', 'insights', 'maintenance', 'marketing', 'newsletter', 'privacy', 'work'].map((p) => `${p}.html`);
const detail = ['work', 'apps', 'insights'].flatMap((d) => readdirSync(join(rev, d)).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`));
const all = [...top, ...detail];
const html = (page: string) => readFileSync(join(rev, page), 'utf8');

describe('preview chrome', () => {
  it('every preview page carries the same chrome as the Home', () => {
    const r = run('--check');
    expect(r.stdout.trim(), r.stderr).toBe('chrome in sync');
    expect(r.status).toBe(0);
  });

  it('covers all 31 pages', () => {
    expect(top).toHaveLength(12);
    expect(detail.length).toBeGreaterThanOrEqual(19);
    expect(all.length).toBeGreaterThanOrEqual(31);
  });

  it.each(all)('%s: bar above the header, grouped footer links with the RSS feed, menu, language pill, book dialog', (page) => {
    const doc = html(page);
    const up = page.includes('/') ? '../' : '';
    // maintenance keeps its own one-line footer
    if (page !== 'maintenance.html') {
      expect(doc).toContain('<b>Pages</b>');
      expect(doc).toContain('<b>Follow on</b>');
      expect(doc).toContain('<b class="g2">Subscribe</b>');
      expect(doc).toContain('href="/rss.xml"');
      expect(doc).toContain(`<a href="${up}gtm.html">GTM</a>`);
    }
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
});
