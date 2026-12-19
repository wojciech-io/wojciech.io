// What somebody needs, in their own words, turned into jobs we have a ranking for. Word lists, no model call:
// it answers at once, costs nothing and always picks from the same public scores as the rest of the page.
import { JOBS, MODELS, type Job, type Model } from '../data/models';
import { BUNDLES, SAY, WEAK, WORDS } from '../data/model-takes';

export interface Ask { jobs: Job[]; lead?: 'best' | 'value' | 'cheap'; makers: string[]; models: Model[] }

export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l');
const split = (s: string) => (plain(s).match(/[\p{L}\p{N}][\p{L}\p{N}.-]*/gu) ?? []).map((t) => t.replace(/[.-]+$/, ''));
const hits = (list: string, token: string) => list.split(' ').some((w) => w && (w[0] === '=' ? token === w.slice(1) : token.startsWith(w)));
const MAKER_WORD: Record<string, string> = { claude: 'anthropic', anthropic: 'anthropic', chatgpt: 'openai', gpt: 'openai', openai: 'openai', gemini: 'google', google: 'google', grok: 'xai', xai: 'xai', deepseek: 'deepseek', mistral: 'mistral', qwen: 'alibaba', kimi: 'moonshot' };
const CHEAP = 'cheap =free afford inexpensive tani najtan darmo';
const VALUE = '=value everyday =daily reasonabl oplacal';
const BEST = '=best top-notch najleps';

const alias = (m: Model) => { const n = plain(m.name); const x = [n, n.replace(/^(claude|gemini) /, '')]; return [...x, ...x.map((y) => y.replace(/-/g, ' '))]; };
const byLength = [...MODELS].sort((a, b) => b.name.length - a.name.length);

export function understand(text: string): Ask {
  let line = ` ${split(text).join(' ')} `;
  const models = byLength.flatMap((m) => { const a = alias(m).find((x) => line.includes(` ${x} `)); if (!a) return []; const at = line.indexOf(` ${a} `); line = line.replace(` ${a} `, ` ${'_'.repeat(a.length)} `); return [{ m, at }]; })
    .sort((a, b) => a.at - b.at).map((x) => x.m);
  let cheap = /\b(on a|low|tight|small|no|zero) budget\b/.test(line);
  if (cheap) line = line.replace(/\b(on a|low|tight|small|no|zero) budget\b/, ' ');
  const tokens = line.split(' ').filter(Boolean);
  cheap ||= tokens.some((t) => hits(CHEAP, t));
  const find = (lists: Record<string, string>) => { const out: string[] = []; for (const t of tokens) for (const [job, list] of Object.entries(lists)) if (!out.includes(job) && hits(list, t)) out.push(job); return out; };
  let ids = find(WORDS);
  if (!ids.length) { const b = Object.keys(BUNDLES).find((w) => tokens.some((t) => t.startsWith(w))); ids = b ? BUNDLES[b] : find(WEAK).slice(0, 1); }
  const makers = [...new Set(tokens.flatMap((t, i) => (MAKER_WORD[t] && !(t === 'google' && /^ads?$/.test(tokens[i + 1] ?? '')) ? [MAKER_WORD[t]] : [])))];
  return {
    jobs: ids.slice(0, 4).map((id) => JOBS.find((j) => j.id === id)!),
    lead: cheap ? 'cheap' : tokens.some((t) => hits(VALUE, t)) ? 'value' : tokens.some((t) => hits(BEST, t)) ? 'best' : undefined,
    makers, models,
  };
}

/** Lines to offer while somebody types: the ones that begin with it first, then the ones that share its words, then its job. */
export function suggest(text: string, limit = 5): string[] {
  const q = plain(text).trim(); if (!q) return SAY.slice(0, limit).map((s) => s.text);
  const words = split(text).filter((w) => w.length > 1 && !['an', 'the', 'for', 'my', 'of', 'to', 'with'].includes(w)); const ids = understand(text).jobs.map((j) => j.id);
  return SAY.map((s, i) => { const p = plain(s.text); const t = split(s.text); const same = words.filter((w) => t.some((x) => x.startsWith(w))).length;
    return { s, i, n: (p.startsWith(q) ? 100 : 0) + (words.length && same === words.length ? 20 : 0) + same * 4 + (s.jobs.some((j) => ids.includes(j)) ? 2 : 0) }; })
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, limit).map((x) => x.s.text);
}
