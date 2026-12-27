import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const headersContent = readFileSync(resolve('./public/_headers'), 'utf8');

describe('public/_headers', () => {
  it('opts out of FLoC / Topics API via Permissions-Policy', () => {
    const ppLine = headersContent
      .split('\n')
      .find((l) => l.trim().startsWith('Permissions-Policy:'));
    expect(ppLine, 'Permissions-Policy header missing').toBeTruthy();
    expect(ppLine).toContain('interest-cohort=()');
    expect(ppLine).toContain('browsing-topics=()');
  });

  it('disallows camera, microphone, geolocation in Permissions-Policy', () => {
    const ppLine = headersContent
      .split('\n')
      .find((l) => l.trim().startsWith('Permissions-Policy:'))!;
    expect(ppLine).toContain('camera=()');
    expect(ppLine).toContain('microphone=()');
    expect(ppLine).toContain('geolocation=()');
  });

  it('sets Cache-Control for /search/* (search index must revalidate, not be immutable)', () => {
    expect(headersContent).toContain('/search/*');
    const searchSection = headersContent.split('/search/*')[1]?.split(/\n\n/)[0] ?? '';
    expect(searchSection, 'search index Cache-Control missing').toContain('Cache-Control:');
    expect(searchSection, 'search index must not be immutable').not.toContain('immutable');
    expect(searchSection, 'search index must revalidate').toMatch(/max-age=0|s-maxage/);
  });

  it('sets HSTS with includeSubDomains and preload', () => {
    expect(headersContent).toContain('Strict-Transport-Security:');
    const hstsLine = headersContent
      .split('\n')
      .find((l) => l.trim().startsWith('Strict-Transport-Security:'))!;
    expect(hstsLine).toContain('includeSubDomains');
    expect(hstsLine).toContain('preload');
    expect(hstsLine).toMatch(/max-age=\d{7,}/);
  });

  it('immutable cache policy only applies to /_astro/*, /og/*, /fonts/* and the hashed chunks', () => {
    const lines = headersContent.split('\n');
    let currentPath = '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (!trimmed.startsWith(' ') && !trimmed.startsWith('\t')) {
        currentPath = trimmed;
      } else if (trimmed.includes('immutable')) {
        expect(
          currentPath,
          `immutable used under unexpected path: ${currentPath}`,
        ).toMatch(/\/_astro\/\*|\/og\/\*|\/fonts\/\*|\/chunks\/\*/);
      }
    }
  });
  describe('CSS and JS under /revolution/', () => {
    // Cloudflare Pages _headers: `*` is a splat that matches anything, slashes included; the rest of a
    // path is literal. (developers.cloudflare.com/pages/configuration/headers) Plain string logic: split on
    // the splats, then the first piece must start the path, the last must end it, the others must appear in
    // order in between. The rules of this file use no `:placeholder`, which a test below keeps true.
    const matches = (pattern: string, urlPath: string): boolean => {
      const parts = pattern.split('*');
      if (parts.length === 1) return urlPath === pattern;
      const first = parts[0];
      const last = parts[parts.length - 1];
      if (!urlPath.startsWith(first) || !urlPath.endsWith(last)) return false;
      const end = urlPath.length - last.length;
      let pos = first.length;
      if (pos > end) return false;
      for (const middle of parts.slice(1, -1)) {
        const at = urlPath.indexOf(middle, pos);
        if (at < 0 || at + middle.length > end) return false;
        pos = at + middle.length;
      }
      return true;
    };

    const rules = (() => {
      const out: Array<{ path: string; headers: Record<string, string>; off: string[] }> = [];
      for (const line of headersContent.split('\n')) {
        if (!line.trim() || line.trim().startsWith('#')) continue;
        if (!/^\s/.test(line)) out.push({ path: line.trim(), headers: {}, off: [] });
        else if (line.trim().startsWith('!')) out[out.length - 1].off.push(line.trim().slice(1).trim().toLowerCase());
        else {
          const i = line.indexOf(':');
          out[out.length - 1].headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
        }
      }
      return out;
    })();
    // Rules add up in file order; `! Name` in one takes off what the rules above it set.
    const cacheControlFor = (urlPath: string) =>
      rules.filter((r) => matches(r.path, urlPath)).reduce<string[]>((found, r) => {
        const kept = r.off.includes('cache-control') ? [] : found;
        return r.headers['cache-control'] ? [...kept, r.headers['cache-control']] : kept;
      }, []);
    const HASHED_CHUNK = /^\/revolution\/assets\/(?:home|demos)\/chunks\/[\w.-]+-[\w-]{8}\.js$/;

    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)],
      );
    const publicRoot = resolve('./public');
    const files = walk(resolve('./public/revolution')).map((f) => f.slice(publicRoot.length));

    it('every stylesheet and script of the preview gets exactly one rule: no-cache, or for good when its name has a hash', () => {
      const code = files.filter((f) => /\.(css|js)$/.test(f));
      expect(code.length, 'no preview CSS or JS found').toBeGreaterThan(30);
      for (const file of code) {
        const found = cacheControlFor(file);
        expect(found, `${file} must match one Cache-Control rule`).toEqual([HASHED_CHUNK.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache']);
      }
    });

    it('the matcher follows the splat rules: greedy, slashes included, literal otherwise', () => {
      expect(matches('/revolution/assets/*.css', '/revolution/assets/g22/g22.css')).toBe(true);
      expect(matches('/revolution/assets/*.css', '/revolution/assets/g22/g22.css.map')).toBe(false);
      expect(matches('/revolution/assets/*.css', '/revolution/vendor/x.css')).toBe(false);
      expect(matches('/insights/*', '/insights/')).toBe(true);
      expect(matches('/*.html', '/revolution/apps/adsai.html')).toBe(true);
      expect(matches('/a/*/b/*', '/a/x/y/b/z')).toBe(true);
      expect(matches('/a/*/b/*', '/a/b/z')).toBe(false);
      expect(matches('/feed.json', '/feed.json')).toBe(true);
      expect(matches('/feed.json', '/feed.jsonx')).toBe(false);
    });

    it('uses no :placeholder in any path, which the matcher does not implement', () => {
      for (const rule of rules) expect(rule.path, rule.path).not.toMatch(/:\w/);
    });

    it('keeps the string tables, the scripts, the feeds and the bare demos out of search results, and no page', () => {
      const robots = (urlPath: string) => rules.filter((r) => matches(r.path, urlPath)).flatMap((r) => r.headers['x-robots-tag'] ?? []);
      expect(robots('/revolution/assets/i18n/table.pl.0123456789.json')).toEqual(['noindex']);
      for (const file of ['/revolution/assets/home/home.js', '/revolution/assets/home/chunks/react-FrbPb9NH.js', '/rss.xml', '/dk/rss.xml']) expect(robots(file), file).toEqual(['noindex']);
      expect(robots('/revolution/demos/relora/')).toEqual(['noindex, indexifembedded']);
      for (const page of ['/', '/pl/', '/solutions/crm-is-a-mess/', '/pl/insights/x/', '/apps/weft/']) expect(robots(page), page).toEqual([]);
    });

    it('keeps hashed chunks for good and nothing else of the bundles', () => {
      expect(cacheControlFor('/revolution/assets/home/chunks/react-FrbPb9NH.js')).toEqual(['public, max-age=31536000, immutable']);
      expect(cacheControlFor('/revolution/assets/demos/chunks/stage-BXBDUO0j.js')).toEqual(['public, max-age=31536000, immutable']);
      expect(cacheControlFor('/revolution/assets/home/home.js')).toEqual(['no-cache']);
      expect(files.filter((f) => f.includes('/chunks/') && !HASHED_CHUNK.test(f)), 'a chunk without a hash').toEqual([]);
    });

    it('matches the real nested sample paths', () => {
      expect(cacheControlFor('/revolution/assets/g22/g22.css')).toEqual(['no-cache']);
      expect(cacheControlFor('/revolution/assets/career/career.js')).toEqual(['no-cache']);
      expect(cacheControlFor('/revolution/vendor/lenis.min.js')).toEqual(['no-cache']);
    });

    it('leaves images, fonts and video under /revolution/ to the defaults, and keeps pages revalidating', () => {
      const other = files.filter((f) => !/\.(css|js|html)$/.test(f));
      expect(other.length).toBeGreaterThan(100);
      for (const file of other) expect(cacheControlFor(file), `${file} must not get a cache rule`).toEqual([]);
      for (const page of files.filter((f) => f.endsWith('.html'))) {
        expect(cacheControlFor(page), `${page} must keep the page rule`).toEqual(['public, max-age=0, must-revalidate']);
      }
    });

    it('does not rely on a max-age: the zone raises anything below four hours', () => {
      for (const path of ['/revolution/assets/*.css', '/revolution/assets/*.js', '/revolution/vendor/*.js']) {
        const rule = rules.find((r) => r.path === path);
        expect(rule, `${path} has no block`).toBeTruthy();
        expect(rule!.headers['cache-control']).toBe('no-cache');
      }
    });
  });
});
