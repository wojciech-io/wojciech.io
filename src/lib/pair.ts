// The numbers behind a page of two models. All of them come from models.json.
import { JOBS, MODELS, type Job, type Model } from '../data/models';
import { PAIRS, RACE_TEXT, type Pair } from '../data/pairs';
import { LEVEL, pts, ranking } from './models';
import { TEXT_JOBS } from './grid';

/** `lead`: points `a` is ahead by, below zero when `b` is. `close`: a gap too small to call. */
export interface Duel { job: Job; a: number; b: number; lead: number; close: boolean }
export const modelNamed = (name: string): Model => { const m = MODELS.find((x) => x.name === name); if (!m) throw new Error(`No model called ${name}`); return m; };
export const jobNamed = (id: string): Job => JOBS.find((j) => j.id === id)!;
export const pairOf = (a: string, b: string) => PAIRS.find((p) => [p.a.model, p.b.model].every((n) => n === a || n === b));

/** Every job both have a score for, from the widest lead of `a` to the widest lead of `b`. */
export function duels(a: string, b: string): Duel[] {
  return TEXT_JOBS.flatMap((job): Duel[] => {
    const board = ranking(job.id); const of = (n: string) => { const e = board.find((x) => x.name === n); return e && pts(job, e); };
    const x = of(a); const y = of(b); return x === undefined || y === undefined ? [] : [{ job, a: x, b: y, lead: x - y, close: Math.abs(x - y) <= LEVEL }];
  }).sort((p, q) => q.lead - p.lead);
}
/** A token is about three quarters of a word. */
export const RACE_WORDS = RACE_TEXT.split(' ').length;
export const raceSeconds = (speed: number) => RACE_WORDS / 0.75 / speed;

export interface PairNumbers { a: Model; b: Model; list: Duel[]; wonA: number; wonB: number; close: number; ties: number }
export function numbersOf(p: Pair): PairNumbers {
  const list = duels(p.a.model, p.b.model);
  return { a: modelNamed(p.a.model), b: modelNamed(p.b.model), list, wonA: list.filter((d) => d.lead > 0).length, wonB: list.filter((d) => d.lead < 0).length, close: list.filter((d) => d.close).length, ties: list.filter((d) => d.lead === 0).length };
}
const round = (r: number) => (r >= 10 ? String(Math.round(r)) : r.toFixed(1).replace('.0', ''));
/** How much more the bigger number is: "9% more" for a small gap, "4× as much" for a wide one. */
const more = (r: number) => (r >= 1.5 ? `${round(r)}× as much` : `${Math.round((r - 1) * 100)}% more`);

/** The headings that say who is faster and who is dearer. */
export function headings(p: Pair): { race: string; bill: string } {
  const { a, b } = numbersOf(p); const A = p.a.short; const B = p.b.short;
  const fast = a.speed! > b.speed! ? A : B; const first = a.minutes! < b.minutes! ? A : B;
  const speed = `${fast} writes ${round(Math.max(a.speed!, b.speed!) / Math.min(a.speed!, b.speed!))}× as fast`;
  /* written tokens: the larger part of a bill */
  const tokens = a.priceOut! / b.priceOut!; const task = a.task! / b.task!; const dear = task > 1 ? A : B; const gap = more(Math.max(task, 1 / task));
  return {
    race: fast === first ? `${speed} and finishes first.` : `${speed}. ${first} finishes first.`,
    bill: tokens === 1 ? `The tokens cost the same. A finished task on ${dear} costs ${gap}.`
      : (tokens > 1) === (task > 1) ? `${dear}’s tokens cost ${more(Math.max(tokens, 1 / tokens))}. A finished task costs ${gap}.`
      : `${tokens > 1 ? A : B}’s tokens cost ${more(Math.max(tokens, 1 / tokens))}. A finished task still costs ${gap} on ${dear}.`,
  };
}
/** What the close jobs mean, in one sentence. */
export const closeLine = (close: number, of: number) => (close === 0 ? 'No job here is close.' : close === 1 ? `One of the ${of} is 2 points apart or less, so either model will do there.` : `${close} of the ${of} are 2 points apart or less, so either model will do.`);
/** Three other pairs to read next, those with one of the same models first. */
export const nextPairs = (p: Pair, n = 3): Pair[] => { const has = (q: Pair) => [q.a.model, q.b.model].filter((m) => m === p.a.model || m === p.b.model).length; return PAIRS.filter((q) => q !== p).sort((x, y) => has(y) - has(x)).slice(0, n); };
