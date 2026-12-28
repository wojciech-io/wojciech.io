// What the MCP server at /mcp answers. It reads the same data and the same rules as the model pages (src/data/models.ts,
// src/lib/models.ts), so an answer in an assistant and the page it links to cannot disagree. No number is typed here.
//
// Not every list lets us pass its numbers on. SHARING says which ones do. A value we may not pass on comes back as null
// with the reason in `missing`, next to the page where it can be read. It is never replaced with a guess. The answer is the
// same whether the value exists or not, so it does not give away what the list holds.
import { BOARDS, CHECKED, JOBS, MAKERS, MODELS, ROWS, type Job, type Model } from '../data/models';
import { MODEL_LINKS } from '../data/model-links';
import { SITE } from '../data/site';
import { plain, understand } from './ask';
import { KINDS, MEDIA, kindOf, type Kind, type MediaModel } from './media';
import { makerName, picks, pts, ranking, sourcesOf, type Pick as Choice } from './models';
import { MODEL_LANGS, type Lang, type T } from './models-i18n';
import { tFor } from './models-i18n-tables';

export const LANGS = ['en', ...MODEL_LANGS] as const;
export const JOB_IDS = JOBS.map((j) => j.id) as [string, ...string[]];
export const KIND_IDS = KINDS.map((k) => k.id) as [Kind, ...Kind[]];
export const MAX = { results: 20, compare: 3, places: 5 } as const;

/** The terms each publisher sets for its numbers, read on 2026-12-28. `share`: whether they may leave through an open API with credit. */
export interface Terms { share: boolean; licence: string; url: string }
export const SHARING: Record<string, Terms> = {
  Arena: { share: true, licence: 'CC BY 4.0', url: 'https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset' },
  LiveBench: { share: true, licence: 'CC BY 4.0', url: 'https://github.com/LiveBench/LiveBench' },
  'Epoch AI': { share: true, licence: 'CC BY 4.0', url: 'https://epoch.ai/benchmarks/use-this-data' },
  CursorBench: { share: true, licence: 'CC BY 4.0, published by Epoch AI', url: 'https://epoch.ai/benchmarks/use-this-data' },
  FrontierSWE: { share: true, licence: 'CC BY 4.0, published by Epoch AI', url: 'https://epoch.ai/benchmarks/use-this-data' },
  /* no terms for the results were found, so its scores stay out, and so does every ranking it counts in */
  'Terminal-Bench': { share: false, licence: 'none stated', url: 'https://www.tbench.ai/' },
  /* redistribution needs its commercial licence */
  'Artificial Analysis': { share: false, licence: 'redistribution needs a commercial licence', url: 'https://artificialanalysis.ai/data-api' },
};
/** Publishers whose numbers may be passed on. The specs of the language models (_specs.txt) come from SPECS_BY. */
export type Allowed = (by: string) => boolean;
export const allowed: Allowed = (by) => SHARING[by]?.share === true;
export const SPECS_BY = 'Artificial Analysis';

/** no_data: nobody measured it. not_shareable: we have no permission to pass it on, or to say whether there is a value. */
export type Reason = 'no_data' | 'not_shareable';
export interface Missing { field: string; reason: Reason; source?: string; read_it_at?: string }
export interface Credit { name: string; url: string; licence: string }
export interface Place { job: string; job_name: string; rank: number; of: number; points: number; price: number; price_unit: string; url: string }
interface Specs { overall_score: number | null; average_task_usd: number | null; average_task_minutes: number | null; context_tokens: number | null; usd_per_million_tokens_in: number | null; usd_per_million_tokens_out: number | null; tokens_per_second: number | null; open_weights: boolean | null }
export interface Card { name: string; slug: string; kind: Kind; maker: string; retired_on: string | null; url: string }
export interface Full extends Card { maker_page: string | null; maker_prices: string | null; specs: Specs | null; places: Place[]; missing: Missing[] }
/** On every answer: when the data was checked, who measured it and what to cite. */
export interface Frame { checked_on: string; language: Lang; cite: string; sources: Credit[] }

type Any = { kind: 'language'; m: Model } | { kind: Exclude<Kind, 'language'>; m: MediaModel };
const ALL: Any[] = [...MODELS.map((m) => ({ kind: 'language' as const, m })), ...MEDIA.map((m) => ({ kind: m.kind, m }))];
const at = (t: T, path: string) => `${SITE.url}${t.path(path)}`;
const pageOf = (x: Any, t: T) => at(t, `/models/${x.m.slug}/`);
const jobUrl = (job: Job, t: T) => `${at(t, '/models/')}#${job.id}`;
const jobBy = (id: string) => JOBS.find((j) => j.id === id)!;

/** The publishers behind a ranking that do not let their numbers out. */
const closed = (job: Job, ok: Allowed) => [...new Set(sourcesOf(job).map((s) => s.by).filter((by) => !ok(by)))];
/** A ranking is one sum over all its lists, so it may be passed on only when every one of them may. We never count a second
 *  ranking without the closed ones: it would disagree with the page. */
export const rankShared = (job: Job, ok: Allowed = allowed) => !closed(job, ok).length;
const withheld = (field: string, job: Job, t: T, ok: Allowed): Missing => ({ field, reason: 'not_shareable', source: closed(job, ok).join(', '), read_it_at: jobUrl(job, t) });

/* one spelling for "GPT-6.3 Astra", "gpt 6.3 astra" and "gpt-6-3-astra" */
const same = (s: string) => plain(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** The model somebody names. Only an exact name counts: a version we do not have is not answered with its neighbour. */
export function find(name: string): Any | undefined {
  const q = same(name); if (!q) return undefined;
  return ALL.find((x) => same(x.m.slug) === q || same(x.m.name) === q) ?? ALL.find((x) => same(x.m.name).replace(/^(claude|gemini) /, '') === q);
}
/** Names close to one we do not have, for the error: the ones that share most of its words. */
export function near(name: string, limit = 3): string[] {
  const words = same(name).split(' ').filter(Boolean);
  return ALL.map((x) => { const own = same(x.m.name).split(' '); return { n: x.m.name, s: words.filter((w) => own.includes(w)).reduce((s, w) => s + (/\p{L}/u.test(w) ? 2 : 1), 0) }; })
    .filter((x) => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.n);
}

const card = (x: Any, t: T): Card => ({ name: x.m.name, slug: x.m.slug, kind: x.kind, maker: makerName(x.m.maker), retired_on: (x.kind === 'language' && x.m.retired) || null, url: pageOf(x, t) });

const jobsOfKind = (kind: Kind) => (kind === 'language' ? JOBS.filter((j) => !KINDS.some((k) => k.jobs.includes(j.id))) : kindOf(kind).jobs.map(jobBy));
function placesOf(x: Any, t: T, ok: Allowed): { places: Place[]; missing: Missing[] } {
  const places: Place[] = []; const missing: Missing[] = [];
  for (const job of jobsOfKind(x.kind)) {
    const field = `places.${job.id}`;
    /* before the ranking is opened: the answer must not say whether the model is in it */
    if (!rankShared(job, ok)) { missing.push(withheld(field, job, t, ok)); continue; }
    const board = ranking(job.id); const e = board.find((r) => r.name === x.m.name);
    if (!e) { missing.push({ field, reason: 'no_data' }); continue; }
    places.push({ job: job.id, job_name: t(job.name), rank: e.rank, of: board.length, points: pts(job, e), price: e.cost, price_unit: t(job.unit), url: jobUrl(job, t) });
  }
  return { places: places.sort((a, b) => a.rank - b.rank), missing };
}

const FIELDS: [keyof Specs, (m: Model) => number | boolean | undefined][] = [
  ['overall_score', (m) => m.index], ['average_task_usd', (m) => m.task], ['average_task_minutes', (m) => m.minutes], ['context_tokens', (m) => m.context],
  ['usd_per_million_tokens_in', (m) => m.priceIn], ['usd_per_million_tokens_out', (m) => m.priceOut], ['tokens_per_second', (m) => m.speed], ['open_weights', (m) => m.open],
];
function specsOf(x: Any, t: T, ok: Allowed): { specs: Specs | null; missing: Missing[] } {
  if (x.kind !== 'language') return { specs: null, missing: [] };
  const share = ok(SPECS_BY); const missing: Missing[] = [];
  const specs = Object.fromEntries(FIELDS.map(([field, of]) => {
    if (!share) { missing.push({ field: `specs.${field}`, reason: 'not_shareable', source: SPECS_BY, read_it_at: pageOf(x, t) }); return [field, null]; }
    const v = of(x.m) ?? null; if (v === null) missing.push({ field: `specs.${field}`, reason: 'no_data' });
    return [field, v];
  })) as unknown as Specs;
  return { specs, missing };
}
function full(x: Any, t: T, ok: Allowed): Full {
  const p = placesOf(x, t, ok); const s = specsOf(x, t, ok); const links = MODEL_LINKS[x.m.name];
  return { ...card(x, t), maker_page: links?.page ?? null, maker_prices: links?.pricing ?? null, specs: s.specs, places: p.places, missing: [...s.missing, ...p.missing] };
}

/** Who to credit for the rankings of these jobs, and for the specs when they are in the answer. */
function credits(jobs: Job[], specs: boolean): Credit[] {
  const by = new Map<string, Credit>(); const add = (name: string, url: string) => { if (!by.has(name)) by.set(name, { name, url, licence: SHARING[name]?.licence ?? 'none stated' }); };
  if (specs) add(SPECS_BY, 'https://artificialanalysis.ai/models');
  for (const j of jobs) for (const s of sourcesOf(j)) add(s.by, s.url);
  return [...by.values()];
}
const frame = (t: T, cite: string, sources: Credit[]): Frame => ({ checked_on: CHECKED, language: t.lang, cite, sources });
const jobsIn = (list: Full[]) => JOBS.filter((j) => list.some((m) => m.places.some((p) => p.job === j.id)));

export class NotFound extends Error {}
function need(name: string): Any {
  const x = find(name); if (x) return x;
  const close = near(name);
  throw new NotFound(`"${name.slice(0, 80)}" is not in the encyclopedia, so there is no data on it.${close.length ? ` Similar names that are: ${close.join(', ')}. They are different models: do not use their numbers for it.` : ''} Use search_models to see what is there.`);
}

export interface Search { query?: string; kind?: Kind; maker?: string; job?: string; limit?: number; language?: Lang }
/** Models by name, maker, kind or job. With a job they come in the order of its ranking. When that ranking may not be passed on, neither may the list of who is in it. */
export function searchModels(a: Search, ok: Allowed = allowed) {
  const t = tFor(a.language ?? 'en'); const job = a.job ? jobBy(a.job) : undefined; const missing: Missing[] = [];
  const words = same(a.query ?? '').split(' ').filter(Boolean); const maker = same(a.maker ?? '');
  let list = ALL.filter((x) => (!a.kind || x.kind === a.kind)
    && (!maker || [x.m.maker, makerName(x.m.maker), MAKERS[x.m.maker]?.app ?? ''].some((n) => same(n) === maker))
    && words.every((w) => same(`${x.m.name} ${makerName(x.m.maker)} ${MAKERS[x.m.maker]?.app ?? ''}`).split(' ').some((own) => own.startsWith(w))));
  if (job && !rankShared(job, ok)) { list = []; missing.push(withheld('models', job, t, ok)); }
  else if (job) {
    const board = ranking(job.id); const place = (x: Any) => board.findIndex((e) => e.name === x.m.name);
    list = list.filter((x) => place(x) >= 0).sort((x, y) => place(x) - place(y));
  }
  const limit = Math.min(a.limit ?? 10, MAX.results);
  return { ...frame(t, job ? jobUrl(job, t) : at(t, '/models/all/'), job && rankShared(job, ok) ? credits([job], false) : []), total: list.length, models: list.slice(0, limit).map((x) => card(x, t)), missing };
}

export function getModel(a: { model: string; language?: Lang }, ok: Allowed = allowed) {
  const t = tFor(a.language ?? 'en'); const x = need(a.model); const model = full(x, t, ok);
  return { ...frame(t, model.url, credits(jobsIn([model]), !!model.specs && ok(SPECS_BY))), model };
}

/** Two or three models of one kind. `leads`: in how many of the shared rankings each of them stands highest. A ranking that misses one of them has no leader. */
export function compareModels(a: { models: string[]; language?: Lang }, ok: Allowed = allowed) {
  const t = tFor(a.language ?? 'en'); const found = [...new Set(a.models.map(need))];
  if (found.length < 2) throw new NotFound('Name two or three different models.');
  if (new Set(found.map((x) => x.kind)).size > 1) throw new NotFound(`These are models of different kinds (${found.map((x) => `${x.m.name}: ${x.kind}`).join(', ')}), and no list ranks them together. Compare models of one kind.`);
  const models = found.map((x) => full(x, t, ok));
  const by_job = jobsOfKind(found[0].kind).filter((j) => rankShared(j, ok)).flatMap((j) => {
    const sides = models.map((m) => ({ name: m.name, place: m.places.find((p) => p.job === j.id) })); const known = sides.filter((s) => s.place);
    if (known.length < 2) return [];
    const top = Math.max(...known.map((s) => s.place!.points)); const first = known.filter((s) => s.place!.points === top);
    return [{ job: j.id, job_name: t(j.name), leader: known.length === sides.length && first.length === 1 ? first[0].name : null, points: Object.fromEntries(sides.map((s) => [s.name, s.place?.points ?? null])) }];
  });
  const cite = at(t, `/models/compare/?m=${found.map((x) => x.m.slug).join(',')}`);
  return { ...frame(t, cite, credits(jobsIn(models), found[0].kind === 'language' && ok(SPECS_BY))), models, by_job, leads: Object.fromEntries(models.map((m) => [m.name, by_job.filter((j) => j.leader === m.name).length])) };
}

export type Priority = Choice['role'];
export interface Advice { name: string; maker: string; role: Priority; points: number; price: number; price_unit: string; url: string }
/** One open list for a job whose full ranking cannot be passed on: its own order, not our advice. */
export interface OpenList { source: string; url: string; test: string; top: { name: string; score: number }[] }
/** The answer for one job, ready to say: one model to take, one that costs less, why, and where to read more. */
export interface JobAdvice { job: string; job_name: string; how_measured: string | null; url: string; answer: Advice | null; cheaper: (Advice & { times_cheaper: number }) | null; why: string | null; next_step: { do: string; url: string }; options: Advice[]; open_lists: OpenList[]; missing: Missing[] }
/** What to ask somebody who has not said enough. `fills`: the input of recommend_model the answer goes to. */
export interface Question { ask: string; fills: 'task' | 'priority' | 'makers'; choices: string[] }
export const QUESTIONS: Question[] = [
  { ask: 'What do you want to make or get done?', fills: 'task', choices: ['write marketing copy or articles', 'build a website or an app', 'make images or video', 'prepare a report or slides', 'something small and quick'] },
  { ask: 'What matters more: the best result or a low price?', fills: 'priority', choices: ['best', 'value', 'cheap'] },
  { ask: 'Do you already pay for ChatGPT, Claude, Gemini or Grok and want to stay with it?', fills: 'makers', choices: ['ChatGPT', 'Claude', 'Gemini', 'Grok', 'no'] },
];
/** Wishes no shareable list here measures. They are said back, so nobody takes the answer as if they had counted. */
export const NEEDS = ['privacy', 'speed', 'text_language'] as const;
export type Need = (typeof NEEDS)[number];
const NOT_COUNTED: Record<Need, string> = {
  privacy: 'Privacy was not counted. Which models have open weights, to run on your own servers, is on the page. Check the data terms of the maker too.',
  speed: 'Speed was not counted. The measured speed of a model is on its page.',
  text_language: 'The language of the text was not counted: no ranking here is split by language. Try the model on a sample in that language first.',
};
const round = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

/* "no" to the third question, also when the assistant hands it over in the language of the person */
const NO_MAKER = ['no', 'none', 'any', 'nie', 'nein', 'nej', 'nei', 'いいえ', 'لا'].map(same);
/** The makers somebody named, as ids. `undefined`: they named none, or said they have none. */
function makersOf(said: string[], t: T): { ids?: string[]; unknown: string[] } {
  const ids = new Set<string>(); const unknown: string[] = [];
  for (const m of said) {
    if (NO_MAKER.includes(same(m))) continue;
    /* the second try reads "ChatGPT Plus" the way the box on the page does */
    const id = Object.keys(MAKERS).find((k) => [k, MAKERS[k].name, MAKERS[k].app ?? ''].some((n) => same(n) === same(m))) ?? understand(m, t).makers[0];
    if (id) ids.add(id); else unknown.push(m);
  }
  return { ids: ids.size ? [...ids] : undefined, unknown };
}

const names = (rows: { 0: string; 1: number }[], low?: boolean) => {
  const seen = new Set<string>(); return [...rows].sort((a, b) => (low ? a[1] - b[1] : b[1] - a[1])).filter((r) => !seen.has(r[0]) && !!seen.add(r[0])).map((r) => ({ name: r[0], score: r[1] }));
};
export interface Wish { task?: string; job?: string; priority?: Priority; makers?: string[]; needs?: Need[]; language?: Lang }
/** The picks of the /models/ page for a task in somebody's own words, or for a job by its id. The task is always read, for the price and the makers in it; a field that is filled in wins over it. A task that says too little comes back as questions. */
export function recommendModel(a: Wish, ok: Allowed = allowed) {
  const t = tFor(a.language ?? 'en'); const read = understand(a.task ?? '', t); const said = a.makers?.length ? makersOf(a.makers, t) : undefined;
  if (said?.unknown.length && !said.ids) throw new NotFound(`No maker or app called ${said.unknown.map((m) => `"${m}"`).join(', ')} is in the encyclopedia, so there is nothing to pick from. The ones that are: ${Object.entries(MAKERS).filter(([id]) => ALL.some((x) => x.m.maker === id)).map(([, m]) => m.name).join(', ')}. Leave makers out to choose from all of them.`);
  const not_counted = [...(a.needs ?? []).map((n) => NOT_COUNTED[n]), ...(said?.unknown ?? []).map((m) => `"${m}" was not counted: no maker or app of that name is in the encyclopedia.`)];
  /* "write the copy for my landing page" names a page, but the words are the task, so they come first */
  const written = (j: Job) => ['copy', 'articles', 'stories'].includes(j.id);
  const found = a.job ? [jobBy(a.job)] : read.jobs;
  const jobs = found.some(written) && found.some((j) => j.id === 'frontend') ? [...found.filter(written), ...found.filter((j) => !written(j))] : found;
  if (!jobs.length) {
    const known = (q: Question) => (q.fills === 'priority' && (a.priority || read.lead)) || (q.fills === 'makers' && (said || read.makers.length));
    return { ...frame(t, at(t, '/models/'), []), status: 'ask_first' as const, questions: QUESTIONS.filter((q) => !known(q)), jobs: [] as JobAdvice[], ranked_jobs: JOBS.map((j) => ({ job: j.id, job_name: t(j.name) })), not_counted };
  }
  const makers = said ? said.ids : read.makers.length ? read.makers : undefined;
  const out: JobAdvice[] = jobs.map((job) => {
    /* the description belongs to the main list, so it stays out when that list does */
    const base = { job: job.id, job_name: t(job.name), how_measured: rankShared(job, ok) ? t(job.test) : null, url: jobUrl(job, t) };
    if (!rankShared(job, ok)) {
      const lists = [{ by: job.source, url: job.url, test: job.test, rows: ROWS[job.id] ?? [], low: false }, ...BOARDS.filter((b) => b.job === job.id)];
      const open_lists = lists.filter((b) => ok(b.by)).map((b) => ({ source: b.by, url: b.url, test: t(b.test), top: names(b.rows, b.low).filter((r) => { const m = MODELS.find((x) => x.name === r.name); return !m?.retired && (!makers || (!!m && makers.includes(m.maker))); }).slice(0, MAX.places) })).filter((l) => l.top.length);
      return { ...base, answer: null, cheaper: null, why: null, next_step: { do: 'Open the page to see the full ranking, the pick and what a task costs.', url: base.url }, options: [], open_lists, missing: [withheld('answer', job, t, ok)] };
    }
    const options = picks(job, makers, t).map((p): Advice => ({ name: p.name, maker: makerName(p.maker), role: p.role, points: p.pts, price: p.cost, price_unit: t(job.unit), url: at(t, `/models/${ALL.find((x) => x.m.name === p.name)!.m.slug}/`) }));
    const want = a.priority ?? read.lead ?? job.lead ?? 'best';
    const answer = options.find((o) => o.role === want) ?? (want === 'cheap' ? options.find((o) => o.role === 'value') : undefined) ?? options[0] ?? null;
    /* one alternative that costs less: the value pick before the cheapest one, which gives up more of the result */
    const less = answer && options.filter((o) => o.name !== answer.name && o.price < answer.price).sort((x, y) => y.points - x.points)[0];
    const cheaper = answer && less ? { ...less, times_cheaper: round(answer.price / less.price) } : null;
    const best = options.find((o) => o.role === 'best');
    const why = !answer || !best ? null : answer === best ? `It has the best result ${makers ? 'among these makers' : 'in the ranking'}: ${answer.points} of 100 points.`
      : `It has ${answer.points} of 100 points and costs ${round(best.price / answer.price)} times less than ${best.name}, which has the best result (${best.points}).`;
    return { ...base, answer, cheaper, why, options, open_lists: [], missing: answer ? [] : [{ field: 'answer', reason: 'no_data' as const }],
      next_step: answer ? { do: `See what ${answer.name} is good at and where it is weak.`, url: answer.url } : { do: 'Open the page to see the models that are ranked for this.', url: base.url } };
  });
  const shared = jobs.filter((j) => rankShared(j, ok)); const lists = out.flatMap((o) => o.open_lists.map((l) => ({ name: l.source, url: l.url, licence: SHARING[l.source].licence })));
  const sources = [...credits(shared, false), ...lists].filter((c, i, all) => all.findIndex((x) => x.name === c.name) === i);
  return { ...frame(t, out[0].url, sources), status: 'answered' as const, questions: [] as Question[], jobs: out, not_counted };
}
/** The rows behind a job, for the tests. */
export const rowsOf = (job: string) => ROWS[job] ?? [];
