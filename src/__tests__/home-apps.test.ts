import { describe, expect, it } from 'vitest';
import { AI_SYSTEMS_PAGE, type AiSystemsLang } from '../data/aiSystemsPage';
import { elementAt, homeApps } from '../lib/homeApps';

const LANGS = Object.keys(AI_SYSTEMS_PAGE) as AiSystemsLang[];

describe('the apps section of the Home on another page', () => {
  it('takes an element up to its own closing tag', () => {
    expect(elementAt('<p>a</p><div class="x"><div>b</div>c</div><div>d</div>', '<div class="x')).toBe('<div class="x"><div>b</div>c</div>');
    expect(() => elementAt('<p>a</p>', '<div class="x')).toThrow(/not in the page/);
  });

  it.each(LANGS)('has every app and its links in %s', (lang) => {
    const html = homeApps(lang);
    expect(html.match(/role="tab"/g)).toHaveLength(4);
    expect(html).not.toContain('app.html');
    for (const app of ['relora', 'spendra', 'dacapo', 'woody']) expect(html).toContain(`href="${lang === 'en' ? '' : `/${lang}`}/app/?app=${app}"`);
  });

  it('speaks the language of the page', () => {
    expect(homeApps('en')).toContain('Approve and send');
    for (const lang of LANGS.slice(1)) expect(homeApps(lang), lang).not.toContain('Approve and send');
  });
});
