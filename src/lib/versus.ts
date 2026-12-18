// Two or three models next to each other: one sheet for the page, the PDF and the email, so all three say the same.
// Every number comes from models.json and every sentence from the numbers.
import { CHECKED, JOBS, MODELS, type Job, type Model } from '../data/models';
import { makerName, money, pts, ranking, tokens } from './models';

export const MOST = 3;
/** The jobs language models do. Images, ads, video and voice have models of their own. */
export const TEXT_JOBS: Job[] = JOBS.filter((j) => !['images', 'ads', 'video', 'voice'].includes(j.id));

/** `big` is empty when there is no number. `win`: the best of the models on the sheet, when they are not all the same. */
export interface Cell { big: string; small: string; win: boolean }
export interface Line { id: string; label: string; note: string; cells: Cell[] }
export interface Side { name: string; slug: string; maker: string; by: string; won: number; line: string }
/** `take` is the answer in a few words, `why` the reasons for it. */
export interface Sheet { sides: Side[]; take: string; why: string; facts: Line[]; jobs: Line[]; none: string; path: string; title: string; file: string }

const bySlug = (slug: string) => MODELS.find((m) => m.slug === slug);
export const compareUrl = (models: Model[]) => `/models/compare/?m=${models.map((m) => m.slug).join(',')}`;

/** The best by a number, one per maker. */
const leaders = (from: Model[], n = MOST) => [...from].filter((m) => m.index).sort((a, b) => b.index! - a.index!).filter((m, i, all) => all.findIndex((x) => x.maker === m.maker) === i).slice(0, n);
export const SETS: { name: string; models: Model[] }[] = [
  { name: 'The three leaders', models: leaders(MODELS) },
  { name: 'Under $2 a task', models: leaders(MODELS.filter((m) => m.task !== undefined && m.task < 2)) },
  { name: 'Open weights', models: leaders(MODELS.filter((m) => m.open)) },
];

/** The models in an address or a request: known, different, three at most. Fewer than two is no comparison. */
export function chosen(slugs: unknown): Model[] {
  const list = typeof slugs === 'string' ? slugs.split(',') : Array.isArray(slugs) ? slugs : [];
  const found = list.slice(0, 10).flatMap((s) => (typeof s === 'string' && bySlug(s.trim())) || []);
  const out = [...new Set(found)].slice(0, MOST); return out.length > 1 ? out : [];
}

const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '');
const jobsWord = (n: number) => `${n} ${n === 1 ? 'job' : 'jobs'}`;

function line(id: string, label: string, note: string, models: Model[], of: (m: Model) => number | undefined, show: (n: number, m: Model) => [string, string], best?: 'low' | 'high'): Line {
  const n = models.map(of); const shown = models.map((m, i): [string, string] => (n[i] === undefined ? ['', 'Not measured yet'] : show(n[i]!, m)));
  const known = n.filter((x): x is number => x !== undefined); const top = best === 'low' ? Math.min(...known) : Math.max(...known);
  const first = shown[n.indexOf(top)]?.[0]; const same = shown.every(([b]) => b === first);
  return { id, label, note, cells: shown.map(([big, small]) => ({ big, small, win: !!best && known.length > 1 && !same && !!big && big === first })) };
}

export function sheet(models: Model[]): Sheet {
  const facts = [
    line('task', 'Price of one task', 'An average task of the Intelligence Index', models, (m) => m.task, (n) => [money(n), 'a task'], 'low'),
    line('minutes', 'Time for one task', 'The same task, start to finish', models, (m) => m.minutes, (n) => [`${Math.round(n)}`, 'minutes'], 'low'),
    line('index', 'Overall score', 'Intelligence Index by Artificial Analysis', models, (m) => m.index, (n) => [`${n}`, 'points'], 'high'),
    line('speed', 'Writing speed', 'Tokens are pieces of words', models, (m) => m.speed, (n) => [`${Math.round(n)}`, 'tokens a second'], 'high'),
    line('price', 'A million tokens', 'What the API charges for reading and writing', models, (m) => (m.priceIn === undefined || m.priceOut === undefined ? undefined : m.priceIn + m.priceOut), (_, m) => [money(m.priceIn!), `in, ${money(m.priceOut!)} out`], 'low'),
    line('context', 'Reads at once', 'How much text fits in one conversation', models, (m) => m.context, (n) => [tokens(n), 'tokens'], 'high'),
    line('open', 'Open weights', 'You can download it and run it yourself', models, (m) => (m.open === undefined ? undefined : Number(m.open)), (n) => [n ? 'Yes' : 'No', '']),
  ];
  const won = models.map(() => 0); const at: string[][] = models.map(() => []); const none: string[] = [];
  const jobs = TEXT_JOBS.flatMap((job): Line[] => {
    const board = ranking(job.id); const mine = models.map((m) => { const e = board.find((x) => x.name === m.name); return e && { n: pts(job, e), rank: e.rank }; });
    const known = mine.flatMap((e) => (e ? [e.n] : [])); if (!known.length) { none.push(job.name.toLowerCase()); return []; }
    const top = Math.max(...known); const told = known.some((n) => n < top);
    return [{ id: job.id, label: job.name, note: job.source, cells: mine.map((e, i) => { const win = !!e && told && e.n === top; if (win) { won[i]++; at[i].push(job.name.toLowerCase()); } return e ? { big: `${e.n}`, small: `number ${e.rank} of ${board.length}`, win } : { big: '', small: 'Not on this list', win: false }; }) }];
  });
  const sides = models.map((m, i): Side => ({ name: m.name, slug: m.slug, maker: m.maker, by: makerName(m.maker), won: won[i], line: won[i] ? `Best in ${jobsWord(won[i])}` : 'Best in no job here' }));
  return { sides, ...verdict(models, won, at, jobs.length), facts, jobs, none: none.length ? `No public score for any of them: ${list(none)}.` : '', path: compareUrl(models), title: models.map((m) => m.name).join(' vs '), file: `${models.map((m) => m.slug).join('-vs-')}.pdf` };
}

/** Which one to take, where the others are better, and what the cheaper one saves. */
function verdict(models: Model[], won: number[], at: string[][], of: number): { take: string; why: string } {
  const most = Math.max(...won); if (!most) return { take: 'No winner here', why: 'They share no list where one of them is ahead.' };
  const tops = models.filter((_, i) => won[i] === most); const one = tops.length === 1 ? tops[0] : undefined;
  const priced = models.filter((m) => m.task !== undefined); const low = priced.length > 1 ? priced.reduce((a, b) => (b.task! < a.task! ? b : a)) : undefined;
  if (!one) return { take: 'It is a draw', why: [`${list(tops.map((m) => m.name))} are best in ${jobsWord(most)} each.`, ...(low ? [`${low.name} costs the least per task.`] : [])].join(' ') };
  const out = [`It is best in ${most} of ${jobsWord(of)}${low === one ? ' and costs the least per task' : ''}.`];
  models.forEach((m, i) => {
    const own = at[i].filter((j) => !at[models.indexOf(one)].includes(j)); if (m === one || !own.length) return;
    out.push(`${m.name} is better for ${list(own.length > 4 ? [...own.slice(0, 3), `${own.length - 3} more jobs`] : own)}.`);
  });
  const t = one.task && low && low !== one ? one.task / low.task! : 0;
  if (t >= 1.5) out.push(`${low!.name} does the average task ${t >= 10 ? Math.round(t) : t.toFixed(1).replace('.0', '')}× cheaper.`);
  return { take: `Take ${one.name}`, why: out.join(' ') };
}

export const day = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const SCALE = '100 is as good as the best model on that list.';
export const SOURCE = `Scores and prices from Arena and Artificial Analysis, checked ${day}.`;

/** The rows of the page, as HTML: built once on the server and again in the browser after every change. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* is-w: the best in its row. is-l: behind the best one. is-take: the column of the model to take. */
const rows = (lines: Line[], icon: (id: string) => string, empty: number, take: number) => lines.map((l) => `<tr role="row" data-line="${l.id}"><th scope="row" role="rowheader">${icon(l.id)}<span><b>${esc(l.label)}</b><small>${esc(l.note)}</small></span></th>${l.cells.map((c, i) => `<td role="cell" class="${[c.win ? 'is-w' : !c.big ? 'is-no' : l.cells.some((x) => x.win) ? 'is-l' : '', i === take ? 'is-take' : ''].filter(Boolean).join(' ')}">${c.big ? `<b>${esc(c.big)}</b>` : '<b aria-hidden="true">–</b>'}<small>${esc(c.small)}${c.win ? '<span class="sr-only">, the best here</span>' : ''}</small></td>`).join('')}${'<td role="cell" class="is-free"></td>'.repeat(empty)}</tr>`).join('');
export function html(s: Sheet, icon: (id: string) => string): { take: string; heads: string; facts: string; jobs: string } {
  const empty = MOST - s.sides.length; const most = Math.max(...s.sides.map((x) => x.won)); const tops = s.sides.filter((x) => most && x.won === most); const take = tops.length === 1 ? s.sides.indexOf(tops[0]) : -1;
  return {
    /* a name like GPT-6.3 stays in one piece */
    take: s.take.split(' ').map((w) => (w.includes('-') ? `<span class="cx-nb">${esc(w)}</span>` : esc(w))).join(' '),
    heads: s.sides.map((x, i) => `<div class="cx-h${i === take ? ' is-take' : ''}"><i class="ky${i === take ? ' on' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#mk-${x.maker}"></use></svg></i><p><em class="cx-n">${esc(x.name)}</em><b>${esc(x.line)}</b><small>by ${esc(x.by)}</small><a href="/models/${x.slug}/">More about it<span class="sr-only">: ${esc(x.name)}</span></a></p></div>`).join('') + (empty ? '<div class="cx-h is-free"><i class="cx-free" aria-hidden="true"></i></div>' : ''),
    facts: rows(s.facts, () => '', empty, take), jobs: rows(s.jobs, icon, empty, take),
  };
}
