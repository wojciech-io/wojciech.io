/**
 * The three articles under "Read next", chosen for a whole language at once.
 *
 * Until 24.12.2026 each page took the newest three that shared any tag. Every page then named the same few
 * new articles, and an older one was reachable from the article index and its two neighbours only. Google
 * had crawled several of those and left them out of the index.
 *
 * Now a shared tag counts for more the rarer it is, and each time an article is picked it weighs less for
 * the next page, so the links reach the whole archive. The order of the input decides ties, which keeps the
 * choice the same from build to build. An article picked less than twice, usually one late in the order, then
 * takes the place of the most picked one on the page it shares the most with.
 */
export interface Taggable {
  id: string;
  data: { tags: readonly string[] };
}

export function relatedArticles<T extends Taggable>(sorted: readonly T[], size = 3): Map<string, T[]> {
  const uses = new Map<string, number>();
  for (const p of sorted) for (const t of new Set(p.data.tags)) uses.set(t, (uses.get(t) ?? 0) + 1);
  const weight = (tag: string) => Math.log(1 + sorted.length / (uses.get(tag) ?? 1));

  const shared = (a: T, b: T) => [...new Set(b.data.tags)].filter((t) => a.data.tags.includes(t)).reduce((sum, t) => sum + weight(t), 0);

  const picked = new Map<string, number>();
  const out = new Map<string, T[]>();
  for (const post of sorted) {
    const ranked = sorted
      .filter((p) => p.id !== post.id)
      .map((p, order) => {
        const times = picked.get(p.id) ?? 0;
        return { p, order, times, score: shared(post, p) / (1 + times) };
      })
      // Without a shared tag the score is 0: the least linked article comes first, then the newest.
      .sort((a, b) => b.score - a.score || a.times - b.times || a.order - b.order)
      .slice(0, size)
      .map(({ p }) => p);
    for (const p of ranked) picked.set(p.id, (picked.get(p.id) ?? 0) + 1);
    out.set(post.id, ranked);
  }

  const times = (p: T) => picked.get(p.id) ?? 0;
  for (const floor of [1, 2]) {
    for (const lone of sorted) {
      while (times(lone) < floor) {
        // The page that shares the most with it and holds an article that can spare a link.
        const host = sorted
          .filter((p) => p.id !== lone.id && !out.get(p.id)!.includes(lone) && out.get(p.id)!.some((q) => times(q) > floor))
          .sort((a, b) => shared(b, lone) - shared(a, lone))[0];
        if (!host) break;
        const list = out.get(host.id)!;
        const gone = list.reduce((a, b) => (times(b) >= times(a) ? b : a));
        list[list.indexOf(gone)] = lone;
        picked.set(gone.id, times(gone) - 1);
        picked.set(lone.id, times(lone) + 1);
      }
    }
  }
  return out;
}
