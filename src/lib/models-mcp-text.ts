// The answers of the MCP server as short text. It carries every number an assistant needs, because not every client reads
// the structured data next to it. English on purpose: the assistant says it again in the language of the person.
import { money } from './models';
import type { Advice, Credit, Full, compareModels, getModel, recommendModel, searchModels } from './models-mcp';

const price = (p: { price: number; price_unit: string }) => `${money(p.price)} ${p.price_unit}`;
const foot = (a: { checked_on: string; cite: string; sources: Credit[] }) => [`Checked: ${a.checked_on}.`, a.sources.length ? `Sources: ${a.sources.map((s) => s.name).join(', ')}.` : '', `Link: ${a.cite}`].filter(Boolean).join('\n');
const SPEC: Record<string, [string, (v: number) => string]> = {
  overall_score: ['Overall score', String], average_task_usd: ['An average task', money], average_task_minutes: ['Time of an average task', (v) => `${Math.round(v)} min`], context_tokens: ['Context', (v) => `${v} tokens`],
  usd_per_million_tokens_in: ['A million tokens in', money], usd_per_million_tokens_out: ['A million tokens out', money], tokens_per_second: ['Speed', (v) => `${v} tokens a second`],
};
/** What cannot be said about a model, in one or two lines. */
function gaps(m: Full): string[] {
  const kept = m.missing.filter((x) => x.reason === 'not_shareable'); const none = m.missing.filter((x) => x.reason === 'no_data'); const say = (l: typeof kept) => l.map((x) => x.field.replace(/^(specs|places)\./, '').replace(/_/g, ' ')).join(', ');
  const by = [...new Set(kept.flatMap((x) => (x.source ?? '').split(', ')))].join(' and ');
  return [kept.length ? `Not passed on, because we have no permission from ${by}: ${say(kept)}. What we have is on the page: ${m.url}` : '', none.length ? `No data: ${say(none)}.` : ''].filter(Boolean);
}
function one(m: Full): string {
  const specs = Object.entries(m.specs ?? {}).flatMap(([k, v]) => (typeof v === 'number' && SPEC[k] ? [`- ${SPEC[k][0]}: ${SPEC[k][1](v)}`] : []));
  return [`**${m.name}** (${m.maker}, ${m.kind} model)`, m.retired_on ? `Its maker retired it on ${m.retired_on}. Do not recommend it.` : '', ...specs,
    ...m.places.map((p) => `- ${p.job_name}: number ${p.rank} of ${p.of}, ${p.points} of 100 points, ${price(p)}`), ...gaps(m), m.maker_prices ? `Prices from the maker: ${m.maker_prices}` : ''].filter(Boolean).join('\n');
}
export const modelText = (a: ReturnType<typeof getModel>) => `${one(a.model)}\n\n${foot(a)}`;

export function comparisonText(a: ReturnType<typeof compareModels>): string {
  const lines = a.by_job.map((j) => `- ${j.job_name}: ${Object.entries(j.points).map(([n, p]) => `${n} ${p ?? 'not ranked'}`).join(', ')}. ${j.leader ? `Better: ${j.leader}` : Object.values(j.points).includes(null) ? 'No winner, because not all of them are ranked here' : 'Level'}.`);
  const head = lines.length ? `Rankings that may be passed on and have at least two of them: ${lines.length}. Points of 100.` : 'No ranking that may be passed on has two of them, so there is no winner to name here.';
  return [head, ...lines, '', a.models.map(one).join('\n\n'), '', foot(a)].join('\n');
}

const pick = (o: Advice) => `**${o.name}** (${o.maker}), ${price(o)}, ${o.points} of 100 points`;
export function adviceText(a: ReturnType<typeof recommendModel>): string {
  if (a.status === 'ask_first') return ['Not enough to pick a model yet. Ask the person, in their language:', ...a.questions.map((q, i) => `${i + 1}. ${q.ask} (${q.choices.join(' / ')})`), 'Then call recommend_model again with the answers.', ...a.not_counted, '', `Or they can choose on the page: ${a.cite}`].join('\n');
  const jobs = a.jobs.map((j) => {
    if (j.answer) return [`${j.job_name}`, `Take: ${pick(j.answer)}.`, `Why: ${j.why}`, j.cheaper ? `Cheaper: ${pick(j.cheaper)}. ${j.cheaper.times_cheaper} times cheaper.` : 'Cheaper: none that still holds up.', `Next step: ${j.next_step.do} ${j.next_step.url}`].join('\n');
    if (j.missing[0]?.reason === 'no_data') return `${j.job_name}\nNo model of these makers is ranked for this. ${j.url}`;
    return [`${j.job_name}`, `No pick can be passed on here: the full ranking uses ${j.missing[0]?.source}, and we have no permission to share that.`, ...j.open_lists.map((l) => `${l.source}, one test only (${l.test}) ${l.top.slice(0, 3).map((r) => `${r.name} ${r.score}`).join(', ')}.`), `Next step: ${j.next_step.do} ${j.next_step.url}`].join('\n');
  });
  return [jobs.join('\n\n'), a.not_counted.join('\n'), foot(a)].filter(Boolean).join('\n\n');
}

export const searchText = (a: ReturnType<typeof searchModels>) => [a.missing.length ? `Which models are ranked for this cannot be passed on, because the ranking uses ${a.missing[0].source} and we have no permission to share that. The ranking is at ${a.missing[0].read_it_at}` : a.total ? `${a.total} found${a.total > a.models.length ? `, the first ${a.models.length}` : ''}:` : 'Nothing found. The model may not be in the encyclopedia: do not guess its numbers.',
  ...a.models.map((m) => `- ${m.name} (${m.maker}, ${m.kind}${m.retired_on ? `, retired ${m.retired_on}` : ''}) ${m.url}`), '', foot(a)].join('\n');
