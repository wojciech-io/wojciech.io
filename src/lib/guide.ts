// Between a question and the answer on /models/: how good it has to be and what somebody already pays for.
// Every step shows what it would give before it is chosen, from the same picks as the rest of the page.
import { MAKERS, type Job } from '../data/models';
import { leadOf, makerName, picks, ranking, type Pick } from './models';
import { EN, _, type T } from './models-i18n';

/** The makers people already have a plan with. */
export const PLANS = ['anthropic', 'openai', 'google', 'xai'];
export const planName = (maker: string) => MAKERS[maker]?.app ?? MAKERS[maker]?.name ?? maker;
export const STOP: Record<Pick['role'], string> = { cheap: _('Lowest price'), value: _('Best value'), best: _('Best result') };

/** The stops of the slider, the cheapest first. */
export const stops = (job: Job, makers?: string[], t: T = EN): Pick[] => [...picks(job, makers, t)].reverse();

const behind = (n: number, t: T) => (n > 0 ? t.n(n, '{n} point behind', '{n} points behind') : t('just as good'));
/** What somebody gives up, or could save, at this stop. */
export function tradeoff(p: Pick, all: Pick[], makers?: string[], t: T = EN): string {
  const best = all.find((x) => x.role === 'best') ?? all[0]; const next = all.find((x) => x.role === 'value');
  if (p.role !== 'best') {
    const vars = { saves: p.saves || t('Cheaper'), behind: behind(best.pts - p.pts, t) };
    return makers ? t('{saves} than the best from {makers} and {behind}.', { ...vars, makers: t.list(makers.map(makerName)) }) : t('{saves} than the best one and {behind}.', vars);
  }
  return next ? t('{name} is {saves} and {behind}.', { name: next.title, saves: next.saves || t('cheaper'), behind: behind(p.pts - next.pts, t) }) : t('Nothing cheaper holds up for this job.');
}

/** The numbers behind the answer, in one or two sentences. */
export function why(job: Job, p: Pick, makers?: string[], t: T = EN): string {
  const all = picks(job, makers, t); const free = leadOf(job, p.role, undefined, t); const out: string[] = [];
  if (p.role !== 'best') out.push(tradeoff(p, all, makers, t));
  else if (makers) out.push(t('The best one {plans} has for this job.', { plans: t.list(makers.map(planName)) }));
  else out.push(t('First of {n} models for this job.', { n: ranking(job.id).length }), ...(job.kind === 'share' ? [t('Even so, it {about}.', { about: `${p.about.charAt(0).toLowerCase()}${p.about.slice(1)}` })] : []));
  if (makers && free && free.name !== p.name) out.push(t('Without that plan I would take {name}.', { name: free.name }));
  return out.join(' ');
}
