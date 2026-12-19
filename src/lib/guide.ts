// Between a question and the answer on /models/: how good it has to be and what somebody already pays for.
// Every step shows what it would give before it is chosen, from the same picks as the rest of the page.
import { MAKERS, type Job } from '../data/models';
import { leadOf, makerName, picks, ranking, type Pick } from './models';

/** The makers people already have a plan with. */
export const PLANS = ['anthropic', 'openai', 'google', 'xai'];
export const planName = (maker: string) => MAKERS[maker]?.app ?? MAKERS[maker]?.name ?? maker;
export const STOP: Record<Pick['role'], string> = { cheap: 'Lowest price', value: 'Best value', best: 'Best result' };

/** The stops of the slider, the cheapest first. */
export const stops = (job: Job, makers?: string[]): Pick[] => [...picks(job, makers)].reverse();

const behind = (n: number) => (n > 0 ? `${n} ${n === 1 ? 'point' : 'points'} behind` : 'just as good');
/** What somebody gives up, or could save, at this stop. */
export function tradeoff(p: Pick, all: Pick[], makers?: string[]): string {
  const best = all.find((x) => x.role === 'best') ?? all[0]; const next = all.find((x) => x.role === 'value');
  if (p.role !== 'best') return `${p.saves || 'Cheaper'} than the best ${makers ? `from ${makers.map(makerName).join(' and ')}` : 'one'} and ${behind(best.pts - p.pts)}.`;
  return next ? `${next.title} is ${next.saves || 'cheaper'} and ${behind(p.pts - next.pts)}.` : 'Nothing cheaper holds up for this job.';
}

/** The numbers behind the answer, in one or two sentences. */
export function why(job: Job, p: Pick, makers?: string[]): string {
  const all = picks(job, makers); const free = leadOf(job, p.role); const out: string[] = [];
  if (p.role !== 'best') out.push(tradeoff(p, all, makers));
  else if (makers) out.push(`The best one ${makers.map(planName).join(' and ')} has for this job.`);
  else out.push(`First of ${ranking(job.id).length} models for this job.`, ...(job.kind === 'share' ? [`Even so, it ${p.about.charAt(0).toLowerCase()}${p.about.slice(1)}.`] : []));
  if (makers && free && free.name !== p.name) out.push(`Without that plan I would take ${free.name}.`);
  return out.join(' ');
}
