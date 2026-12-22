// What the template adds to every article, read from the article itself: the model pages of the models it writes about,
// the service page its category belongs to, and which of its questions a reader can see.
import type { InsightPost } from './insights';

type Post = Pick<InsightPost, 'data' | 'body'>;

/** Text with markup, quotes and spacing out of the way, so a question matches however it was typed. */
const bare = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/** How many times a text names a model. "Claude Opus 5" is not named by "Claude Opus 5.5". */
export function mentions(text: string, name: string): number {
  let count = 0;
  for (let at = text.indexOf(name); at >= 0; at = text.indexOf(name, at + name.length)) {
    if (!/^(?:\.?\d|\w)/.test(text.slice(at + name.length))) count += 1;
  }
  return count;
}

const MOST = 6;
/**
 * The models with a page that an article is about: the ones it compares, then the ones it names twice or more.
 * `original` is the English article of a translation, which is where the compared models are listed.
 */
export function modelsIn<M extends { name: string; slug: string }>(post: Post, models: readonly M[], original?: Post): M[] {
  const compared = post.data.models ?? original?.data.models ?? [];
  const named = models
    .map((m) => ({ m, n: mentions(post.body ?? '', m.name) }))
    .filter((x) => x.n >= 2 && !compared.includes(x.m.name))
    .sort((a, b) => b.n - a.n)
    .map((x) => x.m);
  return [...compared.flatMap((name) => models.filter((m) => m.name === name)), ...named].slice(0, MOST);
}

/** The page about the work an article comes from, by its category. The words are the ones the menu uses. */
const SERVICE: Record<string, { t: string; href: string }> = {
  'AI Systems': { t: 'AI systems', href: '/ai-systems/' },
  'AI Marketing': { t: 'Marketing', href: '/marketing/' },
  'GTM Architecture': { t: 'GTM', href: '/gtm/' },
  'Operator Playbooks': { t: 'Growth', href: '/growth/' },
};
export const serviceOf = (post: Post) => SERVICE[post.data.category ?? ''];

type Question = { q: string; a: string };
/**
 * Search engines ask that FAQ data repeats what is on the page. Three cases:
 * the text has the questions, so the data keeps those; the text has other questions of its own, so the data that
 * matches none of them is left out; the text has none, so the page shows the questions from the frontmatter.
 */
export function articleFaq(post: Post): { schema: Question[]; show: Question[] } {
  const faq = post.data.faq ?? [];
  const body = post.body ?? '';
  const text = bare(body);
  const seen = faq.filter(({ q }) => text.includes(bare(q)));
  if (seen.length) return { schema: seen, show: [] };
  const own = body.split('\n').filter((line) => /^#{2,4} .*[?？]\s*$/.test(line)).length;
  return own >= 2 ? { schema: [], show: [] } : { schema: faq, show: faq };
}
