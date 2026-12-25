import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TOPICS, TOPIC_BY_SLUG, topicName, topicsOf } from '../lib/topics';
import type { InsightPost } from '../lib/insights';

/**
 * The tabs on /insights/ sort articles by topic. An article without a topic would only show under "All", and nobody
 * would notice, so every English article has to land in at least one tab.
 */
const ROOT = resolve('./src/content/insights');
const posts = readdirSync(ROOT)
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => {
    const front = readFileSync(resolve(ROOT, file), 'utf8').split('\n---')[0];
    return { id: file.replace(/\.mdx$/, ''), data: { seoTitle: front.match(/^seoTitle: "?(.*?)"?$/m)?.[1], category: front.match(/^category: "?(.*?)"?$/m)?.[1] } } as unknown as InsightPost;
  });

describe('topics of the insights index', () => {
  it('names only articles that exist', () => {
    expect(Object.keys(TOPIC_BY_SLUG).filter((slug) => !existsSync(resolve(ROOT, `${slug}.mdx`)))).toEqual([]);
  });

  it('puts every article in at least one tab', () => {
    expect(posts.filter((post) => topicsOf(post).length === 0).map((post) => post.id)).toEqual([]);
  });

  it('has articles behind every tab, and no tab with more than two thirds of them', () => {
    for (const topic of TOPICS) {
      const n = posts.filter((post) => topicsOf(post).includes(topic)).length;
      expect(n, topic).toBeGreaterThan(4);
      expect(n, topic).toBeLessThan((posts.length * 2) / 3);
    }
  });

  it('is named in every language', () => {
    for (const topic of TOPICS) {
      for (const locale of ['en', 'pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'] as const) expect(topicName(topic, locale)).toBeTruthy();
    }
  });
});
