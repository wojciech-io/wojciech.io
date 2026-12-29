// Two or three models next to each other: one sheet for the page, the PDF and the email, so all three say the same.
// Every number comes from models.json and every sentence from the numbers.
import { CHECKED, MODELS, type Model } from '../data/models';
import { TEXT_JOBS, grid } from './grid';
import { inShort } from './model-about';
import { makerName, money, pts, ranking, tokens } from './models';
import { EN, _, type T } from './models-i18n';

export const MOST = 3;
/** The jobs language models do. Images, ads, video and voice have models of their own. */
export { TEXT_JOBS };

/** `big` is empty when there is no number. `win`: the best of the models on the sheet, when they are not all the same. `bar`: how far the bar goes, 0 to 1, and 0 where there is nothing to draw. `at`: the place among every model on that list, 0 the weakest and 1 the best, or -1 where there is no number. */
export interface Cell { big: string; small: string; win: boolean; bar: number; at: number }
export interface Line { id: string; label: string; note: string; cells: Cell[] }
export interface Side { name: string; slug: string; maker: string; by: string; won: number; line: string }
/** One reason for the answer, short enough to scan. `yes`: it speaks for the model to take, or for every model in a draw. `who`: the place of another model the line is about, or -1. `value`: the number that goes with it. */
export interface Point { yes: boolean; who: number; text: string; value: string }
/** `take` is the answer in a few words, `why` the reasons for it as a sentence for the PDF and the email, `points` the same reasons as lines for the page. */
export interface Sheet { sides: Side[]; take: string; why: string; points: Point[]; facts: Line[]; jobs: Line[]; none: string; path: string; title: string; file: string }

const bySlug = (slug: string) => MODELS.find((m) => m.slug === slug);
export const compareUrl = (models: Model[], t: T = EN) => t.path(`/models/compare/?m=${models.map((m) => m.slug).join(',')}`);

/** The best by a number, one per maker. */
const leaders = (from: Model[], n = MOST) => [...from].filter((m) => m.index).sort((a, b) => b.index! - a.index!).filter((m, i, all) => all.findIndex((x) => x.maker === m.maker) === i).slice(0, n);
export const SETS: { name: string; models: Model[] }[] = [
  { name: _('The three leaders'), models: leaders(MODELS) },
  { name: _('Under $2 a task'), models: leaders(MODELS.filter((m) => m.task !== undefined && m.task < 2)) },
  { name: _('Open weights'), models: leaders(MODELS.filter((m) => m.open)) },
];

/** The models in an address or a request: known, different, three at most. Fewer than two is no comparison. */
export function chosen(slugs: unknown): Model[] {
  const list = typeof slugs === 'string' ? slugs.split(',') : Array.isArray(slugs) ? slugs : [];
  const found = list.slice(0, 10).flatMap((s) => (typeof s === 'string' && bySlug(s.trim())) || []);
  const out = [...new Set(found)].slice(0, MOST); return out.length > 1 ? out : [];
}


/* A bar is the number itself against the largest one in the row, so a longer bar is more money, more minutes or more points. */
function line(t: T, id: string, label: string, note: string, models: Model[], of: (m: Model) => number | undefined, show: (n: number, m: Model) => [string, string], best?: 'low' | 'high', log = true): Line {
  const n = models.map(of); const shown = models.map((m, i): [string, string] => (n[i] === undefined ? ['', t('Not measured yet')] : show(n[i]!, m)));
  const known = n.filter((x): x is number => x !== undefined); const top = best === 'low' ? Math.min(...known) : Math.max(...known);
  const first = shown[n.indexOf(top)]?.[0]; const same = shown.every(([b]) => b === first);
  const most = Math.max(...known, 0);
  /* the place among all models: prices and sizes on a log scale, and the better end is always the right one */
  const f = (x: number) => (log ? Math.log10(Math.max(x, 1e-9)) : x); const all = MODELS.flatMap((m) => { const x = of(m); return x === undefined ? [] : [f(x)]; }); const lo = Math.min(...all); const hi = Math.max(...all);
  const at = (x: number) => { const t = hi > lo ? (x - lo) / (hi - lo) : 0.5; return best === 'low' ? 1 - t : t; };
  return { id, label: t(label), note: t(note), cells: shown.map(([big, small], i) => ({ big, small, win: !!best && known.length > 1 && !same && !!big && big === first, bar: best && n[i] !== undefined && most > 0 ? n[i]! / most : 0, at: best && n[i] !== undefined ? at(f(n[i]!)) : -1 })) };
}

export function sheet(models: Model[], t: T = EN): Sheet {
  const facts = [
    line(t, 'task', _('Price of one task'), _('An average task of a broad test'), models, (m) => m.task, (n) => [money(n, t.lang), t('a task')], 'low'),
    line(t, 'minutes', _('Time for one task'), _('The same task, start to finish'), models, (m) => m.minutes, (n) => [`${Math.round(n)}`, t('minutes')], 'low'),
    line(t, 'index', _('Overall score'), _('A broad test of general ability'), models, (m) => m.index, (n) => [`${n}`, t('points')], 'high', false),
    line(t, 'speed', _('Writing speed'), _('Tokens are pieces of words'), models, (m) => m.speed, (n) => [`${Math.round(n)}`, t('tokens a second')], 'high'),
    line(t, 'price', _('A million tokens'), _('What the API charges for reading and writing'), models, (m) => (m.priceIn === undefined || m.priceOut === undefined ? undefined : m.priceIn + m.priceOut), (_n, m) => [money(m.priceIn!, t.lang), t('in, {price} out', { price: money(m.priceOut!, t.lang) })], 'low'),
    line(t, 'context', _('Reads at once'), _('How much text fits in one conversation'), models, (m) => m.context, (n) => [tokens(n), t('tokens')], 'high'),
    line(t, 'open', _('Open weights'), _('You can download it and run it yourself'), models, (m) => (m.open === undefined ? undefined : Number(m.open)), (n) => [n ? t('Yes') : t('No'), '']),
  ];
  const won = models.map(() => 0); const at: string[][] = models.map(() => []); const none: string[] = [];
  const jobs = TEXT_JOBS.flatMap((job): Line[] => {
    const board = ranking(job.id); const mine = models.map((m) => { const e = board.find((x) => x.name === m.name); return e && { n: pts(job, e), rank: e.rank }; });
    const known = mine.flatMap((e) => (e ? [e.n] : [])); if (!known.length) { none.push(t.low(t(job.name))); return []; }
    const top = Math.max(...known); const told = known.some((n) => n < top);
    const all = board.map((e) => pts(job, e)); const lo = Math.min(...all); const hi = Math.max(...all); const place = (n: number) => (hi > lo ? (n - lo) / (hi - lo) : 0.5);
    return [{ id: job.id, label: t(job.name), note: '', cells: mine.map((e, i) => { const win = !!e && told && e.n === top; if (win) { won[i]++; at[i].push(t.low(t(job.name))); } return e ? { big: `${e.n}`, small: t('number {rank} of {of}', { rank: e.rank, of: board.length }), win, bar: Math.min(e.n, 100) / 100, at: place(e.n) } : { big: '', small: t('Not on this list'), win: false, bar: 0, at: -1 }; }) }];
  });
  const sides = models.map((m, i): Side => ({ name: m.name, slug: m.slug, maker: m.maker, by: makerName(m.maker), won: won[i], line: won[i] ? t.n(won[i], 'Wins {n} job', 'Wins {n} jobs') : t('Wins no job') }));
  return { sides, ...verdict(models, won, at, jobs.length, t), facts, jobs, none: none.length ? t('No public score for any of them: {jobs}.', { jobs: t.list(none) }) : '', path: compareUrl(models, t), title: models.map((m) => m.name).join(' vs '), file: `${models.map((m) => m.slug).join('-vs-')}.pdf` };
}

/** Which one to take, where the others are better, and what the cheaper one saves. The sentence and the lines come from the same numbers, so they cannot say different things. */
const times = (n: number, t: T) => `${t.num(n, n >= 10 ? 0 : 1)}×`;
function verdict(models: Model[], won: number[], at: string[][], of: number, t: T): { take: string; why: string; points: Point[] } {
  const most = Math.max(...won); if (!most) return { take: t('No winner here'), why: t('None of them is ahead in any job.'), points: [{ yes: false, who: -1, text: t('None of them is ahead in any job'), value: '' }] };
  const tops = models.filter((_, i) => won[i] === most); const one = tops.length === 1 ? tops[0] : undefined;
  const priced = models.filter((m) => m.task !== undefined); const low = priced.length > 1 ? priced.reduce((a, b) => (b.task! < a.task! ? b : a)) : undefined;
  const cost = (who: number): Point => ({ yes: who < 0, who, text: who < 0 ? t('Cheapest task') : t('{name} is the cheapest', { name: low!.name }), value: who < 0 ? money(low!.task!, t.lang) : t('{price} a task', { price: money(low!.task!, t.lang) }) });
  if (!one) return { take: t('It is a draw'), why: [t.n(most, '{names} are best in {n} job each.', '{names} are best in {n} jobs each.', { names: t.list(tops.map((m) => m.name)) }), ...(low ? [t('{name} costs the least per task.', { name: low.name })] : [])].join(' '),
    points: [{ yes: true, who: -1, text: t.n(most, 'Best in {n} job each', 'Best in {n} jobs each'), value: '' }, ...(low ? [cost(models.indexOf(low))] : [])] };
  const out = [low === one ? t.n(of, 'It is best in {most} of {n} job and costs the least per task.', 'It is best in {most} of {n} jobs and costs the least per task.', { most }) : t.n(of, 'It is best in {most} of {n} job.', 'It is best in {most} of {n} jobs.', { most })];
  const points: Point[] = [{ yes: true, who: -1, text: t.n(of, 'Best in {most} of {n} job', 'Best in {most} of {n} jobs', { most }), value: '' }, ...(low === one ? [cost(-1)] : [])];
  models.forEach((m, i) => {
    const own = at[i].filter((j) => !at[models.indexOf(one)].includes(j)); if (m === one || !own.length) return;
    out.push(t('{name} is better for {jobs}.', { name: m.name, jobs: t.list(own.length > 4 ? [...own.slice(0, 3), t.n(own.length - 3, '{n} more job', '{n} more jobs')] : own) }));
  });
  const r = one.task && low && low !== one ? one.task / low.task! : 0;
  if (r >= 1.5) { out.push(t('{name} does the average task {x} cheaper.', { name: low!.name, x: times(r, t) })); points.push({ yes: false, who: models.indexOf(low!), text: t('{name} is {x} cheaper', { name: low!.name, x: times(r, t) }), value: t('{price} a task', { price: money(low!.task!, t.lang) }) }); }
  return { take: t('{name} wins', { name: one.name }), why: out.join(' '), points };
}

/** The map: every language model with a score, against what a task costs, how long it takes and how fast the model writes. */
export const VIEWS = [
  { id: 'price', name: _('Price'), axis: _('Price of one task'), corner: _('Better and cheaper'), low: true, of: (m: Model) => m.task, show: (n: number, t: T = EN) => t('{price} a task', { price: money(n, t.lang) }) },
  { id: 'time', name: _('Time'), axis: _('Minutes for one task'), corner: _('Better and sooner'), low: true, of: (m: Model) => m.minutes, show: (n: number, t: T = EN) => t('{n} min a task', { n: t.num(n, n < 10 ? 1 : 0) }) },
  { id: 'speed', name: _('Speed'), axis: _('Tokens a second'), corner: _('Better and faster'), low: false, of: (m: Model) => m.speed, show: (n: number, t: T = EN) => t('{n} tokens a second', { n: Math.round(n) }) },
] as const;
/** `x`: one place per view, 0 the left edge and 1 the right, or undefined where the number is not measured. `y`: 0 is the bottom of the scale, 1 the top. */
export interface Dot { slug: string; name: string; maker: string; x: (number | undefined)[]; y: number; score: number; reads: string[]; says: string }
/** What a model on the map says about itself: its score and its price. */
const says = (m: Model, t: T) => (m.task === undefined ? t('{n} points', { n: m.index! }) : t('{n} points, {price} a task', { n: m.index!, price: money(m.task, t.lang) }));
/** A dot in a language: what it reads in a view, and what it says. The English ones are in MAP. */
const dotIn = (d: Dot, t: T) => { const m = MODELS.find((x) => x.slug === d.slug)!; return { reads: VIEWS.map((v) => { const n = v.of(m); return n === undefined ? t('Not measured yet') : v.show(n, t); }), says: says(m, t) }; };
/** The labels of the axes across, in a language: the minutes carry a word. */
export const axisLabel = (label: string, view: number, t: T = EN) => (view === 1 ? t('{n} min', { n: label.replace(/ min$/, '') }) : label);
const middle = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; };
/* Every scale across is a log scale, or the cheap half of the list would sit in one corner. `mid` is the middle model: half of the list is above it, half below. */
export const MAP: { dots: Dot[]; xs: { at: number; label: string }[][]; ys: { at: number; label: string }[]; mid: { x: number[]; y: number; score: number; task: number } } = (() => {
  const all = MODELS.filter((m) => m.index !== undefined); const log = (n: number) => Math.log10(n);
  const y0 = Math.floor((Math.min(...all.map((m) => m.index!)) - 3) / 10) * 10; const y1 = Math.ceil((Math.max(...all.map((m) => m.index!)) + 3) / 10) * 10; const py = (n: number) => (n - y0) / (y1 - y0);
  const scales = VIEWS.map((v) => { const n = all.flatMap((m) => v.of(m) ?? []); const a = log(Math.min(...n) / 1.6); const b = log(Math.max(...n) * 1.6); return { px: (x: number) => (log(x) - a) / (b - a), n }; });
  const ticks = (px: (n: number) => number, label: (n: number) => string) => { const of = (steps: number[]) => [-2, -1, 0, 1, 2, 3].flatMap((e) => steps.map((k) => k * 10 ** e)).filter((n) => px(n) > 0.05 && px(n) < 0.95); const ten = of([1]); return (ten.length > 2 ? ten : of([1, 3])).map((n) => ({ at: px(n), label: label(Number(n.toPrecision(2))) })); };
  return {
    dots: all.map((m) => ({ slug: m.slug, name: m.name, maker: m.maker, x: VIEWS.map((v, k) => { const n = v.of(m); return n === undefined ? undefined : scales[k].px(n); }), y: py(m.index!), score: m.index!, reads: VIEWS.map((v) => { const n = v.of(m); return n === undefined ? 'Not measured yet' : v.show(n); }), says: says(m, EN) })),
    xs: [ticks(scales[0].px, money), ticks(scales[1].px, (n) => `${n} min`), ticks(scales[2].px, (n) => `${n}`)],
    ys: Array.from({ length: (y1 - y0) / 10 - 1 }, (_, i) => y0 + 10 * (i + 1)).map((n) => ({ at: py(n), label: `${n}` })),
    mid: { x: scales.map((sc) => sc.px(middle(sc.n))), y: py(middle(all.map((m) => m.index!))), score: middle(all.map((m) => m.index!)), task: middle(scales[0].n) },
  };
})();
export const MAP_NOTE = _('Up is a higher overall score. The dashed lines mark the middle model, and the lime corner is where a model beats it on both counts.');

export const day = new Date(`${CHECKED}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const SCALE = _('100 is as good as the best model on that list.');
export const SOURCE = `Scores and prices checked ${day}.`;
/** The same two lines in a language. */
export const scaleIn = (t: T = EN) => t(SCALE);
export const sourceIn = (t: T = EN) => t('Scores and prices checked {day}.', { day: t.date(CHECKED) });

/** The rows of the page, as HTML: built once on the server and again in the browser after every change. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** The place of the one model that is best in the most jobs, or -1 when two share that or nobody is ahead. The page, the PDF and the email mark only this one. */
export function takeOf(s: Sheet): number { const most = Math.max(...s.sides.map((x) => x.won)); const tops = s.sides.filter((x) => most > 0 && x.won === most); return tops.length === 1 ? s.sides.indexOf(tops[0]) : -1; }

/* The numbers that are not under the podium, as one plain table. A row where every model says the same is no difference, so it becomes a sentence under the table. */
const ROWS: Record<string, { label: string; note: string; show?: (c: Cell) => string }> = {
  index: { label: _('Overall score'), note: _('One broad test, more is better') }, speed: { label: _('Writing speed'), note: _('Tokens a second, pieces of words') },
  price: { label: _('API price'), note: _('A million tokens, read / written'), show: (c) => `${c.big} / ${/\$[\d.,]+/.exec(c.small)?.[0] ?? ''}` },
  context: { label: _('Reads at once'), note: _('Tokens in one conversation') }, open: { label: _('Open weights'), note: _('You can run it yourself') },
};
function numbers(s: Sheet, key: (i: number) => string, t: T): string {
  const two = s.sides.length === 2; const same: string[] = [];
  const rows = s.facts.filter((l) => ROWS[l.id] && l.cells.some((c) => c.big)).filter((l) => {
    const one = l.cells[0].big; if (!['context', 'open'].includes(l.id) || l.cells.some((c) => c.big !== one)) return true;
    same.push(l.id === 'context' ? t(two ? 'Both read up to {n} tokens at once.' : 'All three read up to {n} tokens at once.', { n: one }) : one === t('Yes') ? t(two ? 'You can download both and run them yourself.' : 'You can download all three and run them yourself.') : t(two ? 'Neither can be downloaded and run on your own servers.' : 'None of them can be downloaded and run on your own servers.')); return false; });
  return `<table class="cx-t"><thead><tr><td></td>${s.sides.map((x, i) => `<th scope="col">${key(i)}<span>${esc(x.name)}</span></th>`).join('')}</tr></thead><tbody>${rows.map((l) => `<tr data-line="${l.id}"><th scope="row">${esc(t(ROWS[l.id].label))}<small>${esc(t(ROWS[l.id].note))}</small></th>${l.cells.map((c) => `<td data-c${c.win ? ' class="is-w"' : c.big ? '' : ' class="is-no"'}><b>${c.big ? esc(ROWS[l.id].show?.(c) ?? c.big) : esc(t('No data'))}</b>${c.win ? `<span class="sr-only">${esc(t(', the best here'))}</span>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>${same.length ? `<p class="cx-same">${esc(same.join(' '))}</p>` : ''}`;
}

/** The numbers of one model on the map, for the corner of the chart. */
export function readout(slug: string, view: number, t: T = EN): string { const d = MAP.dots.find((x) => x.slug === slug); return d ? `<small>${esc(d.name)}</small><b>${d.score}</b><span>${esc(t('points'))}</span><em>${esc(dotIn(d, t).reads[view] ?? '')}</em>` : ''; }

/* The map: every model is a small mark, the ones on the sheet are keys with their names. Names that would sit on each other are moved apart, once for every view. */
const TALL = 380; const APART = 28;
function map(s: Sheet, take: number, mark: (maker: string) => string, t: T): { map: string; legend: string; lead: string; off: string } {
  const on = s.sides.map((x, i) => ({ i, dot: MAP.dots.find((d) => d.slug === x.slug), model: MODELS.find((m) => m.slug === x.slug)! })); const pins = on.flatMap((p) => (p.dot ? [{ i: p.i, dot: p.dot }] : []));
  const laid = VIEWS.map((_, v) => { const here = pins.filter((p) => p.dot.x[v] !== undefined).map((p) => ({ p, left: p.dot.x[v]! > 0.6, top: (1 - p.dot.y) * TALL, at: 0 })).sort((a, b) => a.top - b.top);
    /* a name that would sit on another one goes one line lower */
    here.forEach((h, k) => { h.at = h.top; const hit = () => here.slice(0, k).find((q) => q.left === h.left && Math.abs(q.p.dot.x[v]! - h.p.dot.x[v]!) < 0.36 && Math.abs(h.at - q.at) < APART - 0.5);
      for (let q = hit(), n = 0; q && n < 9; q = hit(), n++) h.at = q.at + APART; });
    const lift = here.length ? here.reduce((n, h) => n + h.at - h.top, 0) / here.length : 0; return new Map(here.map((h) => [h.p.i, { left: h.left, dy: Math.round(h.at - h.top - lift) }])); });
  const xs = (d: Dot) => d.x.map((x, v) => (x === undefined ? '' : `--x${v}:${x.toFixed(3)};`)).join(''); const gone = (d: Dot) => d.x.map((x, v) => (x === undefined ? ` no${v}` : '')).join('');
  const missing = on.filter((p) => !p.dot).map((p) => s.sides[p.i].name); const first = pins.find((p) => p.i === take) ?? pins[0];
  return {
    map: MAP.ys.map((y) => `<i class="cx-map__y" style="--at:${y.at.toFixed(3)}"><small>${y.label}</small></i>`).join('') + MAP.xs.map((set, v) => set.map((x) => `<i class="cx-map__x v${v}" style="--at:${x.at.toFixed(3)}"><small>${esc(axisLabel(x.label, v, t))}</small></i>`).join('')).join('')
      /* the corner where a model is better than the middle one on both counts */
      + `<i class="cx-q" style="${MAP.mid.x.map((x, v) => `--x${v}:${x.toFixed(3)};`).join('')}--y:${MAP.mid.y.toFixed(3)}">${VIEWS.map((v, k) => `<small class="v${k}">${esc(t(v.corner))}</small>`).join('')}</i>`
      + MAP.dots.filter((d) => !pins.some((p) => p.dot === d)).map((d) => `<button type="button" class="cx-dot${gone(d)}" data-add="${d.slug}" style="${xs(d)}--y:${d.y.toFixed(3)}" aria-label="${esc(t('Put {name} in: {says}', { name: d.name, says: dotIn(d, t).says }))}">${mark(d.maker)}</button>`).join('')
      + pins.map((p) => `<span class="cx-pin${p.i === take ? ' is-take' : ''}${gone(p.dot)}${laid.map((m, v) => (m.get(p.i)?.left ? ` l${v}` : '')).join('')}" style="${xs(p.dot)}--y:${p.dot.y.toFixed(3)};${laid.map((m, v) => `--d${v}:${m.get(p.i)?.dy ?? 0}px;`).join('')}"><i class="ky${p.i === take ? ' on' : ''}" aria-hidden="true">${mark(p.dot.maker)}</i><b>${esc(p.dot.name)}<span class="sr-only">: ${esc(dotIn(p.dot, t).says)}</span></b></span>`).join(''),
    /* the same models as a short list: how far each one is from the middle of the field */
    legend: on.map((p) => { const up = p.dot ? p.dot.score - MAP.mid.score : 0; const r = p.model.task === undefined ? 0 : p.model.task / MAP.mid.task; const price = money(p.model.task ?? 0, t.lang);
      const score = p.dot ? (up === 0 ? t('{n} points, level with the middle model', { n: p.dot.score }) : t(up > 0 ? '{n} points, {d} over the middle model' : '{n} points, {d} under the middle model', { n: p.dot.score, d: Math.abs(up) })) : '';
      const cost = r >= 1.05 ? t('{price} a task, {x} the middle price', { price, x: times(r, t) }) : r <= 0.95 ? t('{price} a task, {x} under the middle price', { price, x: times(1 / r, t) }) : t('{price} a task, the middle price', { price });
      return `<li${p.i === take ? ' class="is-take"' : ''}><i class="ky${p.i === take ? ' on' : ''}" aria-hidden="true">${mark(s.sides[p.i].maker)}</i><b>${esc(s.sides[p.i].name)}</b>${p.dot ? `<span>${esc(score)}</span>${r ? `<span>${esc(cost)}</span>` : ''}` : `<span>${esc(t('No score yet'))}</span>`}</li>`; }).join(''),
    lead: first ? first.dot.slug : '',
    off: missing.length ? t('Not on the map, no score yet: {names}.', { names: t.list(missing) }) : '',
  };
}

/* The two numbers under each model, out of the ones in `facts`, with a label short enough for a phone. */
const UNDER: Record<string, { label: string; unit: string }> = { task: { label: _('Price'), unit: '' }, minutes: { label: _('Time'), unit: _('min') } };
const TICK = '<svg class="cx-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.8l4.1 4.1 8.9-9.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';

export function html(s: Sheet, icon: (id: string) => string, t: T = EN): { take: string; why: string; on: number; cards: string; facts: string; jobs: string; map: string; legend: string; lead: string; off: string } {
  const empty = MOST - s.sides.length; const take = takeOf(s);
  const mark = (maker: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#mk-${maker}"></use></svg>`;
  const key = (i: number) => `<i class="ky${i === take ? ' on' : ''}" aria-hidden="true">${mark(s.sides[i].maker)}</i>`;
  return {
    /* a name like GPT-6.3 stays in one piece */
    take: s.take.split(' ').map((w) => (w.includes('-') ? `<span class="cx-nb">${esc(w)}</span>` : esc(w))).join(' '), on: take,
    /* the reasons, one short line each: a check for what speaks for the answer, the key of a model where the line is about that one */
    why: s.points.map((p) => `<li>${p.yes ? TICK : p.who < 0 ? '' : key(p.who)}<span>${esc(p.text)}${p.value ? ` <b>${esc(p.value)}</b>` : ''}</span></li>`).join(''),
    /* a podium: the key of each model stands on the jobs it wins, so the one that wins the most stands the highest. Under the ground what the model is, the price and the time. */
    cards: s.sides.map((x, i) => { const wins = s.jobs.filter((l) => l.cells[i].win);
      const rows = s.facts.filter((l) => UNDER[l.id]).map((l) => { const c = l.cells[i];
        return `<div${c.win ? ' class="is-w"' : c.big ? '' : ' class="is-no"'}><dt>${esc(t(UNDER[l.id].label))}<span> ${esc(t('per task'))}</span></dt><dd>${c.big ? esc(c.big) + (UNDER[l.id].unit ? ` ${esc(t(UNDER[l.id].unit))}` : '') : esc(t('No data'))}${c.win ? `<span class="sr-only">${esc(t(', the best here'))}</span>` : ''}</dd></div>`; }).join('');
      return `<article class="cx-c${i === take ? ' is-take' : ''}"><div class="cx-c__p">${key(i)}<div class="cx-c__j"><header><h3><a href="${t.path(`/models/${x.slug}/`)}">${esc(x.name)}</a></h3><p>${esc(x.line).replace(/\d.*$/, '<b>$&</b>')}</p></header>${wins.length ? `<ul>${wins.map((l) => `<li>${icon(l.id)}<span>${esc(l.label)}</span></li>`).join('')}</ul>` : ''}</div></div><p class="cx-c__w">${esc(inShort(MODELS.find((m) => m.slug === x.slug)!, t))}</p><dl>${rows}</dl></article>`; }).join('')
      + (empty ? `<div class="cx-c is-free"><div class="cx-c__p"><i aria-hidden="true"></i></div><p><b>${esc(t('Add a third'))}</b><small>${esc(t('Choose it at the top.'))}</small></p></div>` : ''),
    facts: numbers(s, key, t), jobs: grid(s.sides.map((x) => MODELS.find((m) => m.slug === x.slug)!), { icon, key: (_m, i) => key(i), wins: (job, i) => !!s.jobs.find((l) => l.id === job.id)?.cells[i].win, won: s.sides.map((x) => x.won), of: s.jobs.length, take }, t), ...map(s, take, mark, t),
  };
}
