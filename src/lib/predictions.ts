// The topic pages of the yearly predictions, found from the first page of the year: the list of
// topics shows the headlines of the articles, in every language, with nothing typed twice.
import { insightLocale, insightSlug, type InsightPost } from './insights';

type Post = Pick<InsightPost, 'id' | 'data' | 'body'>;

/** The first page of a year, `2027-predictions`, and one page per topic, `2027-predictions-money`. */
const PAGE = /^(\d{4}-predictions)(?:-[a-z]+)?$/;
const slugOf = (post: Post) => insightSlug(post as InsightPost);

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
