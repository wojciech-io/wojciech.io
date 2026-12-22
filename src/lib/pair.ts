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

export interface PairNumbers { a: Model; b: Model; list: Duel[]; wonA: number; wonB: number }
export function numbersOf(p: Pair): PairNumbers {
  const list = duels(p.a.model, p.b.model);
  return { a: modelNamed(p.a.model), b: modelNamed(p.b.model), list, wonA: list.filter((d) => d.lead > 0).length, wonB: list.filter((d) => d.lead < 0).length };
}
