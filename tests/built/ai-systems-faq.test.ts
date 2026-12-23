import { describe, expect, it } from 'vitest';
import { AI_SYSTEMS_FAQ } from '../../src/data/aiSystemsFaq';
import { html, jsonLd } from './helpers';

type Faq = { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
const seen = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

describe.each(Object.keys(AI_SYSTEMS_FAQ) as (keyof typeof AI_SYSTEMS_FAQ)[])('the questions on AI Systems in %s', (lang) => {
  it('are on the page and in one FAQPage, word for word', () => {
    const doc = html(`${lang === 'en' ? '' : `/${lang}`}/ai-systems/`);
    const sets = jsonLd(doc).filter((n) => (n as { '@type'?: string })['@type'] === 'FAQPage') as Faq[];
    expect(sets).toHaveLength(1);
    const asked = sets[0].mainEntity.map((q) => ({ question: q.name, answer: q.acceptedAnswer.text }));
    const shown = [...doc.matchAll(/<summary[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>[\s\S]*?<div class="faq-body"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => ({ question: seen(m[1]), answer: seen(m[2]) }));
    expect(asked).toEqual(AI_SYSTEMS_FAQ[lang].items);
    expect(shown).toEqual(asked);
  });
});
