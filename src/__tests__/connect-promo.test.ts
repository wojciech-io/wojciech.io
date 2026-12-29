import { describe, expect, it } from 'vitest';
import { CONNECT_PROMO, PROMO_SINCE } from '../data/connect-promo';
import { RESOURCES, RESOURCES_AR, localizedResources, resourcesChanged } from '../data/resources';
import { NON_EN_LOCALES } from '../data/locale-codes';

describe('the way to /models/connect/', () => {
  it.each(Object.entries(CONNECT_PROMO))('%s: names ChatGPT once in the big title and keeps the copy rules', (_, { section, card }) => {
    expect(section.title.split('ChatGPT')).toHaveLength(2);
    expect(card.title.length).toBeLessThanOrEqual(60);
    expect(JSON.stringify([section, card])).not.toMatch(/[\u2014\u2013\u2192\u2190!]/);
  });
  it('is the first card of the library in every language, and dates the list', () => {
    const lists = [['', RESOURCES], ['/ar', RESOURCES_AR], ...NON_EN_LOCALES.map((l) => [`/${l}`, localizedResources(l)] as const)] as const;
    for (const [base, list] of lists) {
      expect(list[0].href).toBe(`${base}/models/connect/`);
      expect(resourcesChanged(base.slice(1)) >= PROMO_SINCE, base).toBe(true);
    }
  });
});
