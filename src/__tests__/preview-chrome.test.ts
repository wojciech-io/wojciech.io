import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The static preview pages under public/revolution/ share one chrome: the countdown bar, the header
 * with the language pill, the modal menu and the footer. The Home (index.html) is the source and
 * scripts/sync-preview-chrome.mjs copies it onto the other pages. A page that drifted fails here;
 * fix it by running `node scripts/sync-preview-chrome.mjs` and committing the result.
 */
const root = process.cwd();
const run = (...args: string[]) =>
  spawnSync(process.execPath, [join(root, 'scripts', 'sync-preview-chrome.mjs'), ...args], { encoding: 'utf8' });

describe('preview chrome', () => {
  it('every preview page carries the same chrome as the Home', () => {
    const r = run('--check');
    expect(r.stdout.trim(), r.stderr).toBe('chrome in sync');
    expect(r.status).toBe(0);
  });

  it('the footer carries the grouped link columns and the RSS feed', () => {
    for (const page of ['gtm', 'about', 'privacy', '404']) {
      const html = readFileSync(join(root, 'public', 'revolution', `${page}.html`), 'utf8');
      expect(html, page).toContain('<b>Pages</b>');
      expect(html, page).toContain('<b>Follow on</b>');
      expect(html, page).toContain('<b class="g2">Subscribe</b>');
      expect(html, page).toContain('href="/rss.xml"');
      expect(html.indexOf('<aside class="cdb"'), page).toBeGreaterThan(-1);
      expect(html.indexOf('<aside class="cdb"'), page).toBeLessThan(html.indexOf('<nav class="nav" id="nav"'));
    }
  });
});
