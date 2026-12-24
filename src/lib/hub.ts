// The numbers of /models/: the job board at the top and the sections under it. All of them come from the data, so a new
// score rewrites the page.
import { JOBS, MODELS, type Job, type Model } from '../data/models';
import { TEXT_JOBS } from './grid';
import { MEDIA, pageOf } from './media';
import { allLists, publishers } from './method';
import { LEVEL, leadOf, picks, pts, ranking, type Pick } from './models';
import { EN, _, type T } from './models-i18n';

export const COUNT = MODELS.length + MEDIA.length;
export const LISTS = allLists().length;
export const PUBLISHERS = publishers().map((p) => p.by);

export interface Row { job: Job; lead: Pick }
export const jobRows = (t: T = EN): Row[] => JOBS.map((job) => ({ job, lead: leadOf(job, undefined, undefined, t)! }));

/** One pick of a job as the board shows it. `said`: its points in words. `price`: with the unit on the best one. */
export interface Fact { label: string; name: string; maker: string; href?: string; pts: number; said: string; price: string }
/** A job on the board: its name inside the heading, the model with the best result, and the two or three picks. */
export interface Wire { id: string; name: string; say: string; model: string; maker: string; facts: Fact[] }

/** The job as the heading says it. A phrase of its own for each job, because a language with cases bends the name ("Do finansów"). */
const FOR: Record<string, string> = {
  images: _('For images'),
  ads: _('For ads'),
  video: _('For video'),
  voice: _('For voice'),
  copy: _('For marketing copy'),
  articles: _('For articles'),
  stories: _('For books and stories'),
  research: _('For facts'),
  slides: _('For slides'),
  finance: _('For finance'),
  reports: _('For reports'),
  automation: _('For automations'),
  quick: _('For quick tasks'),
  frontend: _('For front end'),
  backend: _('For back end'),
};
/** "For slides use Gemini Helium" in the order of the language, cut where the job and the model go. */
export const HEAD = _('{job} use {model}');
export const headOf = (t: T = EN) => t(HEAD).split(/(\{job\}|\{model\})/).filter(Boolean);

export function wires(t: T = EN): Wire[] {
  return JOBS.map((job) => {
    const all = picks(job, undefined, t); const [best] = all;
    const facts = all.map((p): Fact => { const slug = pageOf(p.name); return { label: p.label, name: p.title, maker: p.maker, href: slug && t.path(`/models/${slug}/`), pts: p.pts, said: t('{n} of 100', { n: p.pts }), price: p === best ? t('{amount} {unit}', { amount: p.amount, unit: t(job.unit) }) : p.amount }; });
    return { id: job.id, name: t(job.name), say: t(FOR[job.id]), model: best.name, maker: best.maker, facts };
  });
}

/** The makers of the best models in the order that crosses the fewest lines of the board, and keeps each maker near its jobs. */
export function makersOf(all: Wire[]): string[] {
  const ids = [...new Set(all.map((w) => w.maker))]; if (ids.length > 7) return ids;
  const orders = (rest: string[]): string[][] => (rest.length < 2 ? [rest] : rest.flatMap((x, i) => orders([...rest.slice(0, i), ...rest.slice(i + 1)]).map((o) => [x, ...o])));
  const cost = (o: string[]) => { const at = all.map((w) => o.indexOf(w.maker)); let crossed = 0; let far = 0;
    at.forEach((a, i) => { far += Math.abs((i + 0.5) / at.length - (a + 0.5) / o.length); for (let k = i + 1; k < at.length; k++) if (a > at[k]) crossed++; });
    return crossed * 100 + far; };
  return orders(ids).map((o) => ({ o, c: cost(o) })).sort((x, y) => x.c - y.c)[0].o;
}

/** The two to set side by side: the strongest model, and the strongest one of another maker. A gap of LEVEL points or less is nobody's job. */
export function duel(): { a: Model; b: Model; won: [number, number]; even: number; jobs: { id: string; r: -1 | 0 | 1 }[] } {
  const ranked = MODELS.filter((m) => m.index !== undefined && !m.retired).sort((x, y) => y.index! - x.index!);
  const a = ranked[0]; const b = ranked.find((m) => m.maker !== a.maker)!; const won: [number, number] = [0, 0]; let even = 0; const jobs: { id: string; r: -1 | 0 | 1 }[] = [];
  for (const job of TEXT_JOBS) {
    const board = ranking(job.id); const x = board.find((e) => e.name === a.name); const y = board.find((e) => e.name === b.name); if (!x || !y) continue;
    const d = pts(job, x) - pts(job, y); const r = d > LEVEL ? 1 : d < -LEVEL ? -1 : 0; if (r > 0) won[0]++; else if (r < 0) won[1]++; else even++; jobs.push({ id: job.id, r });
  }
  return { a, b, won, even, jobs };
}
