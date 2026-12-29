// What /models/method/ shows. Nothing here scores a model: every number is read from the data through the rule
// functions in models.ts and grid.ts, so the page moves with them.
import { BOARDS, JOBS, ROWS, type Board, type Job } from '../data/models';
import { gradeOf } from './grid';
import { EN, type T } from './models-i18n';
import { HOLDS, columns, entries, makerOf, money, onList, partsOf, picks, pts, ranking, sourcesOf, winsOf100, type Column, type Source } from './models';

/** One list of a job with the score of every model on it. `top`: the best score there. `low`: a smaller number is the better one.
 *  `label`: the publisher, and where it has two lists on one job, the part of the list's id that tells them apart. */
export interface Listed { job: Job; source: Source; low: boolean; top: number; score: Map<string, number>; label: string; via?: Via }
/** Where a list is read from when that is not its own publisher, such as a list carried in another publisher's open data. */
export interface Via { by: string; url: string }
const viaOf = (b?: Board): Via | undefined => (b as (Board & { via?: Via }) | undefined)?.via;
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
/** The lists of a job in the order sourcesOf gives them: the main one first. A model's score is the one partsOf counts: its first line on the main list, its best line on the others. */
export function listsOf(job: Job): Listed[] {
  const boards = BOARDS.filter((b) => b.job === job.id && b.rows.length); const all = sourcesOf(job);
  const labelOf = (source: Source, i: number) => (i > 0 && all.filter((x) => x.by === source.by).length > 1 ? `${source.by}, ${boards[i - 1].id.replace(`${job.id}-`, '').replace(`${slug(source.by)}-`, '').replace(/-/g, ' ')}` : source.by);
  return all.map((source, i) => {
    const low = i > 0 && !!boards[i - 1].low; const rows: { 0: string; 1: number }[] = i === 0 ? ROWS[job.id] ?? [] : boards[i - 1].rows; const score = new Map<string, number>();
    for (const r of rows) { const had = score.get(r[0]); if (had === undefined || (i > 0 && (low ? r[1] < had : r[1] > had))) score.set(r[0], r[1]); }
    return { job, source, low, top: rows.length ? (low ? Math.min : Math.max)(...rows.map((r) => r[1])) : 1, score, label: labelOf(source, i), via: i > 0 ? viaOf(boards[i - 1]) : undefined };
  });
}
export const allLists = (): Listed[] => JOBS.flatMap(listsOf);
/** Every address the numbers are read from, once each. */
export const sourceUrls = (): string[] => [...new Set(allLists().flatMap((l) => [l.source.url, ...(l.via ? [l.via.url] : [])]))];

/** The four ways a list becomes points (onList in models.ts). */
export type Rule = 'vote' | 'scored' | 'index' | 'low';
export const ruleOf = (l: Listed): Rule => (l.low ? 'low' : l.source.kind === 'vote' ? 'vote' : l.source.kind === 'index' ? 'index' : 'scored');
const pointsOn = (l: Listed, score: number) => onList(l.source.kind, score, l.top, l.low);

/** Who publishes the lists, the one with the most lists first. `href`: the front page of the publisher, read from the address of a list.
 *  `links`: one link a job, with the number of lists behind it when a publisher has more than one for that job. */
export interface Publisher { by: string; href: string; rules: Rule[]; lists: Listed[]; links: { job: Job; url: string; n: number }[]; via: Via[] }
export function publishers(): Publisher[] {
  const out = new Map<string, Publisher>();
  for (const l of allLists()) {
    const p = out.get(l.source.by) ?? { by: l.source.by, href: `${new URL(l.source.url).origin}/`, rules: [], lists: [], links: [], via: [] };
    if (!p.rules.includes(ruleOf(l))) p.rules.push(ruleOf(l));
    const had = p.links.find((x) => x.job.id === l.job.id && x.url === l.source.url); if (had) had.n++; else p.links.push({ job: l.job, url: l.source.url, n: 1 });
    if (l.via && !p.via.some((v) => v.url === l.via!.url)) p.via.push(l.via);
    p.lists.push(l); out.set(l.source.by, p);
  }
  return [...out.values()].sort((a, b) => b.lists.length - a.lists.length);
}

/* a rounding error of the subtraction above zero reads as zero, not as 1.11e-16 */
const tidy = (n: number) => (Math.abs(n) < 1e-9 ? '0' : Math.abs(n) >= 100 ? Math.round(n).toLocaleString('en-US') : String(+n.toPrecision(3)));
/** One real line of a list on the ruler: this model, this score, these points. `ticks`: the list's own unit at 0, 50 and 100 points. `wins`: matches won of 100 against the best, in a vote. */
export interface Reading { rule: Rule; list: Listed; name: string; maker: string; score: string; best: string; bestMaker: string; top: string; points: number; wins?: number; base?: string; ticks: { at: number; label: string }[] }
function readingOf(l: Listed, prefer?: string): Reading | undefined {
  const rule = ruleOf(l); const rows = [...l.score].map(([name, score]) => ({ name, score, p: pointsOn(l, score) })); const best = rows.find((r) => r.score === l.top);
  /* the key of the model and the key of the best one must not touch, and a line near zero shows nothing */
  const fits = rows.filter((r) => r.p >= 30 && r.p <= 85).sort((a, b) => b.p - a.p); const pick = fits.find((r) => r.name === prefer) ?? fits[0];
  if (!best || !pick) return undefined;
  const even = winsOf100(l.top, l.top); const base = rule === 'index' ? l.top - ((l.top - pick.score) * 100) / (100 - pick.p) : 0;
  const ticks = rule === 'vote' ? [0, even / 2, even].map((w, i) => ({ at: i / 2, label: String(w) }))
    : rule === 'low' ? [{ at: 0.5, label: tidy(l.top * 2) }, { at: 1, label: tidy(l.top) }]
    : [base, (base + l.top) / 2, l.top].map((s, i) => ({ at: i / 2, label: tidy(s) }));
  return { rule, list: l, name: pick.name, maker: makerOf(pick.name), score: tidy(pick.score), best: best.name, bestMaker: makerOf(best.name), top: tidy(l.top), points: Math.round(pick.p), wins: rule === 'vote' ? winsOf100(pick.score, l.top) : undefined, base: rule === 'index' ? tidy(base) : undefined, ticks };
}
/** One reading for every rule in use, from the lists of the shown job where they have one, and with the followed model where it is on the list. */
export function readings(shown: Job, prefer?: string): Reading[] {
  const lists = [...listsOf(shown), ...JOBS.filter((j) => j.id !== shown.id).flatMap(listsOf)];
  /* the followed model first, on any list of that rule; then any model */
  return (['vote', 'scored', 'index', 'low'] as Rule[]).flatMap((rule) => {
    const all = lists.flatMap((l) => (ruleOf(l) === rule && readingOf(l, prefer)) || []);
    return all.find((r) => r.name === prefer && r.list.job.id === shown.id) ?? all.find((r) => r.list.job.id === shown.id) ?? all.find((r) => r.name === prefer) ?? all[0] ?? [];
  });
}

const tenth = (n: number) => Math.round(n * 10) / 10;
/** The sum behind one model on one job, as the page writes it out: its points on every list, the weighted mean over the lists that have it, and the result once the best model is set to 100.
 *  `exact`: the numbers shown give the result when somebody counts them again. The parts come rounded from partsOf, so one model in a few is a point off. */
export interface Sum { job: Job; name: string; maker: string; parts: { source: Source; pts?: number; label: string }[]; weight: number; mean: number; best: { name: string; maker: string; mean: number }; final: number; exact: boolean }
function meanOf(job: Job, name: string) {
  const names = listsOf(job); const parts = partsOf(job, name).map((p, i) => ({ ...p, label: names[i].label })); const on = parts.filter((p) => p.pts !== undefined); const weight = on.reduce((n, p) => n + p.source.weight, 0);
  return { parts, weight, mean: weight ? tenth(on.reduce((n, p) => n + p.pts! * p.source.weight, 0) / weight) : 0 };
}
export function sumOf(job: Job, name: string): Sum | undefined {
  const board = ranking(job.id); const e = board.find((x) => x.name === name); const top = board[0]; if (!e || !top) return undefined;
  const mine = meanOf(job, name); const best = meanOf(job, top.name); const final = pts(job, e);
  return { job, name, maker: e.maker, ...mine, best: { name: top.name, maker: top.maker, mean: best.mean }, final, exact: best.mean > 0 && Math.round((100 * mine.mean) / best.mean) === final };
}
/** The model the page follows through a job: not the best one, on as many lists as possible, with a sum that counts exactly, and in the middle of the marks where there is one. */
export function followed(job: Job): Sum | undefined {
  /* a model with nothing on the main list is not lifted by the others, so its sum would not add up */
  const board = ranking(job.id); const sums = board.slice(1).flatMap((e) => sumOf(job, e.name) ?? []).filter((x) => x.parts[0].pts !== 0);
  const on = (s: Sum) => s.parts.filter((p) => p.pts !== undefined).length; const mid = (s: Sum) => ['strong', 'fair'].includes(gradeOf(s.final));
  return sums.sort((a, b) => on(b) - on(a) || Number(b.exact) - Number(a.exact) || Number(mid(b)) - Number(mid(a)))[0] ?? (board[0] && sumOf(job, board[0].name));
}

/** The job the page is shown on: the one with the most lists, with three different picks and a measured speed where there is such a job. */
export function shownJob(): Job {
  const full = (j: Job) => { const p = picks(j); return p.length === 3 && p.every((x) => x.speed); };
  return [...JOBS].sort((a, b) => sourcesOf(b).length - sourcesOf(a).length || Number(full(b)) - Number(full(a)) || Number(b.id === 'slides') - Number(a.id === 'slides'))[0];
}

/** valueOf in models.ts takes the best result "at half the price or less". The 2 is not exported there, so it is named here and a test holds the two together. */
export const HALF = 2;
/** The points a model needs to still hold up on a job: a share of the best one's (HOLDS). */
export const floorOf = (job: Job) => { const [best] = entries(job.id); return best ? pts(job, best) * (job.kind === 'vote' ? HOLDS.vote : HOLDS.scored) : 0; };

/** Every model of a job on a map: price to the right on a scale of tens, points up from a little under the lowest one. `x`, `y`: 0 to 1. `holds`: at or over the floor.
 *  `ticks`: prices along the bottom. `steps`: points up the side. `floor`, `half`: where the two lines of the rule cross the map. */
export interface Spot extends Column { x: number; y: number; holds: boolean }
export interface PickMap { spots: Spot[]; half: number; floor: number; points: number; ticks: { at: number; label: string }[]; steps: { at: number; label: string }[] }
export function mapOf(job: Job, t: T = EN): PickMap {
  const list = columns(job, t); const costs = list.map((e) => e.cost).filter((c) => c > 0); const floor = floorOf(job);
  /* a little air on both sides, so a key at the edge stays inside the frame */
  const lo = Math.log10(Math.min(...costs)) - 0.18; const hi = Math.log10(Math.max(...costs)) + 0.18; const at = (c: number) => (Math.log10(Math.max(c, Math.min(...costs))) - lo) / (hi - lo);
  const base = Math.max(0, Math.floor((Math.min(floor, ...list.map((e) => e.pts)) - 6) / 10) * 10); const up = (p: number) => Math.min(1, Math.max(0, (p - base) / (100 - base)));
  const best = list.find((e) => e.role === 'best') ?? list[0];
  const ticks: PickMap['ticks'] = []; for (let p = Math.ceil(lo); p <= Math.floor(hi); p++) ticks.push({ at: (p - lo) / (hi - lo), label: money(10 ** p, t.lang) });
  const steps = [base, ...[25, 50, 75].filter((p) => p > base + 8), 100].map((p) => ({ at: up(p), label: String(p) }));
  return { spots: list.map((e) => ({ ...e, x: at(e.cost), y: up(e.pts), holds: e.pts >= floor })), half: at(best.cost / HALF), floor: up(floor), points: Math.round(floor), ticks, steps };
}
