import { describe, expect, it } from 'vitest';
import { tag as rawTag } from '../../scripts/utm.mjs';
import { utm } from '../../functions/_utils/utm';

const tag = (...a: Parameters<typeof rawTag>) => rawTag(...a) as { url?: string; error?: string };

describe('scripts/utm.mjs', () => {
  it('tags a link by the convention', () => {
    expect(tag('https://wojciech.io/insights/a/', 'linkedin', 'social', 'agent_approvals_2026_12_21', 'post').url).toBe(
      'https://wojciech.io/insights/a/?utm_source=linkedin&utm_medium=social&utm_campaign=agent_approvals_2026_12_21&utm_content=post',
    );
  });

  it('keeps the parameters already on the link and replaces old tags', () => {
    const { url } = tag('https://wojciech.io/models/?job=sales&utm_source=old', 'x', 'social', 'compare_2026_12', undefined);
    const u = new URL(url!);
    expect(u.searchParams.get('job')).toBe('sales');
    expect(u.searchParams.get('utm_source')).toBe('x');
    expect(u.searchParams.has('utm_content')).toBe(false);
  });

  it('says what breaks the rule', () => {
    expect(tag('https://wojciech.io/', 'LinkedIn', 'social', 'a_2026_12_21').error).toMatch(/lowercase/);
    expect(tag('https://wojciech.io/', 'mastodon', 'social', 'a_2026_12_21').error).toMatch(/not in the table/);
    expect(tag('https://wojciech.io/', 'linkedin', 'post', 'a_2026_12_21').error).toMatch(/utm_medium/);
    expect(tag('https://wojciech.io/', 'linkedin', 'social', 'agent-approvals').error).toMatch(/lowercase/);
    expect(tag('https://wojciech.io/', 'linkedin', 'social', 'agent_approvals').error).toMatch(/date/);
    expect(tag('https://example.com/', 'linkedin', 'social', 'a_2026_12_21').error).toMatch(/not wojciech\.io/);
    expect(tag('wojciech.io', 'linkedin', 'social', 'a_2026_12_21').error).toMatch(/full address/);
  });
});

describe('utm() for the mails the site sends', () => {
  it('appends the four parameters and keeps the hash', () => {
    expect(utm('https://wojciech.io/models/compare/', 'compare_result', 'open')).toBe(
      'https://wojciech.io/models/compare/?utm_source=site_mail&utm_medium=email&utm_campaign=compare_result&utm_content=open',
    );
    expect(utm('https://wojciech.io/a/?x=1#top', 'pack_delivery', 'logo')).toBe(
      'https://wojciech.io/a/?x=1&utm_source=site_mail&utm_medium=email&utm_campaign=pack_delivery&utm_content=logo#top',
    );
  });
});
