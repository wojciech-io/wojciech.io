import { describe, expect, it } from 'vitest';
import { articleSources, sourceCitations } from '../lib/articleSources';

const post = (...urls: string[]) => ({ data: { sources: urls.map((url) => ({ url, checkedAt: new Date() })) } }) as unknown as Parameters<typeof articleSources>[0];

describe('the sources a reader sees under an article', () => {
  it('names the publisher and links the page meant for people', () => {
    expect(articleSources(post('https://ai.google.dev/gemini-api/docs/pricing.md.txt', 'https://platform.claude.com/docs/en/about-claude/pricing.md'))).toEqual([
      { who: 'Google', what: 'ai.google.dev/gemini-api/docs/pricing', url: 'https://ai.google.dev/gemini-api/docs/pricing' },
      { who: 'Anthropic', what: 'platform.claude.com/docs/en/about-claude/pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' },
    ]);
  });
  it('lists a page once, however many claims rest on it', () => {
    expect(articleSources(post('https://openai.com/index/gpt-6-astra/', 'https://openai.com/index/gpt-6-astra/'))).toHaveLength(1);
    expect(articleSources(post('https://code.claude.com/docs/en/routines', 'https://code.claude.com/docs/en/routines.md'))).toHaveLength(1);
  });
  it('says which day an archived copy is from', () => {
    const [s] = articleSources(post('https://web.archive.org/web/20260917180539id_/https://artificialanalysis.ai/models/claude-sonnet-5'));
    expect(s).toMatchObject({ who: 'Artificial Analysis', what: 'artificialanalysis.ai/models/claude-sonnet-5', url: 'https://web.archive.org/web/20260917180539/https://artificialanalysis.ai/models/claude-sonnet-5' });
    expect(s.copied?.toISOString().slice(0, 10)).toBe('2026-09-17');
  });
  it('does not take a lookalike for a known publisher', () => {
    expect(articleSources(post('https://notopenai.com/a'))[0].who).toBe('notopenai.com');
  });
  it('gives the data the same pages, and nothing for an article without sources', () => {
    expect(sourceCitations(post('https://x.ai/news/grok-4-7'))).toEqual([{ '@type': 'CreativeWork', name: 'xAI: x.ai/news/grok-4-7', url: 'https://x.ai/news/grok-4-7' }]);
    expect(articleSources({ data: {} } as Parameters<typeof articleSources>[0])).toEqual([]);
  });
});
