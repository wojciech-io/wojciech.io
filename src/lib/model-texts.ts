// The longer texts of the model pages: what to use a model for, when to take another one, and how to choose for a job.
// They were drafted with Gemini 4 Carbon from the data of 20 December 2026, in English and Polish. The numbers inside
// them do not move with the Saturday refresh, so every piece is checked here against the data of today: a piece with a
// price, a place or a speed that is no longer true is left out of the page until someone rewrites it.
import DATA from '../data/model-texts.json';
import { MODELS, type Model } from '../data/models';
import { about } from './model-about';
import { jobsOf, money, tokens } from './models';
import type { Lang } from './models-i18n';

interface Piece { title: string; text: string; prompt?: string }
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
    m.minutes && Math.round(m.minutes), ...jobsOf(m.name).flatMap((j) => [j.rank, j.of]), what, good, bad];
  return said.filter(Boolean).flatMap((x) => numbersIn(String(x)));
}
/** Whether a text still agrees with the data of the models it speaks about. */
export function holds(text: string, models: Model[]): boolean {
  const known = new Set(models.flatMap(numbersOf)); const place = new Set(models.flatMap(places));
  const said = [...NAMES.reduce((x, n) => x.replaceAll(n, ''), text).matchAll(/(\d+) (?:of|z|ze|na) (\d+)\b/g)].filter((p) => p[2] !== '100');
  return numbersIn(text).every((n) => known.has(n)) && said.every((p) => place.has(`${p[1]}/${p[2]}`));
}

const in2 = <V,>(x: { en: V; pl: V } | undefined, lang: Lang): V | undefined => (lang === 'en' || lang === 'pl' ? x?.[lang] : undefined);

/** What a page says about a model in this language: only the pieces that are still true. Undefined where there is no text. */
export function modelText(m: Model, lang: Lang): (Partial<Pick<ModelText, 'lead' | 'meta' | 'instead'>> & Pick<ModelText, 'use' | 'skip' | 'faq'>) | undefined {
  const x = in2((DATA.models as Record<string, { en: ModelText; pl: ModelText }>)[m.slug], lang); if (!x) return undefined;
  const ok = (s: string) => holds(s, [m, ...MODELS.filter((o) => s.includes(o.name))]); const other = MODELS.find((o) => o.name === x.instead?.model && !o.retired);
  return {
    ...(ok(x.lead) && { lead: x.lead }), ...(ok(x.meta) && { meta: x.meta }),
    ...(x.instead && other && holds(x.instead.text, [m, other]) && { instead: x.instead }),
    use: x.use.filter((p) => ok(p.text)), skip: x.skip.filter((p) => ok(p.text)), faq: x.faq.filter((f) => ok(f.q) && ok(f.a)),
  };
}
/** How to choose a model for a job. These texts have no numbers from the data. */
export const jobText = (id: string, lang: Lang): JobText | undefined => in2((DATA.jobs as Record<string, { en: JobText; pl: JobText }>)[id], lang);
