// Two or three models next to each other: one sheet for the page, the PDF and the email, so all three say the same.
// Every number comes from models.json and every sentence from the numbers.
import { CHECKED, JOBS, MODELS, type Job, type Model } from '../data/models';
import { makerName, money, pts, ranking, tokens } from './models';

export const MOST = 3;
/** The jobs language models do. Images, ads, video and voice have models of their own. */
export const TEXT_JOBS: Job[] = JOBS.filter((j) => !['images', 'ads', 'video', 'voice'].includes(j.id));

/** `big` is empty when there is no number. `win`: the best of the models on the sheet, when they are not all the same. `bar`: how far the bar goes, 0 to 1, and 0 where there is nothing to draw. `at`: the place among every model on that list, 0 the weakest and 1 the best, or -1 where there is no number. */
export interface Cell { big: string; small: string; win: boolean; bar: number; at: number }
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

/* A bar is the number itself against the largest one in the row, so a longer bar is more money, more minutes or more points. */
function line(id: string, label: string, note: string, models: Model[], of: (m: Model) => number | undefined, show: (n: number, m: Model) => [string, string], best?: 'low' | 'high', log = true): Line {
  const n = models.map(of); const shown = models.map((m, i): [string, string] => (n[i] === undefined ? ['', 'Not measured yet'] : show(n[i]!, m)));
  const known = n.filter((x): x is number => x !== undefined); const top = best === 'low' ? Math.min(...known) : Math.max(...known);
  const first = shown[n.indexOf(top)]?.[0]; const same = shown.every(([b]) => b === first);
  const most = Math.max(...known, 0);
  /* the place among all models: prices and sizes on a log scale, and the better end is always the right one */
  const f = (x: number) => (log ? Math.log10(Math.max(x, 1e-9)) : x); const all = MODELS.flatMap((m) => { const x = of(m); return x === undefined ? [] : [f(x)]; }); const lo = Math.min(...all); const hi = Math.max(...all);
  const at = (x: number) => { const t = hi > lo ? (x - lo) / (hi - lo) : 0.5; return best === 'low' ? 1 - t : t; };
  return { id, label, note, cells: shown.map(([big, small], i) => ({ big, small, win: !!best && known.length > 1 && !same && !!big && big === first, bar: best && n[i] !== undefined && most > 0 ? n[i]! / most : 0, at: best && n[i] !== undefined ? at(f(n[i]!)) : -1 })) };
}

export function sheet(models: Model[]): Sheet {
  const facts = [
    line('task', 'Price of one task', 'An average task of the Intelligence Index', models, (m) => m.task, (n) => [money(n), 'a task'], 'low'),
    line('minutes', 'Time for one task', 'The same task, start to finish', models, (m) => m.minutes, (n) => [`${Math.round(n)}`, 'minutes'], 'low'),
    line('index', 'Overall score', 'Intelligence Index by Artificial Analysis', models, (m) => m.index, (n) => [`${n}`, 'points'], 'high', false),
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
    const all = board.map((e) => pts(job, e)); const lo = Math.min(...all); const hi = Math.max(...all); const place = (n: number) => (hi > lo ? (n - lo) / (hi - lo) : 0.5);
    return [{ id: job.id, label: job.name, note: job.source, cells: mine.map((e, i) => { const win = !!e && told && e.n === top; if (win) { won[i]++; at[i].push(job.name.toLowerCase()); } return e ? { big: `${e.n}`, small: `number ${e.rank} of ${board.length}`, win, bar: Math.min(e.n, 100) / 100, at: place(e.n) } : { big: '', small: 'Not on this list', win: false, bar: 0, at: -1 }; }) }];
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

/** The map: every language model with a score, against what a task costs, how long it takes and how fast the model writes. */
export const VIEWS = [
  { id: 'price', name: 'Price', axis: 'Price of one task', corner: 'Better and cheaper', low: true, of: (m: Model) => m.task, show: (n: number) => `${money(n)} a task` },
  { id: 'time', name: 'Time', axis: 'Minutes for one task', corner: 'Better and sooner', low: true, of: (m: Model) => m.minutes, show: (n: number) => `${n < 10 ? n.toFixed(1).replace('.0', '') : Math.round(n)} min a task` },
  { id: 'speed', name: 'Speed', axis: 'Tokens a second', corner: 'Better and faster', low: false, of: (m: Model) => m.speed, show: (n: number) => `${Math.round(n)} tokens a second` },
] as const;
/** `x`: one place per view, 0 the left edge and 1 the right, or undefined where the number is not measured. `y`: 0 is the bottom of the scale, 1 the top. */
export interface Dot { slug: string; name: string; maker: string; x: (number | undefined)[]; y: number; score: number; reads: string[]; says: string }
const middle = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; };
/* Every scale across is a log scale, or the cheap half of the list would sit in one corner. `mid` is the middle model: half of the list is above it, half below. */
export const MAP: { dots: Dot[]; xs: { at: number; label: string }[][]; ys: { at: number; label: string }[]; mid: { x: number[]; y: number; score: number; task: number } } = (() => {
  const all = MODELS.filter((m) => m.index !== undefined); const log = (n: number) => Math.log10(n);
  const y0 = Math.floor((Math.min(...all.map((m) => m.index!)) - 3) / 10) * 10; const y1 = Math.ceil((Math.max(...all.map((m) => m.index!)) + 3) / 10) * 10; const py = (n: number) => (n - y0) / (y1 - y0);
  const scales = VIEWS.map((v) => { const n = all.flatMap((m) => v.of(m) ?? []); const a = log(Math.min(...n) / 1.6); const b = log(Math.max(...n) * 1.6); return { px: (x: number) => (log(x) - a) / (b - a), n }; });
  const ticks = (px: (n: number) => number, label: (n: number) => string) => { const of = (steps: number[]) => [-2, -1, 0, 1, 2, 3].flatMap((e) => steps.map((k) => k * 10 ** e)).filter((n) => px(n) > 0.05 && px(n) < 0.95); const ten = of([1]); return (ten.length > 2 ? ten : of([1, 3])).map((n) => ({ at: px(n), label: label(Number(n.toPrecision(2))) })); };
  return {
    dots: all.map((m) => ({ slug: m.slug, name: m.name, maker: m.maker, x: VIEWS.map((v, k) => { const n = v.of(m); return n === undefined ? undefined : scales[k].px(n); }), y: py(m.index!), score: m.index!, reads: VIEWS.map((v) => { const n = v.of(m); return n === undefined ? 'Not measured yet' : v.show(n); }), says: `${m.index} points${m.task === undefined ? '' : `, ${money(m.task)} a task`}` })),
    xs: [ticks(scales[0].px, money), ticks(scales[1].px, (n) => `${n} min`), ticks(scales[2].px, (n) => `${n}`)],
    ys: Array.from({ length: (y1 - y0) / 10 - 1 }, (_, i) => y0 + 10 * (i + 1)).map((n) => ({ at: py(n), label: `${n}` })),
    mid: { x: scales.map((sc) => sc.px(middle(sc.n))), y: py(middle(all.map((m) => m.index!))), score: middle(all.map((m) => m.index!)), task: middle(scales[0].n) },
  };
})();
export const MAP_NOTE = 'Up is a higher overall score. The dashed lines mark the middle model, and the lime corner is where a model beats it on both counts.';

export const day = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const SCALE = '100 is as good as the best model on that list.';
export const SOURCE = `Scores and prices from Arena and Artificial Analysis, checked ${day}.`;

/** The rows of the page, as HTML: built once on the server and again in the browser after every change. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** The place of the one model that is best in the most jobs, or -1 when two share that or nobody is ahead. The page, the PDF and the email mark only this one. */
export function takeOf(s: Sheet): number { const most = Math.max(...s.sides.map((x) => x.won)); const tops = s.sides.filter((x) => most > 0 && x.won === most); return tops.length === 1 ? s.sides.indexOf(tops[0]) : -1; }

/* The matrix of jobs: one line per model, one column per job, one dot per score. A bigger dot stands higher among all models on that list, and the lime one is the best of the ones compared.
   The rows of the table are the jobs, so a phone shows it as it is; a wide screen turns it by placing every cell on a grid. */
const matrix = (s: Sheet, key: (i: number) => string, icon: (id: string) => string, take: number) => {
  const head = `<thead role="rowgroup"><tr role="row"><th role="columnheader" class="cx-x__0"><span class="sr-only">Job</span></th>${s.sides.map((x, i) => `<th role="columnheader" scope="col" class="cx-x__m${i === take ? ' is-take' : ''}" style="--m:${i + 1}">${key(i)}<b>${esc(x.name)}</b></th>`).join('')}</tr></thead>`;
  const body = s.jobs.map((l, n) => `<tr role="row" data-line="${l.id}" style="--n:${n + 1}"><th role="rowheader" scope="row" class="cx-x__l">${icon(l.id)}<b>${esc(l.label)}</b></th>${l.cells.map((c, i) => `<td role="cell" data-c style="--m:${i + 1}" class="${[c.win ? 'is-w' : c.big ? '' : 'is-no', i === take ? 'is-take' : ''].filter(Boolean).join(' ')}" data-say="${esc(`${l.label}: ${s.sides[i].name}${c.big ? ` has ${c.big} points, ${c.small}` : `, ${c.small.toLowerCase()}`}. Source: ${l.note}.`)}">${c.big ? `<i class="cx-x__d" style="--h:${c.at.toFixed(2)}" aria-hidden="true"></i><b>${esc(c.big)}</b>` : '<i class="cx-x__d is-0" aria-hidden="true"></i><b aria-hidden="true">–</b>'}<small class="sr-only">${esc(c.small)}${c.win ? ', the best here' : ''}</small></td>`).join('')}</tr>`).join('');
  const sum = `<tr role="row" class="is-sum" style="--n:${s.jobs.length + 1}"><th role="rowheader" scope="row" class="cx-x__l"><b>Jobs won</b></th>${s.sides.map((x, i) => `<td role="cell" style="--m:${i + 1}"${i === take ? ' class="is-take"' : ''}><b>${x.won}</b><small>of ${s.jobs.length}</small></td>`).join('')}</tr>`;
  return `${head}<tbody role="rowgroup">${body}${sum}</tbody>`;
};

/* The numbers: one small chart per number, one bar per model. The bar is the number itself against the largest of them, and the best one is lime. */
const WAY: Record<string, string> = { task: 'Less is better', minutes: 'Less is better', index: 'More is better', speed: 'More is better', price: 'Less is better', context: 'More is better' };
const bars = (s: Sheet, key: (i: number) => string) => s.facts.map((l) => `<div class="cx-f" data-line="${l.id}"><h3>${esc(l.label)}</h3><p>${esc(l.note)}${WAY[l.id] ? `. ${WAY[l.id]}.` : '.'}</p><ul>${l.cells.map((c, i) => `<li data-c${c.win ? ' class="is-w"' : c.big ? '' : ' class="is-no"'}>${key(i)}<span class="sr-only">${esc(s.sides[i].name)}: </span>${WAY[l.id] ? `<i class="cx-f__b" style="--v:${c.bar.toFixed(3)}" aria-hidden="true"></i>` : ''}<b>${c.big ? esc(c.big) : '–'}</b><small>${esc(c.small)}${c.win ? '<span class="sr-only">, the best here</span>' : ''}</small></li>`).join('')}</ul></div>`).join('');

/** The numbers of one model on the map, for the corner of the chart. */
export function readout(slug: string, view: number): string { const d = MAP.dots.find((x) => x.slug === slug); return d ? `<small>${esc(d.name)}</small><b>${d.score}</b><span>points</span><em>${esc(d.reads[view] ?? '')}</em>` : ''; }

/* The map: every model is a small mark, the ones on the sheet are keys with their names. Names that would sit on each other are moved apart, once for every view. */
const TALL = 380; const APART = 28;
const times = (n: number) => (n >= 10 ? `${Math.round(n)}×` : `${n.toFixed(1).replace('.0', '')}×`);
function map(s: Sheet, take: number, mark: (maker: string) => string): { map: string; legend: string; lead: string; off: string } {
  const on = s.sides.map((x, i) => ({ i, dot: MAP.dots.find((d) => d.slug === x.slug), model: MODELS.find((m) => m.slug === x.slug)! })); const pins = on.flatMap((p) => (p.dot ? [{ i: p.i, dot: p.dot }] : []));
  const laid = VIEWS.map((_, v) => { const here = pins.filter((p) => p.dot.x[v] !== undefined).map((p) => ({ p, left: p.dot.x[v]! > 0.6, top: (1 - p.dot.y) * TALL, at: 0 })).sort((a, b) => a.top - b.top);
    /* a name that would sit on another one goes one line lower */
    here.forEach((h, k) => { h.at = h.top; const hit = () => here.slice(0, k).find((q) => q.left === h.left && Math.abs(q.p.dot.x[v]! - h.p.dot.x[v]!) < 0.36 && Math.abs(h.at - q.at) < APART - 0.5);
      for (let q = hit(), n = 0; q && n < 9; q = hit(), n++) h.at = q.at + APART; });
    const lift = here.length ? here.reduce((n, h) => n + h.at - h.top, 0) / here.length : 0; return new Map(here.map((h) => [h.p.i, { left: h.left, dy: Math.round(h.at - h.top - lift) }])); });
  const xs = (d: Dot) => d.x.map((x, v) => (x === undefined ? '' : `--x${v}:${x.toFixed(3)};`)).join(''); const gone = (d: Dot) => d.x.map((x, v) => (x === undefined ? ` no${v}` : '')).join('');
  const missing = on.filter((p) => !p.dot).map((p) => s.sides[p.i].name); const first = pins.find((p) => p.i === take) ?? pins[0];
  return {
    map: MAP.ys.map((t) => `<i class="cx-map__y" style="--at:${t.at.toFixed(3)}"><small>${t.label}</small></i>`).join('') + MAP.xs.map((set, v) => set.map((t) => `<i class="cx-map__x v${v}" style="--at:${t.at.toFixed(3)}"><small>${esc(t.label)}</small></i>`).join('')).join('')
      /* the corner where a model is better than the middle one on both counts */
      + `<i class="cx-q" style="${MAP.mid.x.map((x, v) => `--x${v}:${x.toFixed(3)};`).join('')}--y:${MAP.mid.y.toFixed(3)}">${VIEWS.map((v, k) => `<small class="v${k}">${v.corner}</small>`).join('')}</i>`
      + MAP.dots.filter((d) => !pins.some((p) => p.dot === d)).map((d) => `<button type="button" class="cx-dot${gone(d)}" data-add="${d.slug}" style="${xs(d)}--y:${d.y.toFixed(3)}" aria-label="Put ${esc(d.name)} in: ${esc(d.says)}">${mark(d.maker)}</button>`).join('')
      + pins.map((p) => `<span class="cx-pin${p.i === take ? ' is-take' : ''}${gone(p.dot)}${laid.map((m, v) => (m.get(p.i)?.left ? ` l${v}` : '')).join('')}" style="${xs(p.dot)}--y:${p.dot.y.toFixed(3)};${laid.map((m, v) => `--d${v}:${m.get(p.i)?.dy ?? 0}px;`).join('')}"><i class="ky${p.i === take ? ' on' : ''}" aria-hidden="true">${mark(p.dot.maker)}</i><b>${esc(p.dot.name)}<span class="sr-only">: ${esc(p.dot.says)}</span></b></span>`).join(''),
    /* the same models as a short list: how far each one is from the middle of the field */
    legend: on.map((p) => { const up = p.dot ? p.dot.score - MAP.mid.score : 0; const t = p.model.task === undefined ? 0 : p.model.task / MAP.mid.task;
      return `<li${p.i === take ? ' class="is-take"' : ''}><i class="ky${p.i === take ? ' on' : ''}" aria-hidden="true">${mark(s.sides[p.i].maker)}</i><b>${esc(s.sides[p.i].name)}</b>${p.dot ? `<span>${p.dot.score} points, ${up === 0 ? 'level with the middle model' : `${Math.abs(up)} ${up > 0 ? 'over' : 'under'} the middle model`}</span>${t ? `<span>${esc(money(p.model.task!))} a task, ${t >= 1.05 ? `${times(t)} the middle price` : t <= 0.95 ? `${times(1 / t)} under the middle price` : 'the middle price'}</span>` : ''}` : '<span>No score yet</span>'}</li>`; }).join(''),
    lead: first ? first.dot.slug : '',
    off: missing.length ? `Not on the map, no score yet: ${list(missing)}.` : '',
  };
}

/* What a model is first in among the ones on the sheet, said in two or three words. */
const TITLES: Record<string, string> = { task: 'Cheapest task', minutes: 'Done soonest', index: 'Highest score', speed: 'Writes fastest', price: 'Cheapest tokens', context: 'Reads the most' };

export function html(s: Sheet, icon: (id: string) => string): { take: string; on: number; maker: string; cards: string; facts: string; jobs: string; map: string; legend: string; lead: string; off: string } {
  const empty = MOST - s.sides.length; const take = takeOf(s);
  const mark = (maker: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#mk-${maker}"></use></svg>`;
  const key = (i: number) => `<i class="ky${i === take ? ' on' : ''}" aria-hidden="true">${mark(s.sides[i].maker)}</i>`;
  return {
    /* a name like GPT-6.3 stays in one piece */
    take: s.take.split(' ').map((w) => (w.includes('-') ? `<span class="cx-nb">${esc(w)}</span>` : esc(w))).join(' '), on: take, maker: take < 0 ? '' : s.sides[take].maker,
    /* one card per model: how many jobs it wins, shown as one mark per job, and what it is first in */
    cards: s.sides.map((x, i) => { const first = s.facts.filter((l) => l.cells[i].win && TITLES[l.id]).map((l) => TITLES[l.id]);
      return `<article class="cx-c${i === take ? ' is-take' : ''}"><header>${key(i)}<p><b>${esc(x.name)}</b><small>by ${esc(x.by)}</small></p>${i === take ? '<em>Take this one</em>' : ''}</header><p class="cx-c__n"><b>${x.won}</b><span>of ${jobsWord(s.jobs.length)} won</span></p><i class="cx-c__m" aria-hidden="true">${s.jobs.map((l) => `<i${l.cells[i].win ? ' class="on"' : ''}></i>`).join('')}</i><ul>${(first.length ? first : ['First in none of the numbers']).map((t) => `<li>${t}</li>`).join('')}</ul><a href="/models/${x.slug}/">More about it<span class="sr-only">: ${esc(x.name)}</span></a></article>`; }).join('')
      + (empty ? '<div class="cx-c is-free"><i aria-hidden="true"></i><p><b>Add a third</b><small>Pick it in the line above.</small></p></div>' : ''),
    facts: bars(s, key), jobs: matrix(s, key, icon, take), ...map(s, take, mark),
  };
}
