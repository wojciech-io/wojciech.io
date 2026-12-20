import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { isLocalHost, sentryContext } from '../../sentry.env.js';

// 2026-12-20: 20 of the 25 events in the Sentry project came from localhost or 127.0.0.1 and were filed under
// environment=production. The end-to-end suite serves the production build on 127.0.0.1, and a build's mode
// is "production" wherever it is served, so the address of the page is what decides.

describe('which page views report to Sentry', () => {
  it.each(['wojciech.io', 'www.wojciech.io', 'WOJCIECH.IO'])('%s reports as production', (hostname) => {
    expect(sentryContext({ hostname, webdriver: false })).toEqual({ report: true, environment: 'production' });
  });

  it.each(['wojciech-io.pages.dev', 'a1b2c3d4.wojciech-io.pages.dev', 'fix-menu.wojciech-io.pages.dev'])('%s reports as preview', (hostname) => {
    expect(sentryContext({ hostname, webdriver: false })).toEqual({ report: true, environment: 'preview' });
  });

  it.each([
    'localhost',
    '127.0.0.1',
    '127.0.1.1',
    '[::1]',
    '::1',
    '0.0.0.0',
    'app.localhost',
    'macbook.local',
    '192.168.1.20',
    '10.0.0.5',
    '172.16.4.4',
    '172.31.255.1',
    '169.254.1.1',
    '',
  ])('%s never reports', (hostname) => {
    expect(sentryContext({ hostname, webdriver: false })).toEqual({ report: false, environment: 'development' });
    expect(isLocalHost(hostname)).toBe(true);
  });

  it('does not take a public address for a private one', () => {
    for (const hostname of ['172.32.0.1', '172.15.0.1', '11.0.0.1', '192.169.1.1', '8.8.8.8']) {
      expect(isLocalHost(hostname), hostname).toBe(false);
    }
  });

  it('does not report a browser that says it is driven by automation, even on the live site', () => {
    expect(sentryContext({ hostname: 'wojciech.io', webdriver: true })).toEqual({ report: false, environment: 'automation' });
    expect(sentryContext({ hostname: 'wojciech-io.pages.dev', webdriver: true })).toEqual({ report: false, environment: 'automation' });
  });

  it('does not report from a mirror, a cache or a lookalike host', () => {
    for (const hostname of ['wojciech.io.evil.example', 'notwojciech.io', 'wojciech.io.pages.dev.example', 'translate.goog', 'webcache.example']) {
      expect(sentryContext({ hostname, webdriver: false }), hostname).toEqual({ report: false, environment: 'other' });
    }
  });

  it('keeps working when the browser gives no webdriver flag', () => {
    expect(sentryContext({ hostname: 'wojciech.io' }).report).toBe(true);
    expect(sentryContext({ hostname: 'wojciech.io', webdriver: undefined }).report).toBe(true);
    expect(sentryContext().report).toBe(false);
  });
});

describe('how the pieces are wired', () => {
  const read = (file: string) => readFileSync(file, 'utf8');

  it('decides from the address of the page, never from the build mode', () => {
    const config = read('sentry.client.config.js');
    const lazy = read('sentry.lazy.js');
    expect(config).toMatch(/sentryContext\(\{\s*hostname:\s*location\.hostname/);
    expect(config).toMatch(/context\.report/);
    expect(config).toMatch(/lazy\.start\(context\.environment\)/);
    expect(lazy).not.toMatch(/import\.meta\.env\.MODE/);
    expect(lazy).toMatch(/environment,/);
  });

  it('sends the commit of the build as the release, and uploads maps only when there is a token', () => {
    const lazy = read('sentry.lazy.js');
    const astro = read('astro.config.mjs');
    expect(lazy).toMatch(/release:\s*import\.meta\.env\.PUBLIC_SENTRY_RELEASE/);
    expect(astro).toMatch(/process\.env\.SENTRY_RELEASE \|\| process\.env\.GITHUB_SHA/);
    expect(astro).toMatch(/PUBLIC_SENTRY_RELEASE/);
    expect(astro).toMatch(/sourcemaps:\s*\{\s*disable:\s*true\s*\}/);
  });

  it('does not filter errors globally', () => {
    // A blanket ignoreErrors or denyUrls would hide real defects along with the noise; the noise is removed at the
    // source (what reports, from where), so the issue list stays an honest list.
    expect(read('sentry.lazy.js')).not.toMatch(/ignoreErrors|denyUrls|beforeSend/);
  });
});
