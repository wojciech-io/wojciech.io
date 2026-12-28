// The longer texts of the model pages never type a number the weekly refresh can move. A text names the value instead,
// and the page takes it from the data when the site is built:
//   {task}  {minutes}  {speed}  {priceIn}  {priceOut}  {context}  {index}   a value of the model the page is about
//   {rank:copy}  {of:copy}                                                  its place for a job, and how many stand on that list
//   {gpt-6-3-astra.task}  {gpt-6-3-astra.rank:copy}                         the same for another model, by its slug
// A word that claims more than a number says (last, first, cheaper, "seven models rank ahead") carries its proof as a
// marker that prints nothing: {?rank:copy=of:copy}. When the data no longer says so, the text is left out of the page
// instead of being shown wrong. A marker is `value operator value`; a value is a slot written without braces, or a
// whole number, with `+n`, `-n` or `*n` after it; the operators are = != < <= > >=. A marker can also ask
//   open (1 when the weights are open, else 0)   jobs (for how many jobs the model has a place)
//   best, worst (the job where the model stands highest, lowest; compared with a job id: {?best=finance})
import { JOBS, MODELS, type Model } from '../data/models';
import { jobsOf, money, ranking, tokens } from './models';

export const FIELDS = ['priceIn', 'priceOut', 'task', 'minutes', 'speed', 'context', 'index', 'rank', 'of'] as const;
export type Field = (typeof FIELDS)[number];

const SLOT = /\{(?:([a-z0-9][a-z0-9-]*)\.)?(priceIn|priceOut|task|minutes|speed|context|index|rank|of)(?::([a-z]+))?\}/g;
const MARK = /\{\?([^{}]*)\}/g;
const VALUE = /^(?:([a-z0-9][a-z0-9-]*)\.)?(priceIn|priceOut|task|minutes|speed|context|index|rank|of|open|jobs|best|worst)(?::([a-z]+))?(?:([+*-])(\d+))?$/;

const bySlug = (slug: string) => MODELS.find((m) => m.slug === slug);

/** The number behind a slot, as the data has it today. Nothing when the model has no such value. */
export function valueOf(field: Field, m: Model, job?: string): number | undefined {
  if (field === 'rank' || field === 'of') {
    if (!job || !JOBS.some((j) => j.id === job)) return undefined;
    const board = ranking(job);
    /* the size of a list does not depend on the model: it is still known when this model has left the list */
    return field === 'of' ? board.length || undefined : board.find((e) => e.name === m.name)?.rank;
  }
  const v = { priceIn: m.priceIn, priceOut: m.priceOut, task: m.task, minutes: m.minutes && Math.round(m.minutes), speed: m.speed, context: m.context, index: m.index }[field];
  return v === undefined || v === null ? undefined : v;
}
/** The number as the page writes it. */
export function shownOf(field: Field, m: Model, job?: string, lang?: string): string | undefined {
  const v = valueOf(field, m, job); if (v === undefined) return undefined;
  return field === 'priceIn' || field === 'priceOut' || field === 'task' ? money(v, lang) : field === 'context' ? tokens(v) : String(v);
}

/** The model a slot names: the one the page is about, or another one by its slug. */
const whose = (slug: string | undefined, self: Model) => (slug ? bySlug(slug) : self);

/** The job where a model stands highest (or lowest) by its place number, when one job stands apart. */
function extreme(m: Model, low: boolean): string | undefined {
  const all = jobsOf(m.name).map((j) => ({ id: j.job.id, at: j.rank })); if (!all.length) return undefined;
  const top = (low ? Math.max : Math.min)(...all.map((x) => x.at)); const same = all.filter((x) => x.at === top);
  return same.length === 1 ? same[0].id : undefined;
}
function evalValue(s: string, self: Model): number | string | undefined {
  s = s.trim(); if (/^\d+$/.test(s)) return Number(s);
  const p = VALUE.exec(s); if (!p) return /^[a-z]+$/.test(s) ? s : undefined;
  const m = whose(p[1], self); if (!m) return undefined;
  const f = p[2];
  if (f === 'open') return m.open ? 1 : 0;
  if (f === 'jobs') return jobsOf(m.name).length;
  if (f === 'best' || f === 'worst') return extreme(m, f === 'worst');
  const v = valueOf(f as Field, m, p[3]); if (v === undefined) return undefined;
  return !p[4] ? v : p[4] === '+' ? v + Number(p[5]) : p[4] === '-' ? v - Number(p[5]) : v * Number(p[5]);
}
/** Whether one marker is true today. A marker that cannot be read, or that names a value the data does not have, is not true. */
export function claimHolds(claim: string, self: Model): boolean {
  const p = /^(.+?)(<=|>=|!=|<|>|=)(.+)$/.exec(claim); if (!p) return false;
  const a = evalValue(p[1], self); const b = evalValue(p[3], self); if (a === undefined || b === undefined) return false;
  if (typeof a === 'string' || typeof b === 'string') return p[2] === '=' ? a === b : p[2] === '!=' ? a !== b : false;
  return p[2] === '=' ? a === b : p[2] === '!=' ? a !== b : p[2] === '<' ? a < b : p[2] === '<=' ? a <= b : p[2] === '>' ? a > b : a >= b;
}

/** Whether a marker is written in the syntax above. A marker that is not is never true, so a typo hides a text instead of showing it. */
export function readable(claim: string): boolean {
  const p = /^(.+?)(<=|>=|!=|<|>|=)(.+)$/.exec(claim); if (!p) return false;
  const ok = (v: string) => {
    v = v.trim(); if (/^\d+$/.test(v)) return true;
    const x = VALUE.exec(v); if (!x) return JOBS.some((j) => j.id === v);
    return (!x[1] || !!bySlug(x[1])) && (x[2] === 'rank' || x[2] === 'of' ? !!x[3] && JOBS.some((j) => j.id === x[3]) : !x[3]);
  };
  return ok(p[1]) && ok(p[3]);
}
/** Every marker of a text. */
export const claimsOf = (template: string): string[] => [...template.matchAll(MARK)].map((x) => x[1]);
/** Every slot and marker of a text, sorted: a translation must have the same ones. */
export const slotsOf = (template: string): string[] => (template.match(/\{[^{}]*\}/g) ?? []).sort();
/** The text without its slots and markers: what is left is what the author typed. */
export const typed = (template: string): string => template.replace(MARK, '').replace(SLOT, '');

/** Where a translation is not the English text in other words: a field is missing or extra, a slot changed, another model is named. */
export function differs(en: unknown, own: unknown, at = ''): string[] {
  if (typeof en === 'string' || typeof own === 'string') {
    if (typeof en !== 'string' || typeof own !== 'string') return [`${at}: ${own === undefined ? 'missing' : 'not in English'}`];
    if (!own.trim()) return [`${at}: empty`];
    if (at.endsWith('/model') && en !== own) return [`${at}: another model than English`];
    return slotsOf(en).join() === slotsOf(own).join() ? [] : [`${at}: other slots than English`];
  }
  const a = (en ?? {}) as Record<string, unknown>; const b = (own ?? {}) as Record<string, unknown>;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => differs(a[k], b[k], `${at}/${k}`));
}

export interface Filled { text?: string; why?: string }
/** The text with today's values in it. No text, and the reason, when a value is missing or a claim is no longer true. */
export function fill(template: string, self: Model, lang?: string): Filled {
  let why: string | undefined;
  const text = template.replace(MARK, (_, c: string) => { if (!why && !claimHolds(c, self)) why = `claim: ${c.trim()}`; return ''; })
    .replace(SLOT, (all, slug: string | undefined, field: Field, job: string | undefined) => {
      const m = whose(slug, self); const v = m && shownOf(field, m, job, lang);
      if (v === undefined) { why ??= `no value: ${all}`; return ''; }
      return v;
    });
  return why ? { why } : { text };
}
