import { describe, it, expect } from 'vitest';
import { BOTS, summarise, tokenFromWranglerConfig } from '../../scripts/ai-crawler-report.mjs';

const group = (count: number, path: string, country = 'US') => ({
  count,
  dimensions: { clientRequestPath: path, clientCountryName: country },
});

describe('ai-crawler-report', () => {
  it('counts requests, page requests and distinct pages apart', () => {
    const s = summarise([
      group(5, '/models/compare/'),
      group(3, '/insights/a/'),
      group(7, '/robots.txt'),
      group(4, '/revolution/h/img/refs/wall/x.webp'),
      group(2, '/_astro/app.abc.js'),
    ]);
    expect(s).toEqual({ requests: 21, pageRequests: 8, pages: 2 });
  });

  it('leaves out a country, so the owner’s own test requests do not read as a crawler', () => {
    const s = summarise([group(10, '/', 'ES'), group(4, '/models/', 'US')], { excludeCountry: 'ES' });
    expect(s).toEqual({ requests: 4, pageRequests: 4, pages: 1 });
  });

  it('is zero for a bot that did not come', () => {
    expect(summarise([])).toEqual({ requests: 0, pageRequests: 0, pages: 0 });
  });

  it('reads the oauth token out of a wrangler config and nothing else', () => {
    const toml = 'oauth_token = "abc.def"\nrefresh_token = "zzz"\nexpiration_time = "2026-01-01T00:00:00Z"\n';
    expect(tokenFromWranglerConfig(toml)).toBe('abc.def');
    expect(tokenFromWranglerConfig('refresh_token = "zzz"')).toBeUndefined();
  });

  it('watches the three Anthropic crawlers and the ones to compare them with', () => {
    expect(Object.keys(BOTS)).toEqual(
      expect.arrayContaining(['ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot']),
    );
  });
});
