// The longer texts of the model pages: what to use a model for, when to take another one, and how to choose for a job.
// They were drafted with Gemini 4 Carbon in English and Polish; another language shows as soon as the data file has it. A number in them is never typed: the text names the value
// ({task}, {rank:copy}, {gpt-6-3-astra.minutes}) and the page takes it from the data when the site is built, so the Saturday
// refresh moves it by itself. A word that claims more than a number (last, first, cheaper, "seven models rank ahead") carries
// its proof as a marker, {?rank:copy=of:copy}, and a text whose proof no longer holds is left out of the page until
// someone rewrites it. The syntax is in model-slots.ts, the routine in docs/models-weekly-refresh.md.
import DATA from '../data/model-texts.json';
import { MODELS, type Model } from '../data/models';
import { about } from './model-about';
import { jobsOf, money, tokens } from './models';
import type { Lang } from './models-i18n';
import { fill, typed, type Filled } from './model-slots';

/** A tip is one sentence on how to ask: it stands under the prompt of a use and leaves alone when it no longer holds. */
interface Piece { title: string; text: string; prompt?: string; tip?: string }
export interface ModelText { lead: string; use: Piece[]; skip: Piece[]; instead?: { model: string; text: string }; faq: { q: string; a: string }[]; meta: string }
export interface JobText { choose: string; checks: string[]; prompts: string[]; meta: string }

const NAMES = MODELS.map((m) => m.name).sort((a, b) => b.length - a.length);
/** The numbers of a text, without the ones that belong to the name of a model. */
export const numbersIn = (s: string): string[] => NAMES.reduce((x, n) => x.replaceAll(n, ''), s).match(/\d+(?:[.,]\d+)?[MK]?/g) ?? [];
const places = (m: Model) => jobsOf(m.name).map((j) => `${j.rank}/${j.of}`);

/** Every number that is true of a model today, as the pages write it. */
function numbersOf(m: Model): string[] {
  const { what, good, bad } = about(m);
  const said = [m.priceIn !== undefined && money(m.priceIn), m.priceOut !== undefined && money(m.priceOut), m.context && tokens(m.context), m.speed, m.index, m.task && money(m.task),
    m.minutes && Math.round(m.minutes), m.retired?.split('-').join(' '), ...jobsOf(m.name).flatMap((j) => [j.rank, j.of]), what, good, bad];
  return said.filter(Boolean).flatMap((x) => numbersIn(String(x)));
}
/** Whether a text still agrees with the data of the models it speaks about. */
export function holds(text: string, models: Model[]): boolean {
  const known = new Set(models.flatMap(numbersOf)); const place = new Set(models.flatMap(places));
  const said = [...NAMES.reduce((x, n) => x.replaceAll(n, ''), text).matchAll(/(\d+) (?:of|z|ze|na) (\d+)\b/g)].filter((p) => p[2] !== '100');
  return numbersIn(text).every((n) => known.has(n)) && said.every((p) => place.has(`${p[1]}/${p[2]}`));
}

/** A text by language. English and Polish are always there, the others come in through scripts/i18n/import-model-texts.mjs. */
type ByLang<V> = { en: V; pl: V } & Partial<Record<Lang, V>>;
const TEXTS = DATA as unknown as { models: Record<string, ByLang<ModelText>>; jobs: Record<string, ByLang<JobText>> };

/** A text of the data file with today's values in it. No text, and the reason, when a number typed by hand is no longer true, a value is missing or a claim does not hold. */
export function say(template: string, m: Model, also: Model[] = [], lang?: string): Filled {
  const models = [m, ...also, ...MODELS.filter((o) => o !== m && !also.includes(o) && template.includes(o.name))];
  if (!holds(typed(template), models)) return { why: 'a number typed by hand is not true today' };
  return fill(template, m, lang);
}

/** What a page says about a model in this language: only the pieces that are still true. Undefined where there is no text. */
export function modelText(m: Model, lang: Lang): (Partial<Pick<ModelText, 'lead' | 'meta' | 'instead'>> & Pick<ModelText, 'use' | 'skip' | 'faq'>) | undefined {
  const x = TEXTS.models[m.slug]?.[lang]; if (!x) return undefined;
  const one = (s: string) => say(s, m, [], lang).text; const other = MODELS.find((o) => o.name === x.instead?.model && !o.retired);
  const piece = ({ tip, ...p }: Piece) => { const text = one(p.text); const said = tip === undefined ? undefined : one(tip); return text === undefined ? [] : [{ ...p, text, ...(said !== undefined && { tip: said }) }]; };
  const lead = one(x.lead); const meta = one(x.meta); const instead = x.instead && other ? say(x.instead.text, m, [other], lang).text : undefined;
  return {
    ...(lead !== undefined && { lead }), ...(meta !== undefined && { meta }), ...(instead !== undefined && { instead: { model: x.instead!.model, text: instead } }),
    use: x.use.flatMap(piece), skip: x.skip.flatMap(piece),
    faq: x.faq.flatMap((f) => { const q = one(f.q); const a = one(f.a); return q !== undefined && a !== undefined ? [{ q, a }] : []; }),
  };
}
/** How to choose a model for a job. These texts have no numbers from the data. */
export const jobText = (id: string, lang: Lang): JobText | undefined => TEXTS.jobs[id]?.[lang];

/** Every text of a model that is on sale and is left out of its page today, with the reason: for the Saturday pull request. */
export function leftOut(): { model: string; lang: Lang; part: string; why: string }[] {
  const out: { model: string; lang: Lang; part: string; why: string }[] = [];
  for (const m of MODELS) {
    const d = TEXTS.models[m.slug]; if (!d || m.retired) continue;
    for (const [lang, x] of Object.entries(d) as [Lang, ModelText][]) {
      const other = MODELS.find((o) => o.name === x.instead?.model && !o.retired);
      const check = (part: string, text: string, also: Model[] = []) => { const r = say(text, m, also, lang); if (r.why) out.push({ model: m.slug, lang, part, why: r.why }); };
      check('lead', x.lead); check('meta', x.meta); if (x.instead) other ? check('instead', x.instead.text, [other]) : out.push({ model: m.slug, lang, part: 'instead', why: `${x.instead.model} is not offered` });
      x.use.forEach((p, i) => { check(`use ${i + 1}`, p.text); if (p.tip) check(`use ${i + 1} tip`, p.tip); }); x.skip.forEach((p, i) => check(`skip ${i + 1}`, p.text));
      x.faq.forEach((f, i) => { check(`faq ${i + 1} question`, f.q); check(`faq ${i + 1} answer`, f.a); });
    }
  }
  return out;
}
