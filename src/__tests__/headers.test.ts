import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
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
  it('makes the home page and preview CSS and JS revalidate within minutes, not the 4 h Pages default', () => {
    const lines = headersContent.split('\n');
    const cacheFor = (path: string): string => {
      const start = lines.findIndex((l) => l.trim() === path);
      expect(start, `${path} has no block in _headers`).toBeGreaterThanOrEqual(0);
      for (const line of lines.slice(start + 1)) {
        if (line.trim() !== '' && !/^\s/.test(line)) break;
        if (/^\s+Cache-Control:/i.test(line)) return line;
      }
      return '';
    };
    for (const path of ['/revolution/assets/*.css', '/revolution/assets/*.js', '/revolution/vendor/*.js']) {
      const value = cacheFor(path);
      expect(value, `${path} needs a Cache-Control`).not.toBe('');
      expect(value).toContain('must-revalidate');
      expect(value).not.toContain('immutable');
      const maxAge = Number(/max-age=(\d+)/.exec(value)?.[1]);
      expect(maxAge, `${path} max-age`).toBeLessThanOrEqual(300);
    }
  });

  it('adds no catch-all cache rule under /revolution/ that would shorten images, fonts or video', () => {
    const paths = headersContent.split('\n').filter((l) => l.startsWith('/revolution/'));
    for (const path of paths) expect(path).toMatch(/\.(css|js)$/);
  });
});
