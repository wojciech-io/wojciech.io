// The rule behind every pick on the model pages. No pick is typed by hand: new scores in models.json move them.
import { BOARDS, JOBS, MAKERS, MEDIA_MAKER, MODELS, ROWS, type Board, type Job, type Row } from '../data/models';
import { localNumber } from './revolutionI18n';
import { EN, _, type T } from './models-i18n';

export interface Entry { name: string; maker: string; score: number; cost: number; setting?: string }
/** `pts`: out of 100, where 100 is as good as the best one on the list. `saves`: how many times cheaper than the best one. */
export interface Pick extends Entry { role: 'best' | 'value' | 'cheap'; label: string; title: string; pts: number; about: string; amount: string; saves: string; short: string; speed?: number; faster: string }

export const modelOf = (name: string) => MODELS.find((m) => m.name === name);
/** Can still be called: a pick never names a model its maker has retired. */
export const offered = (e: { name: string }) => !modelOf(e.name)?.retired;
export const makerOf = (name: string): string => modelOf(name)?.maker ?? MEDIA_MAKER[name] ?? 'other';
const entry = (r: Row): Entry => ({ name: r[0], maker: makerOf(r[0]), score: r[1], cost: r[2], setting: r[3] });

/** How often people would pick `a` over `b`, in 100. The standard reading of an Elo gap. */
export const winsOf100 = (a: number, b: number) => Math.round(100 / (1 + 10 ** ((b - a) / 400)));

/** Points on one list by that list's own rule, where 100 is as good as the best one on it. In a vote that is an even match, so winning 25 of 100 is 50 points.
 *  An index is measured from the average model, which stands at 0: the points are the share of the best one's lead, and an average or weaker model has none. `low`: a smaller number is the better one. */
export const onList = (kind: Job['kind'], score: number, top: number, low = false) => Math.max(0, 100 * (low ? top / score : kind === 'vote' ? winsOf100(score, top) / 50 : score / top));

/* A job can have more than one list. The main one gives the price and the order of settings; the others move a model up or down by their weight. */
const JOB = new Map(JOBS.map((j) => [j.id, j]));
export const MAIN_WEIGHT = 2;
const mainWeight = (job: Job) => job.weight ?? MAIN_WEIGHT;
const others = (job: string) => BOARDS.filter((b) => b.job === job && b.rows.length);
const bestOn = (b: Board) => (b.low ? Math.min : Math.max)(...b.rows.map((r) => r[1]));
/** A model's points on one of the other lists: its best line there. Nothing when the list does not have it. */
const there = (b: Board, name: string) => { const mine = b.rows.filter((r) => r[0] === name).map((r) => r[1]); return mine.length ? onList(b.kind, (b.low ? Math.min : Math.max)(...mine), bestOn(b), b.low) : undefined; };
interface Blend { lift: Map<string, number>; raw: (r: Row) => number; max: number }
const BLENDS = new Map<string, Blend>();
/** Every list of a job put together. A model's points are the weighted mean over the lists that have it; a list without it does not count for it. A lower setting keeps the gap it shows on the main list.
 *  A model with no points on the main list still gets the mean: its zero counts at the main list's weight, and the other lists count as they do for everyone. */
function blendOf(id: string): Blend {
  const made = BLENDS.get(id); if (made) return made;
  const job = JOB.get(id)!; const rows = ROWS[id] ?? []; const top = rows.length ? Math.max(...rows.map((r) => r[1])) : 1; const own = (r: Row) => onList(job.kind, r[1], top);
  const lift = new Map<string, number>(); const mean = new Map<string, number>(); const base = new Map<string, number>(); const w0 = mainWeight(job); const lists = others(id);
  for (const r of rows) {
    if (mean.has(r[0])) continue; /* the first line of a model is its best setting */
    let sum = own(r) * w0; let w = w0;
    for (const b of lists) { const p = there(b, r[0]); if (p !== undefined) { sum += p * b.weight; w += b.weight; } }
    mean.set(r[0], sum / w); base.set(r[0], own(r)); lift.set(r[0], own(r) > 0 ? sum / w / own(r) : 1);
  }
  /* a setting below the best keeps its gap on the main list; when the best has no points there, no setting has any, so each gets the mean */
  const raw = (r: Row) => { const b = base.get(r[0]); return b === undefined ? own(r) : b > 0 ? own(r) * lift.get(r[0])! : mean.get(r[0])!; };
  const out = { lift, raw, max: Math.max(...rows.map(raw), 1e-9) };
  BLENDS.set(id, out); return out;
}
/** The lists behind one job, the main one first, each with its share of the weight. */
export interface Source { by: string; url: string; kind: Job['kind']; test: string; weight: number; share: number; main: boolean; listed: number; read?: string }
export function sourcesOf(job: Job): Source[] {
  const lists = others(job.id); const all = mainWeight(job) + lists.reduce((n, b) => n + b.weight, 0);
  const names = (rows: { 0: string }[]) => new Set(rows.map((r) => r[0])).size;
  return [{ by: job.source, url: job.url, kind: job.kind, test: job.test, weight: mainWeight(job), share: mainWeight(job) / all, main: true, listed: names(ROWS[job.id] ?? []) },
    ...lists.map((b) => ({ by: b.by, url: b.url, kind: b.kind, test: b.test, weight: b.weight, share: b.weight / all, main: false, listed: names(b.rows), read: b.read }))];
}
/** What each list says about one model, for showing the sum: its points there, or nothing when the list does not have it. */
export function partsOf(job: Job, name: string): { source: Source; pts?: number }[] {
  const rows = ROWS[job.id] ?? []; const mine = rows.find((r) => r[0] === name); const top = rows.length ? Math.max(...rows.map((r) => r[1])) : 1; const lists = others(job.id);
  return sourcesOf(job).map((source, i) => { const p = i === 0 ? mine && onList(job.kind, mine[1], top) : there(lists[i - 1], name); return { source, pts: p === undefined ? undefined : Math.round(p) }; });
}

/** Every line of a job, the best first. */
export const entries = (job: string): Entry[] => { const rows = ROWS[job] ?? []; if (!rows.length) return []; const b = blendOf(job); return rows.map((r, i) => ({ r, i, n: b.raw(r) })).sort((x, y) => y.n - x.n || x.i - y.i).map((x) => entry(x.r)); };
/** One line per model: its best setting. */
export function ranking(job: string): (Entry & { rank: number })[] {
  const seen = new Set<string>();
  return entries(job).filter((e) => !seen.has(e.name) && seen.add(e.name)).map((e, i) => ({ ...e, rank: i + 1 }));
}
export const rankOf = (job: string, name: string) => ranking(job).find((e) => e.name === name)?.rank;

/** A price in dollars. With `lang`, the number is written the way that language writes numbers: $11,54 and $12 400 in Polish. */
export const money = (n: number, lang?: string) => `$${localNumber(n >= 100 ? Math.round(n).toLocaleString('en-US') : Number.isInteger(n) && n >= 1 ? String(n) : n.toFixed(n < 0.01 ? 3 : 2), lang)}`;
const times = (a: number, b: number) => { const t = a / b; return t >= 10 ? String(Math.round(t)) : t >= 1.95 ? t.toFixed(1).replace('.0', '') : ''; };

/** Every job on one scale: 100 is as good as the best one, counted over all the lists of that job. */
export function pts(job: Job, e: Entry): number {
  const b = blendOf(job.id);
  return Math.max(0, Math.round((100 * b.raw([e.name, e.score, e.cost])) / b.max));
}
/** What the best score means on lists where even the best one is far from perfect. */
const real = (job: Job, e: Entry, t: T) => { const n = Math.round(e.score); return job.kind === 'share' ? (job.id === 'automation' ? t('Meets {n} of 100 goals', { n }) : t('Solves {n} of 100 tasks', { n })) : job.kind === 'points' ? t('{n} points on the test', { n }) : ''; };

/** Still good enough to recommend, by all lists together: at least 40 of 100 points of the best one where people vote, and at least half on every other kind. */
export const HOLDS = { vote: 0.4, scored: 0.5 };
/* and by the main list alone: the other lists spread the models less, so they can move one up but never carry it over this line */
const onMain = (job: Job, e: Entry, best: Entry) => (job.kind === 'vote' ? best.score - e.score <= 240 : e.score >= best.score / 2);
const holds = (job: Job, e: Entry, best: Entry) => pts(job, e) >= pts(job, best) * (job.kind === 'vote' ? HOLDS.vote : HOLDS.scored) && onMain(job, e, best);

/** The name, with the setting when it is not the one the model is ranked by. */
const titleOf = (board: Entry[], e: Entry) => (e.setting && board.find((x) => x.name === e.name)?.setting !== e.setting ? `${e.name}, ${e.setting}` : e.name);

/** Tokens a second, where it was measured: the third number next to the result and the price. */
export const speedOf = (name: string) => modelOf(name)?.speed ?? undefined;
/** Too close to call: 2 points of 100 on the result, a tenth on the price. */
export const LEVEL = 2; export const NEAR = 1.1;
const quick = (a: Entry, b: Entry) => (speedOf(b.name) ?? 0) - (speedOf(a.name) ?? 0);

const least = (l: Entry[]) => Math.min(...l.map((e) => e.cost));
/** The value pick out of the ones that hold up. `over`: the one with the top score at that price, when a gap too small to call gave the pick to a cheaper or faster model. */
function valueOf(job: Job, all: Entry[], best: Entry): { take?: Entry; over?: Entry } {
  const half = all.filter((e) => e.cost <= best.cost / 2); const cut = half.length ? half : all.filter((e) => e.cost < best.cost);
  const level = cut.filter((e) => pts(job, e) >= pts(job, cut[0]) - LEVEL);
  const take = level.filter((e) => e.cost <= least(level) * NEAR).sort(quick)[0];
  return { take, over: take && take !== cut[0] ? cut[0] : undefined };
}
/** A real case of a gap too small to call, for the page that explains the rule. */
export function closeCall(job: Job): { take: Entry; over: Entry; pts: [number, number] } | undefined {
  const listed = entries(job.id).filter(offered); const [best] = listed; if (!best) return undefined;
  const v = valueOf(job, listed.filter((e) => holds(job, e, best)), best);
  return v.take && v.over ? { take: v.take, over: v.over, pts: [pts(job, v.take), pts(job, v.over)] } : undefined;
}

/** Best: the top score. Value: the top score at half the price or less. Lowest price: the cheapest that still holds up.
 *  A gap too small to call does not decide: then the cheaper one is named, and at the same price the faster one. */
export function picks(job: Job, makers?: string[], t: T = EN): Pick[] {
  const listed = entries(job.id).filter((e) => offered(e) && (!makers || makers.includes(e.maker)));
  if (!listed.length) return [];
  const [best] = listed; const all = listed.filter((e) => holds(job, e, best));
  const first = entries(job.id).find(offered)!; const board = ranking(job.id); const of = board.length;
  const make = (e: Entry, role: Pick['role'], label: string): Pick => {
    /* "2.5" stays as it is in English and becomes "2,5" where the language writes it so */
    const own = (v: string) => (v && t.lang !== 'en' ? t.num(Number(v), v.includes('.') ? 1 : 0) : v);
    const x = e === best ? '' : own(times(best.cost, e.cost)); const n = pts(job, e); const amount = money(e.cost, t.lang); const saves = x && t('{x}× cheaper', { x }); const top = e.name === first.name && n === 100;
    const speed = speedOf(e.name); const lead = speedOf(best.name); const f = e !== best && speed && lead ? own(times(speed, lead)) : '';
    const priced = t('{amount} {unit}', { amount, unit: t(job.unit) });
    return { ...e, role, label: t(label), title: titleOf(board, e), pts: n, amount, saves, speed, faster: f && t('{x}× faster', { x: f }), about: top ? real(job, e, t) || t('First of {n} models', { n: of }) : t('{n} of 100', { n }), short: top ? priced : t('{n} of 100, {more}', { n, more: saves || priced }) };
  };
  const value = valueOf(job, all, best).take;
  const low = all.filter((e) => e.cost <= least(all) * NEAR); const most = Math.max(...low.map((e) => pts(job, e)));
  const cheap = low.filter((e) => pts(job, e) >= most - LEVEL).sort(quick)[0];
  const out = [make(best, 'best', _('Best result'))];
  if (value) out.push(make(value, 'value', cheap === value ? _('Best value and lowest price') : _('Best value')));
  if (cheap !== value && cheap !== best) out.push(make(cheap, 'cheap', _('Lowest price')));
  return out;
}

/** The one to name first: what was asked for, or the cheapest one on jobs where cheap is enough. */
export function leadOf(job: Job, lead?: Pick['role'], makers?: string[], t: T = EN): Pick | undefined {
  const p = picks(job, makers, t); const want = lead ?? job.lead ?? 'best';
  return p.find((x) => x.role === want) ?? (want === 'cheap' ? p.find((x) => x.role === 'value') : undefined) ?? p[0];
}

export interface Column extends Entry { title: string; role?: Pick['role']; label?: string; pts: number; price: string; speed?: number; far: boolean; more: boolean }
/** How many stand in the chart where there is little room. */
export const FEW = 5;
/** Which of them stand in the chart: the picks, and the first ones on the list up to `max`. */
export function inChart<T extends { name: string; setting?: string }>(all: T[], chosen: { name: string; setting?: string }[], max = 8): Set<T> {
  const mine = all.filter((e) => chosen.some((c) => c.name === e.name && c.setting === e.setting)); const out = new Set(mine);
  for (const e of all) if (out.size < max) out.add(e);
  return out;
}
/** The whole list for the chart, best first, with every pick even when it runs at another setting. `far`: not shown at first. */
export function columns(job: Job, t: T = EN): Column[] {
  const chosen = picks(job, undefined, t); const same = (a: Entry, b: Entry) => a.name === b.name && a.setting === b.setting; const board: Entry[] = ranking(job.id);
  const all = [...board, ...chosen.filter((c) => !board.some((e) => same(e, c)))].sort((a, b) => pts(job, b) - pts(job, a) || b.score - a.score); const near = inChart(all, chosen); const few = inChart(all, chosen, FEW);
  return all.map((e) => { const p = chosen.find((c) => same(c, e)); return { name: e.name, maker: e.maker, score: e.score, cost: e.cost, setting: e.setting, title: titleOf(board, e), role: p?.role, label: p?.label, pts: pts(job, e), price: money(e.cost, t.lang), speed: speedOf(e.name), far: !near.has(e), more: !few.has(e) }; });
}

/** What these two need to know of an article. */
interface Written { id: string; data: { models?: string[]; publishedAt: Date } }
/** The name a model goes by in the articles: its own, or the version it replaced. */
const names = (model: string) => [model, modelOf(model)?.prev].filter(Boolean) as string[];
/** Articles that compare the given models, closest match first. `about` is set when the article is on an earlier version. */
export function articlesFor<P extends Written>(posts: P[], models: string[], limit = 3): { post: P; about?: string }[] {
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
export function articleOfPair<P extends Written>(posts: P[], a: string, b: string): { post: P; about?: string } | undefined {
  const hits = posts.flatMap((post) => { const l = post.data.models ?? []; const x = names(a).find((n) => l.includes(n)); const y = names(b).find((n) => l.includes(n)); if (!x || !y || x === y) return [];
    const old = [x, y].filter((n) => n !== a && n !== b); return [{ post, about: old.length ? old.join(' and ') : undefined, s: l.length + old.length * 3 }]; });
  return hits.sort((p, q) => p.s - q.s)[0];
}
export const jobsOf = (model: string) => JOBS.flatMap((job) => { const r = ranking(job.id); const e = r.find((x) => x.name === model); return e ? [{ job, rank: e.rank, of: r.length, entry: e }] : []; }).sort((a, b) => a.rank - b.rank);
export const makerName = (id: string) => MAKERS[id]?.name ?? id;
export const tokens = (n: number) => (n >= 900000 ? '1M' : `${Math.round(n / 1000)}K`);

/** Every pair of models I have written about: where the article is and whether it is about the version before. */
export interface Pair { href: string; names: string; about?: string }
/** `href`: where an article is read, by default the English address. `title`: what an article on more than three models is called, because their names in a row say nothing. */
export function pairsOf<P extends Written>(posts: P[], href: (post: P) => string = (post) => `/insights/${post.id.replace(/\.mdx?$/, '')}/`, title?: (post: P) => string): Record<string, Pair> {
  const out: Record<string, Pair> = {};
  MODELS.forEach((a, i) => MODELS.slice(i + 1).forEach((b) => { const x = articleOfPair(posts, a.name, b.name); if (x) out[[a.slug, b.slug].sort().join('|')] = { href: href(x.post), names: title && (x.post.data.models?.length ?? 0) > 3 ? title(x.post) : (x.post.data.models ?? []).join(' vs '), about: x.about }; }));
  return out;
}
