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

  it('immutable cache policy only applies to /_astro/*, /og/*, and /fonts/*', () => {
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
        ).toMatch(/\/_astro\/\*|\/og\/\*|\/fonts\/\*/);
      }
    }
  });
  describe('CSS and JS under /revolution/', () => {
    // Cloudflare Pages _headers: `*` is a splat that matches anything, slashes included; `:name` matches one
    // path segment. Everything else is literal. (developers.cloudflare.com/pages/configuration/headers)
    const toRegExp = (pattern: string) =>
      new RegExp(
        '^' +
          pattern
            .split(/(\*|:\w+)/)
            .map((part) => (part === '*' ? '.*' : /^:\w+$/.test(part) ? '[^/]+' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')))
            .join('') +
          '$',
      );

    const rules = (() => {
      const out: Array<{ path: string; headers: Record<string, string> }> = [];
      for (const line of headersContent.split('\n')) {
        if (!line.trim() || line.trim().startsWith('#')) continue;
        if (!/^\s/.test(line)) out.push({ path: line.trim(), headers: {} });
        else {
          const i = line.indexOf(':');
          out[out.length - 1].headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
        }
      }
      return out;
    })();
    const cacheControlFor = (urlPath: string) =>
      rules.filter((r) => toRegExp(r.path).test(urlPath) && r.headers['cache-control']).map((r) => r.headers['cache-control']);

    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)],
      );
    const publicRoot = resolve('./public');
    const files = walk(resolve('./public/revolution')).map((f) => f.slice(publicRoot.length));

    it('every stylesheet and script of the preview gets exactly one rule, and it is no-cache', () => {
      const code = files.filter((f) => /\.(css|js)$/.test(f));
      expect(code.length, 'no preview CSS or JS found').toBeGreaterThan(30);
      for (const file of code) {
        const found = cacheControlFor(file);
        expect(found, `${file} must match one Cache-Control rule`).toEqual(['no-cache']);
      }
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
