import { describe, expect, it } from 'vitest';
import { betsOf, topicPages } from '../lib/predictions';

type Post = Parameters<typeof betsOf>[0];
const post = (id: string, body: string, locale = 'en') => ({ id, body, data: { locale, draft: false } }) as unknown as Post;

const money = post('2030-predictions-money', 'Intro.\n\n## Fraud grows\n\n<Bet sign="lock" odds={65} today="$20bn" win="Over $25bn">Text</Bet>\n\n## No bet here\n\nText.\n');
const home = post('2030-predictions-home', '## Phones cost more\n\n<Bet sign="phone" odds={80} today="$586" win="Over $650">Text</Bet>\n');
const first = post('2030-predictions', '<BetPages items={[{ name: "Home", href: "/insights/2030-predictions-home/" }, { name: "Money", href: "/insights/2030-predictions-money/" }]} />');

describe('the predictions', () => {
  it('reads the bets of a page from its text', () => {
    expect(betsOf(money)).toEqual([{ title: 'Fraud grows', today: '$20bn', win: 'Over $25bn' }]);
  });
  it('lists the topics in the order of the first page, in one language', () => {
    const all = [money, home, first, post('pl/2030-predictions-money', '', 'pl')];
    expect(topicPages(first, all).map((p) => p.id)).toEqual(['2030-predictions-home', '2030-predictions-money']);
  });
  it('gives nothing for any other article', () => {
    expect(topicPages(post('some-article', ''), [money, first])).toEqual([]);
  });
});
