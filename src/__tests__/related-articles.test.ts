import { describe, it, expect } from 'vitest';
import { relatedArticles } from '../lib/relatedArticles';

const post = (id: string, ...tags: string[]) => ({ id, data: { tags } });

describe('relatedArticles', () => {
  it('prefers the article that shares the rarer tag', () => {
    const posts = [post('a', 'ai', 'crm'), post('b', 'ai'), post('c', 'ai'), post('d', 'ai'), post('e', 'crm')];
    expect(relatedArticles(posts, 1).get('a')!.map((p) => p.id)).toEqual(['e']);
  });

  it('never names the article itself or the same one twice', () => {
    const posts = Array.from({ length: 9 }, (_, i) => post(`p${i}`, i % 2 ? 'x' : 'y'));
    for (const [id, list] of relatedArticles(posts)) {
      expect(list).toHaveLength(3);
      expect(new Set([id, ...list.map((p) => p.id)]).size).toBe(4);
    }
  });

  it('spreads the links over the archive instead of naming the newest three on every page', () => {
    const posts = Array.from({ length: 30 }, (_, i) => post(`p${i}`, 'ai'));
    const count = new Map<string, number>();
    for (const list of relatedArticles(posts).values()) for (const p of list) count.set(p.id, (count.get(p.id) ?? 0) + 1);
    expect(count.size).toBe(30);
    expect(Math.max(...count.values())).toBeLessThanOrEqual(5);
  });

  it('links every article at least twice, also the last one whose tags all are common', () => {
    const posts = [...Array.from({ length: 20 }, (_, i) => post(`p${i}`, 'ai', `pair${i % 5}`)), post('last', 'ai')];
    const linked = [...relatedArticles(posts).values()].flat().map((p) => p.id);
    expect(posts.filter((p) => linked.filter((id) => id === p.id).length < 2)).toEqual([]);
  });

  it('fills up with articles that share nothing, and copes with a short list', () => {
    expect(relatedArticles([post('a', 'x'), post('b', 'y')]).get('a')!.map((p) => p.id)).toEqual(['b']);
    expect(relatedArticles([post('a', 'x')]).get('a')).toEqual([]);
  });
});
