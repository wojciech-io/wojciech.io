// The numbers behind a page of two models. All of them come from models.json.
import { JOBS, MODELS, type Job, type Model } from '../data/models';
import { PAIRS, RACE_TEXT, type Pair } from '../data/pairs';
import { LEVEL, pts, ranking } from './models';
import { TEXT_JOBS } from './grid';
import { EN, type T } from './models-i18n';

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
const round = (r: number, t: T) => t.num(r, r >= 10 ? 0 : 1);
/** How much more the bigger number is: "9% more" for a small gap, "4× as much" for a wide one. It is said after "costs". */
const more = (r: number, t: T) => (r >= 1.5 ? t('{n}× as much', { n: round(r, t) }) : t('{n}% more', { n: Math.round((r - 1) * 100) }));

/** The headings that say who is faster and who is dearer. */
export function headings(p: Pair, t: T = EN): { race: string; bill: string } {
  const { a, b } = numbersOf(p); const A = p.a.short; const B = p.b.short;
  const fast = a.speed! > b.speed! ? A : B; const first = a.minutes! < b.minutes! ? A : B;
  const n = round(Math.max(a.speed!, b.speed!) / Math.min(a.speed!, b.speed!), t);
  /* written tokens: the larger part of a bill */
  const tokens = a.priceOut! / b.priceOut!; const task = a.task! / b.task!; const dear = task > 1 ? A : B; const gap = more(Math.max(task, 1 / task), t);
  const tokenDear = tokens > 1 ? A : B; const tokenGap = more(Math.max(tokens, 1 / tokens), t);
  return {
    race: fast === first ? t('{fast} writes {n}× as fast and finishes first.', { fast, n }) : t('{fast} writes {n}× as fast. {first} finishes first.', { fast, n, first }),
    bill: tokens === 1 ? t('The tokens cost the same. A finished task on {dear} costs {gap}.', { dear, gap })
      : Math.round((Math.max(task, 1 / task) - 1) * 100) === 0 ? t('{tokenDear}’s tokens cost {tokenGap}. A finished task costs about the same.', { tokenDear, tokenGap })
      : tokenDear === dear ? t('{dear}’s tokens cost {tokenGap}. A finished task costs {gap}.', { dear, tokenGap, gap })
      : t('{tokenDear}’s tokens cost {tokenGap}. A finished task still costs {gap} on {dear}.', { tokenDear, tokenGap, gap, dear }),
  };
}
/** What the close jobs mean, in one sentence. */
export const closeLine = (n: number, of: number, t: T = EN) => (n === 0 ? t('No job here is close.') : n === 1 ? t('One of the {of} is 2 points apart or less, so either model will do there.', { of }) : t('{n} of the {of} are 2 points apart or less, so either model will do.', { n, of }));
/** Three other pairs to read next, those with one of the same models first. */
export const nextPairs = (p: Pair, n = 3): Pair[] => { const has = (q: Pair) => [q.a.model, q.b.model].filter((m) => m === p.a.model || m === p.b.model).length; return PAIRS.filter((q) => q !== p).sort((x, y) => has(y) - has(x)).slice(0, n); };
/** How many tasks of the cheaper model one task of the other pays for. */
export const taskRatio = (p: Pair): number => { const { a, b } = numbersOf(p); return Math.max(a.task! / b.task!, b.task! / a.task!); };
/** The dial: a mark for every minute of the slower model, lit up to the minutes of the faster one. */
export function gaugeTicks(fast: number, slow: number): { deg: number; on: boolean; mix: number }[] {
  const n = Math.round(slow); return Array.from({ length: n }, (_, i) => ({ deg: ((i + 0.5) / n) * 180, on: i + 0.5 < fast, mix: Math.round(Math.min(100, ((i + 1) / fast) * 115)) }));
}
