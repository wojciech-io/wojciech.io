// The numbers of the story on /models/. All of them come from the data, so a new score rewrites the page.
import { JOBS, MODELS, type Job } from '../data/models';
import { MEDIA, jobOf } from './media';
import { allLists, publishers } from './method';
import { leadOf, picks, type Pick } from './models';
import { EN, type T } from './models-i18n';

export const COUNT = MODELS.length + MEDIA.length;
/** How many different models come first in at least one job. */
export const WINNERS = new Set(JOBS.map((j) => picks(j)[0].name)).size;
export const LISTS = allLists().length;
export const PUBLISHERS = publishers().map((p) => p.by);

export interface Row { job: Job; lead: Pick }
export const jobRows = (t: T = EN): Row[] => JOBS.map((job) => ({ job, lead: leadOf(job, undefined, undefined, t)! }));

/** The report: what the best one costs, and how many of the value pick the same money buys. */
export function bill(t: T = EN): { best: Pick; value: Pick; many: number } {
  const [best, value] = picks(jobOf('reports'), undefined, t);
  return { best, value, many: Math.floor(best.cost / value.cost) };
}
