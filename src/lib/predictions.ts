// The bets of the yearly predictions, read from the articles themselves: the list of topics on
// the first page shows the same numbers as the text, in every language, with nothing typed twice.
import { insightLocale, insightSlug, type InsightPost } from './insights';

type Post = Pick<InsightPost, 'id' | 'data' | 'body'>;
export interface BetTerms { title: string; today: string; win: string }

const BET = /^## (.+)\n\n<Bet [^>]*?today="([^"]*)" win="([^"]*)"/gm;
/** The first page of a year, `2027-predictions`, and one page per topic, `2027-predictions-money`. */
const PAGE = /^(\d{4}-predictions)(?:-[a-z]+)?$/;
const slugOf = (post: Post) => insightSlug(post as InsightPost);

/** The bets of one article, in the order of the text. */
export function betsOf(post: Post): BetTerms[] {
  return [...(post.body ?? '').matchAll(BET)].map(([, title = '', today = '', win = '']) => ({ title, today, win }));
}

/** The topic pages next to an article, in its language and in the order the first page lists them. Empty for any other article. */
export function topicPages<P extends Post>(post: Post, all: readonly P[]): P[] {
  const set = slugOf(post).match(PAGE)?.[1];
  if (!set) return [];
  const locale = insightLocale(post as InsightPost);
  const mine = all.filter((p) => insightLocale(p as unknown as InsightPost) === locale && !p.data.draft);
  const first = mine.find((p) => slugOf(p) === set);
  const order = [...(first?.body ?? '').matchAll(/href: "[^"]*\/(\d{4}-predictions-[a-z]+)\/"/g)].map((m) => m[1]);
  return [...new Set(order)].flatMap((slug) => mine.find((p) => slugOf(p) === slug) ?? []);
}
