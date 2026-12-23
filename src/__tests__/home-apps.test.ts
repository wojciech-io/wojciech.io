import { describe, expect, it } from 'vitest';
import { elementAt, homeApps } from '../lib/homeApps';

describe('the apps section of the Home on another page', () => {
  it('takes an element up to its own closing tag', () => {
    expect(elementAt('<p>a</p><div class="x"><div>b</div>c</div><div>d</div>', '<div class="x')).toBe('<div class="x"><div>b</div>c</div>');
    expect(() => elementAt('<p>a</p>', '<div class="x')).toThrow(/not in the page/);
  });

  it.each(['en', 'ar'] as const)('has every app and its links in %s', (lang) => {
    const html = homeApps(lang);
    expect(html.match(/role="tab"/g)).toHaveLength(4);
    expect(html).not.toContain('app.html');
    for (const app of ['relora', 'spendra', 'dacapo', 'woody']) expect(html).toContain(`href="${lang === 'ar' ? '/ar' : ''}/app/?app=${app}"`);
  });

  it('speaks Arabic on the Arabic page', () => {
    expect(homeApps('en')).toContain('Approve and send');
    expect(homeApps('ar')).not.toContain('Approve and send');
  });
});
