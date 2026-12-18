// The big table: which model is good for which job, shown as marks. One rule gives every mark and none is typed by hand.
import { JOBS, type Job, type Model } from '../data/models';
import { LEVEL, makerName, money, pts, ranking } from './models';

/** The jobs done in words and code. Images, video and voice have models of their own. */
export const TEXT_JOBS: Job[] = JOBS.filter((j) => !['images', 'ads', 'video', 'voice'].includes(j.id));
export const JOB_GROUPS = [...new Set(TEXT_JOBS.map((j) => j.group))];

export type Grade = 'best' | 'strong' | 'fair' | 'weak';
/** Points of 100, where 100 is as good as the best model on that list. A gap of 2 points is not a win, so 98 is level with the top. */
export const STRONG = 90; export const FAIR = 75;
export const gradeOf = (p: number): Grade => (p >= 100 - LEVEL ? 'best' : p >= STRONG ? 'strong' : p >= FAIR ? 'fair' : 'weak');
export const GRADES: { id: Grade; name: string; range: string; rule: string }[] = [
  { id: 'best', name: 'Best', range: `${100 - LEVEL} to 100`, rule: `${100 - LEVEL} points or more, level with the top of the list` },
  { id: 'strong', name: 'Strong', range: `${STRONG} to ${99 - LEVEL}`, rule: `${STRONG} points or more` },
  { id: 'fair', name: 'Fair', range: `${FAIR} to ${STRONG - 1}`, rule: `${FAIR} points or more` },
  { id: 'weak', name: 'Weak', range: `under ${FAIR}`, rule: `Under ${FAIR} points` },
];
const NAME = Object.fromEntries(GRADES.map((g) => [g.id, g.name])) as Record<Grade, string>;

const BOARDS = new Map(TEXT_JOBS.map((j) => [j.id, ranking(j.id)]));
export interface Spot { pts: number; rank: number; of: number; grade: Grade }
/** Where a model stands on the list for one job. Nothing when it is not on that list. */
export function spotOf(job: Job, name: string): Spot | undefined {
  const board = BOARDS.get(job.id) ?? ranking(job.id); const e = board.find((x) => x.name === name); if (!e) return undefined;
  const p = pts(job, e); return { pts: p, rank: e.rank, of: board.length, grade: gradeOf(p) };
}
/** The jobs a model is best or strong at, and the ones it is listed for. */
export function strongIn(name: string): { strong: Job[]; listed: Job[] } {
  const listed = TEXT_JOBS.filter((j) => spotOf(j, name));
  return { listed, strong: listed.filter((j) => ['best', 'strong'].includes(spotOf(j, name)!.grade)) };
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.8l4.1 4.1 8.9-9.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
/** One mark: a check for best and strong, a ring for fair, a dash for weak. `on` puts it on lime. */
export const markOf = (grade: Grade, on = false) => `<i class="gx__k is-${grade}${on ? ' is-on' : ''}" aria-hidden="true">${grade === 'best' || grade === 'strong' ? CHECK : ''}</i>`;

export interface GridOpts {
  icon: (id: string) => string; key: (m: Model, i: number) => string;
  /** Next to each other: lime goes to the best of these, not to the best on the list. */
  wins?: (job: Job, i: number) => boolean; won?: number[]; of?: number; take?: number;
  /** The whole list: a box to tick for the comparison, and columns to sort by. */
  tick?: boolean; sort?: boolean;
}
/** The table as markup: a model in every line, a job in every column. */
export function grid(models: Model[], o: GridOpts): string {
  const head = (id: string, inner: string) => (o.sort ? `<button type="button" data-sort="${id}">${inner}</button>` : `<span class="gx__h">${inner}</span>`);
  const groups = JOB_GROUPS.map((g) => `<th scope="colgroup" colspan="${TEXT_JOBS.filter((j) => j.group === g).length}" data-g="${g}"><span>${g}</span></th>`).join('');
    const top = `<tr class="gx__g"><td></td>${groups}${o.won ? '' : '<td class="gx__n gx__s"></td>'}<td class="gx__n"></td></tr><tr><th scope="col" class="gx__0">${head('index', '<span>Model</span>')}</th>${TEXT_JOBS.map((j) => `<th scope="col" data-g="${j.group}" data-j="${j.id}">${head(j.id, `${o.icon(j.id)}<span>${esc(j.name)}</span>`)}</th>`).join('')}${o.won ? `<th scope="col" class="gx__n">${head('won', '<span>Jobs won</span>')}</th>` : `<th scope="col" class="gx__n gx__s">${head('strong', '<span>Strong in</span>')}</th><th scope="col" class="gx__n">${head('task', '<span>One task</span>')}</th>`}</tr>`;
  const rows = models.map((m, i) => {
    const cells = TEXT_JOBS.map((j) => {
      const s = spotOf(j, m.name); const at = `data-g="${j.group}" data-j="${j.id}"`;
      if (!s) return `<td ${at} class="is-none" data-p="-1" data-say="${esc(`${j.name}: ${m.name} is not on this list.`)}"><span class="sr-only">Not on this list</span></td>`;
      const on = o.wins ? o.wins(j, i) : s.grade === 'best';
      return `<td ${at} data-p="${s.pts}" data-say="${esc(`${j.name}: ${m.name} has ${s.pts} of 100, number ${s.rank} of ${s.of}. Source: ${j.source}.`)}">${markOf(s.grade, on)}<b aria-hidden="true">${s.pts}</b><span class="sr-only">${NAME[s.grade]}, ${s.pts} of 100${on && o.wins ? ', the best of these' : ''}</span></td>`;
    }).join('');
    const { strong, listed } = strongIn(m.name);
    const end = o.won ? `<td class="gx__n"><b>${o.won[i]}</b><small>of ${o.of ?? TEXT_JOBS.length}</small></td>`
      : `<td class="gx__n gx__s" data-p="${strong.length}"><b>${strong.length}</b><small>of ${listed.length}</small></td><td class="gx__n" data-p="${m.task ?? ''}">${m.task ? `<b>${money(m.task)}</b>` : '<span class="sr-only">No price</span>'}</td>`;
    return `<tr data-m="${m.slug}" data-maker="${m.maker}" data-i="${m.index ?? -1}"${m.open ? ' data-open' : ''}${i === o.take ? ' class="is-take"' : ''}><th scope="row"><div class="gx__m">${o.tick ? `<label class="gx__t"><input type="checkbox" value="${m.slug}" data-tick><span class="sr-only">Compare ${esc(m.name)}</span></label>` : ''}${o.key(m, i)}<a href="/models/${m.slug}/"><b>${esc(m.name)}</b><small>${esc(makerName(m.maker))}${m.open ? ', open weights' : ''}</small></a></div></th>${cells}${end}</tr>`;
  }).join('');
  return `<thead>${top}</thead><tbody>${rows}</tbody>`;
}
