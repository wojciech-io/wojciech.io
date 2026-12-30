import { describe, expect, it } from 'vitest';
import { topicPages } from '../lib/predictions';

type Post = Parameters<typeof topicPages>[0];
const post = (id: string, body: string, locale = 'en') => ({ id, body, data: { locale, draft: false } }) as unknown as Post;

const money = post('2030-predictions-money', 'Text.');
const home = post('2030-predictions-home', 'Text.');
const first = post('2030-predictions', '<BetPages items={[{ name: "Home", href: "/insights/2030-predictions-home/" }, { name: "Money", href: "/insights/2030-predictions-money/" }]} />');

describe('the predictions', () => {
  it('lists the topics in the order of the first page, in one language', () => {
    const all = [money, home, first, post('pl/2030-predictions-money', '', 'pl')];
    expect(topicPages(first, all).map((p) => p.id)).toEqual(['2030-predictions-home', '2030-predictions-money']);
  });
  it('gives nothing for any other article', () => {
    expect(topicPages(post('some-article', ''), [money, first])).toEqual([]);
  });
});
