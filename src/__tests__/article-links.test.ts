import { describe, expect, it } from 'vitest';
import { articleFaq, mentions, modelsIn, serviceOf } from '../lib/articleLinks';

const post = (data: Record<string, unknown>, body = '') => ({ data, body }) as unknown as Parameters<typeof articleFaq>[0];
const MODELS = ['Claude Opus 5', 'Claude Opus 5.6', 'GPT-6 Astra'].map((name) => ({ name, slug: name.toLowerCase().replace(/[ .]/g, '-') }));

describe('the models an article is about', () => {
  it('does not take a longer version for a shorter one', () => {
    expect(mentions('Claude Opus 5.6 and Claude Opus 5. Then Claude Opus 5, again.', 'Claude Opus 5')).toBe(2);
    expect(mentions('Claude Opus 50', 'Claude Opus 5')).toBe(0);
  });
  it('puts the compared models first, then the ones named twice, and skips a passing mention', () => {
    const p = post({ models: ['GPT-6 Astra'] }, 'Claude Opus 5.6 is fast. Claude Opus 5.6 is new. Claude Opus 5 was before.');
    expect(modelsIn(p, MODELS).map((m) => m.name)).toEqual(['GPT-6 Astra', 'Claude Opus 5.6']);
  });
  it('reads the compared models of a translation from its English article', () => {
    expect(modelsIn(post({}), MODELS, post({ models: ['Claude Opus 5'] })).map((m) => m.slug)).toEqual(['claude-opus-5']);
  });
});

describe('the questions of an article', () => {
  const faq = [{ q: 'How long does it take?', a: 'Two weeks.' }, { q: 'What does it cost?', a: 'It depends.' }];
  it('keeps in the data only what the text asks', () => {
    expect(articleFaq(post({ faq }, '### How long does it **take**?\n\nTwo weeks.'))).toEqual({ schema: [faq[0]], show: [] });
  });
  it('leaves the data out when the text asks other questions', () => {
    expect(articleFaq(post({ faq }, '## Is it safe?\n\nYes.\n\n## Who runs it?\n\nMe.'))).toEqual({ schema: [], show: [] });
  });
  it('shows them on the page when the text asks nothing', () => {
    expect(articleFaq(post({ faq }, 'Text.'))).toEqual({ schema: faq, show: faq });
  });
});

it('sends a category to its service page, and one without a page nowhere', () => {
  expect(serviceOf(post({ category: 'AI Marketing' }))?.href).toBe('/marketing/');
  expect(serviceOf(post({ category: 'Products' }))).toBeUndefined();
});
