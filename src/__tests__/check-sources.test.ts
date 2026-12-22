import { describe, it, expect } from 'vitest';
import { judge, oncePerUrl, paceArchive, report } from '../../scripts/check-sources.mjs';

/**
 * The weekly report opened fourteen issues in a row, the last with 213 rows.
 * Part of that was the checker, not the sources: these are the shapes it got
 * wrong, taken from the pages that produced them.
 */

const page = (text: string, status = 200) => ({ status, text });

describe('check-sources: judging one quote', () => {
  it('finds a sentence whose last words are a link', () => {
    const html =
      '<p>Anthropic has launched a newer model, <a href="/x">Claude Opus 5.5 (max with fallback)</a>. We suggest considering it instead.</p>';
    const quote =
      'Anthropic has launched a newer model, Claude Opus 5.5 (max with fallback). We suggest considering it instead.';
    expect(judge(page(html), quote).verdict).toBe('ok');
  });

  it('finds bracketed text that is a link', () => {
    expect(judge(page('<p>Read it (<a href="/x">the guide</a>), then start.</p>'), 'Read it (the guide), then start.').verdict).toBe('ok');
  });

  it('reports a tooltip held in script data as script-only, not as drift', () => {
    const html =
      '<p>$2</p><script>push("{\\"hint\\":\\"The previously scheduled increase will not occur.\\"}")</script>';
    expect(judge(page(html), 'The previously scheduled increase will not occur.').verdict).toBe('script-only');
  });

  it('still reports drift when the words or the number are gone', () => {
    const html = '<p>On average, it costs $12.22 per task to evaluate it.</p>';
    expect(judge(page(html), 'it costs $5.98 per task to evaluate it').verdict).toBe('drifted');
  });

  it('does not let punctuation rules join two numbers', () => {
    expect(judge(page('<td>$4</td><td>.20</td>'), '$4 / $20').verdict).toBe('drifted');
  });

  it('reports an HTTP error as unreachable, whatever the body says', () => {
    expect(judge(page('the quote', 404), 'the quote')).toEqual({ verdict: 'unreachable', detail: 'HTTP 404' });
  });
});

describe('check-sources: fetching and reporting', () => {
  it('waits and retries when the Wayback Machine throttles, and only there', async () => {
    const answers = [429, 429, 200, 200];
    const slept: number[] = [];
    const read = paceArchive(async () => page('x', answers.shift()), {
      gap: 1,
      waits: [10, 20],
      sleep: async (ms: number) => void slept.push(ms),
    });
    expect((await read('https://web.archive.org/web/1id_/https://a.com')).status).toBe(200);
    expect((await read('https://web.archive.org/web/1id_/https://b.com')).status).toBe(200);
    expect(slept).toEqual([10, 20, 1]);

    const stuck: number[] = [];
    const never = paceArchive(async () => page('x', 429), { gap: 1, waits: [10, 20], sleep: async (ms: number) => void stuck.push(ms) });
    for (const host of ['a', 'b', 'c']) await never(`https://web.archive.org/web/1id_/https://${host}.com`);
    expect(stuck).toEqual([10, 20, 1, 1]);

    const blocked = paceArchive(async () => page('x', 429), { sleep: async (ms: number) => void slept.push(ms) });
    expect((await blocked('https://news.example.com/a')).status).toBe(429);
    expect(slept).toHaveLength(3);
  });

  it('fetches a page once however many quotes rest on it, and survives a failure', async () => {
    const calls: string[] = [];
    const read = oncePerUrl(async (url: string) => {
      calls.push(url);
      if (url === 'bad') throw new Error('no route');
      return page('x');
    });
    await Promise.all([read('a'), read('a'), read('b')]);
    expect(await read('bad')).toEqual({ error: 'no route' });
    expect(calls).toEqual(['a', 'b', 'bad']);
  });

  it('marks drift with the words the weekly workflow looks for, and nothing else with them', () => {
    const row = { file: 'src/content/insights/a.mdx', url: 'https://example.com', detail: '' };
    expect(report([{ ...row, verdict: 'drifted' }])).toContain('**drifted**');
    expect(report([{ ...row, verdict: 'script-only' }])).not.toContain('**drifted**');
    expect(report([{ ...row, verdict: 'ok' }])).toContain('Every pinned quote is still present');
  });
});
