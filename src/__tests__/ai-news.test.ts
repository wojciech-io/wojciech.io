import { describe, it, expect } from 'vitest';
import { readLog, problems, linkProblem } from '../../scripts/ai-news-lib.mjs';

describe('AI news log', () => {
  it('has items, and every item is well formed with official links', () => {
    const entries = readLog();
    expect(entries.length).toBeGreaterThan(0);
    expect(problems(entries)).toEqual([]);
  });

  it('refuses links a newsletter would carry instead of the official page', () => {
    expect(linkProblem('https://claude.com/blog/claude-duet', 'anthropic')).toBeNull();
    expect(linkProblem('https://github.com/anthropics/claude-code', 'anthropic')).toBeNull();
    expect(linkProblem('https://openai.com/index/x/', 'openai')).toBeNull();
    expect(linkProblem('https://claude.com/blog/x?utm_source=newsletter', 'anthropic')).toMatch(/query string/);
    expect(linkProblem('https://click.mail.example.com/abc', 'anthropic')).toMatch(/not a page of anthropic/);
    expect(linkProblem('https://openai.com/index/x/', 'anthropic')).toMatch(/not a page of anthropic/);
    expect(linkProblem('http://claude.com/blog/x', 'anthropic')).toMatch(/not https/);
  });

  it('catches a wrong item', () => {
    const bad = problems([{ file: '2026-12.json', item: {
      id: 'Bad Id', date: '2026-11-30', maker: 'google', kind: 'rumour', product: 'X', title: 'A \u2014 B', what: 'Y',
      links: [], checked: '2026-11-01', via: [{ kind: 'newsletter', list: 'News', subject: 'Hi', received: 'today' }],
    } }]);
    expect(bad.join('\n')).toMatch(/id must be/);
    expect(bad.join('\n')).toMatch(/belongs in 2026-11.json/);
    expect(bad.join('\n')).toMatch(/maker must be/);
    expect(bad.join('\n')).toMatch(/kind must be/);
    expect(bad.join('\n')).toMatch(/title has a dash/);
    expect(bad.join('\n')).toMatch(/at least one official link/);
    expect(bad.join('\n')).toMatch(/before the change itself/);
    expect(bad.join('\n')).toMatch(/via.received/);
  });
});
