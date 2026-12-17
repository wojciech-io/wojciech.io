import { describe, expect, it } from 'vitest';
import { mp } from '../../apps/revolution-home/src/track';

/**
 * The React pages tag their links like the Astro pages, so one label means one event: "newsletter" becomes
 * newsletter_cta_clicked, every other label cta_clicked (consent-analytics.ts, ConsentAnalytics.astro).
 */
describe('mp(): the click tracking tags of a React link', () => {
  it.each([
    ['newsletter.html', 'newsletter'],
    ['/newsletter/', 'newsletter'],
    ['/pl/newsletter/#issues', 'newsletter'],
    ['work/mbank.html', 'Case'],
    ['/work/mbank/', 'Case'],
    ['https://cal.com/wojciech-luszczynski/30-minutes', 'Book a call'],
  ])('%s is tagged %s', (href, label) => {
    expect(mp(href, 'footer')).toEqual({ 'data-mp-cta': label, 'data-mp-location': 'footer' });
  });

  it.each(['/work/', 'about.html', '/insights/', 'https://substack.com/@wojciechluszczynski'])('%s gets no tag', (href) => {
    expect(mp(href, 'footer')).toEqual({});
  });

  it('never uses the old "AI Espresso" label, which fired cta_clicked instead of newsletter_cta_clicked', () => {
    expect(mp('newsletter.html', 'footer')['data-mp-cta']).not.toBe('AI Espresso');
  });
});
