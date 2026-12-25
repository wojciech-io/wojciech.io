import { expect, type Page } from '@playwright/test';

/**
 * The rule without an accept: GA4 and PostHog may run, but cookieless. No analytics cookie, no identifier in the
 * browser, GA4 told "denied" and never "granted", PostHog never opted in.
 */
export async function expectCookieless(page: Page) {
  const state = await page.evaluate(() => {
    const w = window as unknown as { dataLayer?: ArrayLike<unknown>[]; __calls?: unknown[][] };
    return {
      cookies: document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_ga|_gid|ph_)/.test(n)),
      stored: [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => /^(ph_|__ph_|_ga)/.test(k)),
      queue: (w.dataLayer ?? []).map((a) => Array.from(a)),
      starts: (w.__calls ?? []).filter((c) => c[0] === 'start').map((c) => c[1]),
    };
  });
  expect(state.cookies, 'analytics cookies without consent').toEqual([]);
  expect(state.stored.filter((k) => !k.startsWith('__ph_opt_in_out_')), 'analytics storage without consent').toEqual([]);
  expect(state.starts, 'PostHog opted in without consent').not.toContain(true);
  const consent = state.queue.filter((a) => a[0] === 'consent');
  expect(consent.filter((a) => JSON.stringify(a[2]).includes('granted')), 'GA4 consent granted without an accept').toEqual([]);
  if (state.queue.length) {
    expect(state.queue[0], 'consent default must come before config').toEqual(['consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    }]);
  }
}
