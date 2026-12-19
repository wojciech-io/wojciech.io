// What a model is, in plain words: for the model pages and the compare tool. Every sentence comes from the numbers in
// models.json, so a new model gets its description on its own and a new score changes it.
import { MAKERS, MODELS, type Model } from '../data/models';
import { jobsOf, makerName, money, tokens } from './models';

/** The third of the field a number falls into, counted from the smallest: 0, 1 or 2. */
function third(of: (m: Model) => number | undefined, m: Model): 0 | 1 | 2 | undefined {
  const n = of(m); if (n === undefined) return undefined;
  const all = MODELS.flatMap((x) => of(x) ?? []); return Math.min(2, Math.floor((3 * all.filter((x) => x < n).length) / all.length)) as 0 | 1 | 2;
}
const middle = (of: (m: Model) => number | undefined) => { const a = MODELS.flatMap((x) => of(x) ?? []).sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
const from = (m: Model) => { const app = MAKERS[m.maker]?.app; return `${makerName(m.maker)}${app ? `, the maker of ${app}` : ''}`; };

const LEVEL = ['Weaker on hard tasks', 'In the middle of the field', 'One of the strongest']; /* the price against every model on the site, said so: the cheapest of two can still cost more than most */
const PRICE = ['cheaper than most', 'mid-priced', 'pricier than most'];
/** One short line: how strong it is and what it costs. */
export function inShort(m: Model): string {
  const level = third((x) => x.index, m); const price = third((x) => x.task, m);
  return `${level === undefined ? 'Not scored overall yet' : LEVEL[level]}${price === undefined ? '' : `, ${PRICE[price]}`}.`;
}

/** The description on the page of a model. `good` and `bad` are empty when the lists say nothing about it. */
export function about(m: Model): { what: string; good: string; bad: string } {
  const low = (s: string) => s.toLowerCase(); const jobs = jobsOf(m.name); const top = jobs.filter((j) => j.rank <= 3).slice(0, 3);
  /* a token is about three quarters of a word, and a page about 500 words */
  const pages = m.context ? Math.round((m.context * 0.75) / 500 / 250) * 250 : 0;
  const what = [`${m.name} is a language model from ${from(m)}. You ask in plain words, and it writes, analyses or codes.`,
    pages ? `It can read about ${pages.toLocaleString('en-US')} pages at once (${tokens(m.context!)} tokens).` : '', m.open ? 'Its weights are open, so you can run it on your own servers.' : ''].filter(Boolean).join(' ');
  /* a best result in the lower half of a list is no reason to pick the model, so it is not called good */
  const best = jobs[0]; const fair = best && best.rank / best.of <= 0.5;
  const good = [top.length ? `${top.map((j, i) => (i ? low(j.job.name) : j.job.name)).join(', ')}. It is in the top three there.` : fair ? `${best.job.name}, its best result: number ${best.rank} of ${best.of}.` : '',
    third((x) => x.task, m) === 0 ? `Simple work in large amounts: an average task costs ${money(m.task!)}.` : ''].filter(Boolean).join(' ');
  const worst = [...jobs].sort((a, b) => b.rank / b.of - a.rank / a.of)[0]; const dear = third((x) => x.task, m) === 2; const slow = third((x) => x.minutes, m) === 2; const times = dear ? m.task! / middle((x) => x.task) : 0;
  const bad = [dear ? `An average task costs ${money(m.task!)}${times >= 1.5 ? `, about ${times.toFixed(1).replace('.0', '')} times the middle price here` : ''}.` : '', slow ? `It takes about ${Math.round(m.minutes!)} minutes for an average task, longer than most.` : '',
    worst && worst !== best && worst.rank / worst.of > 0.6 ? `Its weakest result is ${low(worst.job.name)}: number ${worst.rank} of ${worst.of}.` : ''].filter(Boolean).slice(0, 2).join(' ');
  return { what, good, bad };
}
