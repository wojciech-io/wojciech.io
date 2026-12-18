// The rule behind every pick on the model pages. No pick is typed by hand: new scores in models.json move them.
import type { CollectionEntry } from 'astro:content';
import { JOBS, MAKERS, MEDIA_MAKER, MODELS, ROWS, type Job, type Row } from '../data/models';

export interface Entry { name: string; maker: string; score: number; cost: number; setting?: string }
/** `pts`: out of 100, where 100 is as good as the best one on the list. `saves`: how many times cheaper than the best one. */
export interface Pick extends Entry { role: 'best' | 'value' | 'cheap'; label: string; title: string; pts: number; about: string; amount: string; saves: string; short: string }

export const modelOf = (name: string) => MODELS.find((m) => m.name === name);
export const makerOf = (name: string): string => modelOf(name)?.maker ?? MEDIA_MAKER[name] ?? 'other';
const entry = (r: Row): Entry => ({ name: r[0], maker: makerOf(r[0]), score: r[1], cost: r[2], setting: r[3] });

export const entries = (job: string): Entry[] => (ROWS[job] ?? []).map(entry);
/** One line per model: its best setting. */
export function ranking(job: string): (Entry & { rank: number })[] {
  const seen = new Set<string>();
  return entries(job).filter((e) => !seen.has(e.name) && seen.add(e.name)).map((e, i) => ({ ...e, rank: i + 1 }));
}
export const rankOf = (job: string, name: string) => ranking(job).find((e) => e.name === name)?.rank;

/** How often people would pick `a` over `b`, in 100. The standard reading of an Elo gap. */
export const winsOf100 = (a: number, b: number) => Math.round(100 / (1 + 10 ** ((b - a) / 400)));
export const money = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString('en-US')}` : Number.isInteger(n) && n >= 1 ? `$${n}` : `$${n.toFixed(n < 0.01 ? 3 : 2)}`);
const times = (a: number, b: number) => { const t = a / b; return t >= 10 ? String(Math.round(t)) : t >= 1.95 ? t.toFixed(1).replace('.0', '') : ''; };

/** Every list on one scale: 100 is as good as the best one. In a vote that is an even match, so winning 25 of 100 is 50 points. */
export function pts(job: Job, e: Entry): number {
  const top = ROWS[job.id][0][1];
  return Math.max(0, Math.round(100 * (job.kind === 'vote' ? winsOf100(e.score, top) / 50 : job.kind === 'index' ? (e.score - 1000) / (top - 1000) : e.score / top)));
}
/** What the best score means on lists where even the best one is far from perfect. */
const real = (job: Job, e: Entry) => (job.kind === 'share' ? `${job.id === 'automation' ? 'Meets' : 'Solves'} ${Math.round(e.score)} of 100 ${job.id === 'automation' ? 'goals' : 'tasks'}` : job.kind === 'points' ? `${Math.round(e.score)} points on the test` : '');

/** Still good enough to recommend: wins at least 20 of 100 against the best one (240 points on these lists), or at least half its score. */
const holds = (job: Job, e: Entry, best: Entry) => (job.kind === 'vote' || job.kind === 'index' ? best.score - e.score <= 240 : e.score >= best.score / 2);

/** The name, with the setting when it is not the one the model is ranked by. */
const titleOf = (board: Entry[], e: Entry) => (e.setting && board.find((x) => x.name === e.name)?.setting !== e.setting ? `${e.name}, ${e.setting}` : e.name);

/** Best: the top score. Value: the top score at half the price or less. Lowest price: the cheapest that still holds up. */
export function picks(job: Job, makers?: string[]): Pick[] {
  const listed = entries(job.id).filter((e) => !makers || makers.includes(e.maker));
  if (!listed.length) return [];
  const [best] = listed; const all = listed.filter((e) => holds(job, e, best));
  const first = entries(job.id)[0]; const board = ranking(job.id); const of = board.length;
  const make = (e: Entry, role: Pick['role'], label: string): Pick => {
    const t = e === best ? '' : times(best.cost, e.cost); const n = pts(job, e); const amount = money(e.cost); const saves = t && `${t}× cheaper`; const top = e.name === first.name && n === 100;
    return { ...e, role, label, title: titleOf(board, e), pts: n, amount, saves, about: top ? real(job, e) || `First of ${of} models` : `${n} of 100`, short: top ? `${amount} ${job.unit}` : `${n} of 100, ${saves || `${amount} ${job.unit}`}` };
  };
  const value = all.find((e) => e.cost <= best.cost / 2) ?? all.find((e) => e.cost < best.cost);
  const cheap = all.reduce((a, b) => (b.cost < a.cost ? b : a));
  const out = [make(best, 'best', 'Best result')];
  if (value) out.push(make(value, 'value', cheap === value ? 'Best value and lowest price' : 'Best value'));
  if (cheap !== value && cheap !== best) out.push(make(cheap, 'cheap', 'Lowest price'));
  return out;
}

/** The one to name first: what was asked for, or the cheapest one on jobs where cheap is enough. */
export function leadOf(job: Job, lead?: Pick['role'], makers?: string[]): Pick | undefined {
  const p = picks(job, makers); const want = lead ?? job.lead ?? 'best';
  return p.find((x) => x.role === want) ?? (want === 'cheap' ? p.find((x) => x.role === 'value') : undefined) ?? p[0];
}

export interface Column extends Entry { title: string; role?: Pick['role']; label?: string; pts: number; price: string; far: boolean }
/** Which of them stand in the chart: the picks, and the first ones on the list up to `max`. */
export function inChart<T extends { name: string; setting?: string }>(all: T[], chosen: { name: string; setting?: string }[], max = 8): Set<T> {
  const mine = all.filter((e) => chosen.some((c) => c.name === e.name && c.setting === e.setting)); const out = new Set(mine);
  for (const e of all) if (out.size < max) out.add(e);
  return out;
}
/** The whole list for the chart, best first, with every pick even when it runs at another setting. `far`: not shown at first. */
export function columns(job: Job): Column[] {
  const chosen = picks(job); const same = (a: Entry, b: Entry) => a.name === b.name && a.setting === b.setting; const board: Entry[] = ranking(job.id);
  const all = [...board, ...chosen.filter((c) => !board.some((e) => same(e, c)))].sort((a, b) => b.score - a.score); const near = inChart(all, chosen);
  return all.map((e) => { const p = chosen.find((c) => same(c, e)); return { name: e.name, maker: e.maker, score: e.score, cost: e.cost, setting: e.setting, title: titleOf(board, e), role: p?.role, label: p?.label, pts: pts(job, e), price: money(e.cost), far: !near.has(e) }; });
}

type Post = CollectionEntry<'insights'>;
/** The name a model goes by in the articles: its own, or the version it replaced. */
const names = (model: string) => [model, modelOf(model)?.prev].filter(Boolean) as string[];
/** Articles that compare the given models, closest match first. `about` is set when the article is on an earlier version. */
export function articlesFor(posts: Post[], models: string[], limit = 3): { post: Post; about?: string }[] {
  const weight = new Map<string, number>();
  models.forEach((m, i) => names(m).forEach((n, k) => { if (!weight.has(n)) weight.set(n, (models.length - i) * (k ? 0.6 : 1)); }));
  const current = new Set(models);
  return posts
    .map((post) => { const list = post.data.models ?? []; const hit = list.filter((n) => weight.has(n)); return { post, hit, score: hit.reduce((s, n) => s + weight.get(n)!, 0) + (hit.length > 1 ? 4 : 0) + (list.length === hit.length ? 2 : 0) }; })
    .filter((x) => x.hit.length > 0)
    .sort((a, b) => b.score - a.score || b.post.data.publishedAt.getTime() - a.post.data.publishedAt.getTime())
    .slice(0, limit)
    .map(({ post, hit }) => { const old = hit.filter((n) => !current.has(n)); return { post, about: old.length ? old.join(' and ') : undefined }; });
}
export function articleOfPair(posts: Post[], a: string, b: string): { post: Post; about?: string } | undefined {
  const hits = posts.flatMap((post) => { const l = post.data.models ?? []; const x = names(a).find((n) => l.includes(n)); const y = names(b).find((n) => l.includes(n)); if (!x || !y || x === y) return [];
    const old = [x, y].filter((n) => n !== a && n !== b); return [{ post, about: old.length ? old.join(' and ') : undefined, s: l.length + old.length * 3 }]; });
  return hits.sort((p, q) => p.s - q.s)[0];
}
export const jobsOf = (model: string) => JOBS.flatMap((job) => { const r = ranking(job.id); const e = r.find((x) => x.name === model); return e ? [{ job, rank: e.rank, of: r.length, entry: e }] : []; }).sort((a, b) => a.rank - b.rank);
export const makerName = (id: string) => MAKERS[id]?.name ?? id;
export const tokens = (n: number) => (n >= 900000 ? '1M' : `${Math.round(n / 1000)}K`);
