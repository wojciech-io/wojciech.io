// The big table: which model is good for which job, shown as marks. One rule gives every mark and none is typed by hand.
import { JOBS, type Job, type Model } from '../data/models';
import { LEVEL, makerName, money, pts, ranking } from './models';
import { EN, _, type T } from './models-i18n';

/** The jobs done in words and code. Images, video and voice have models of their own. */
export const TEXT_JOBS: Job[] = JOBS.filter((j) => !['images', 'ads', 'video', 'voice'].includes(j.id));
export const JOB_GROUPS = [...new Set(TEXT_JOBS.map((j) => j.group))];

export type Grade = 'best' | 'strong' | 'fair' | 'weak';
/** Points of 100, where 100 is as good as the best model on that list. A gap of 2 points is not a win, so 98 is level with the top. */
export const STRONG = 90; export const FAIR = 75;
export const gradeOf = (p: number): Grade => (p >= 100 - LEVEL ? 'best' : p >= STRONG ? 'strong' : p >= FAIR ? 'fair' : 'weak');
/** The four marks and what earns each, in a language. */
export const gradesOf = (t: T = EN): { id: Grade; name: string; range: string; rule: string }[] => [
  { id: 'best', name: t('Best'), range: t('{a} to {b}', { a: 100 - LEVEL, b: 100 }), rule: t('{n} points or more, level with the top of the list', { n: 100 - LEVEL }) },
  { id: 'strong', name: t('Strong'), range: t('{a} to {b}', { a: STRONG, b: 99 - LEVEL }), rule: t('{n} points or more', { n: STRONG }) },
  { id: 'fair', name: t('Fair'), range: t('{a} to {b}', { a: FAIR, b: STRONG - 1 }), rule: t('{n} points or more', { n: FAIR }) },
  { id: 'weak', name: t('Weak'), range: t('under {n}', { n: FAIR }), rule: t('Under {n} points', { n: FAIR }) },
];
export const GRADES = gradesOf();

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
/** Where a long job name may break: eleven columns leave room for about ten letters. A dot marks the place. */
const BREAKS = ['Markeds.førings.tekst', 'Marketing.text', 'marketin.gowe', 'Automati.sierungen', 'Automati.seringer', 'Automaty.zacje', 'Automati.zaciones', 'Präsen.tationen', 'Præsen.tationer',
  'Presen.tasjoner', 'Presen.taciones', 'Presen.tazioni', 'fortæl.linger', 'fortel.linger', 'Schnell.aufgaben', 'マーケ.ティング.コピー', 'フロント.エンド', 'バック.エンド'].map((w) => [w.replaceAll('.', ''), w] as const);
/** A job name for a narrow column: a hidden hyphen, in Japanese a break without one. */
export const narrow = (name: string): string => BREAKS.reduce((t, [whole, w]) => t.replace(whole, w.replaceAll('.', /[a-z]/i.test(w) ? '\u00AD' : '\u200B')), name);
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
export function grid(models: Model[], o: GridOpts, t: T = EN): string {
  const NAME = Object.fromEntries(gradesOf(t).map((g) => [g.id, g.name])) as Record<Grade, string>;
  const head = (id: string, inner: string) => (o.sort ? `<button type="button" data-sort="${id}">${inner}</button>` : `<span class="gx__h">${inner}</span>`);
  const groups = JOB_GROUPS.map((g) => `<th scope="colgroup" colspan="${TEXT_JOBS.filter((j) => j.group === g).length}" data-g="${g}"><span>${esc(t(g))}</span></th>`).join('');
    const top = `<tr class="gx__g"><td></td>${groups}${o.won ? '' : '<td class="gx__n gx__s"></td>'}<td class="gx__n"></td></tr><tr><th scope="col" class="gx__0">${head('index', `<span>${esc(t('Model'))}</span>`)}</th>${TEXT_JOBS.map((j) => `<th scope="col" data-g="${j.group}" data-j="${j.id}">${head(j.id, `${o.icon(j.id)}<span>${esc(narrow(t(j.name)))}</span>`)}</th>`).join('')}${o.won ? `<th scope="col" class="gx__n">${head('won', `<span>${esc(t('Jobs won'))}</span>`)}</th>` : `<th scope="col" class="gx__n gx__s">${head('strong', `<span>${esc(t('Strong in'))}</span>`)}</th><th scope="col" class="gx__n">${head('task', `<span>${esc(t('One task'))}</span>`)}</th>`}</tr>`;
  const rows = models.map((m, i) => {
    const cells = TEXT_JOBS.map((j) => {
      const s = spotOf(j, m.name); const at = `data-g="${j.group}" data-j="${j.id}"`;
      if (!s) return `<td ${at} class="is-none" data-p="-1" data-say="${esc(t('{job}: {name} is not on this list.', { job: t(j.name), name: m.name }))}"><span class="sr-only">${esc(t('Not on this list'))}</span></td>`;
      const on = o.wins ? o.wins(j, i) : s.grade === 'best';
      return `<td ${at} data-p="${s.pts}" data-say="${esc(t('{job}: {name} has {n} of 100, number {rank} of {of}.', { job: t(j.name), name: m.name, n: s.pts, rank: s.rank, of: s.of }))}">${markOf(s.grade, on)}<b aria-hidden="true">${s.pts}</b><span class="sr-only">${esc(on && o.wins ? t('{grade}, {n} of 100, the best of these', { grade: NAME[s.grade], n: s.pts }) : t('{grade}, {n} of 100', { grade: NAME[s.grade], n: s.pts }))}</span></td>`;
    }).join('');
    const { strong, listed } = strongIn(m.name);
    const end = o.won ? `<td class="gx__n"><b>${o.won[i]}</b><small>${esc(t('of {n}', { n: o.of ?? TEXT_JOBS.length }))}</small></td>`
      : `<td class="gx__n gx__s" data-p="${strong.length}"><b>${strong.length}</b><small>${esc(t('of {n}', { n: listed.length }))}</small></td><td class="gx__n" data-p="${m.task ?? ''}">${m.task ? `<b>${money(m.task, t.lang)}</b>` : `<span class="sr-only">${esc(t('No price'))}</span>`}</td>`;
    return `<tr data-m="${m.slug}" data-maker="${m.maker}" data-i="${m.index ?? -1}"${m.open ? ' data-open' : ''}${i === o.take ? ' class="is-take"' : ''}><th scope="row"><div class="gx__m">${o.tick ? `<label class="gx__t"><input type="checkbox" value="${m.slug}" data-tick><span class="sr-only">${esc(t('Compare {name}', { name: m.name }))}</span></label>` : ''}${o.key(m, i)}<a href="${t.path(`/models/${m.slug}/`)}"><b>${esc(m.name)}</b><small>${esc(m.open ? t('{maker}, open weights', { maker: makerName(m.maker) }) : makerName(m.maker))}</small></a></div></th>${cells}${end}</tr>`;
  }).join('');
  return `<thead>${top}</thead><tbody>${rows}</tbody>`;
}
