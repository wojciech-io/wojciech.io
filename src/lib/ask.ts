// What somebody needs, in their own words, turned into jobs we have a ranking for. Word lists, no model call:
// it answers at once, costs nothing and always picks from the same public scores as the rest of the page.
import { JOBS, MODELS, type Job, type Model } from '../data/models';
import { BUNDLES, SAY, WEAK, WORDS } from '../data/model-takes';
import { MORE_BEST, MORE_BUNDLES, MORE_CHEAP, MORE_LANGS, MORE_VALUE, MORE_WEAK, MORE_WORDS, MORE_WRITE } from '../data/model-words';
import { EN, type T } from './models-i18n';

export interface Ask { jobs: Job[]; lead?: 'best' | 'value' | 'cheap'; makers: string[]; models: Model[] }

/* the letters of Danish, Norwegian and German that do not fall apart into a letter and an accent */
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/ß/g, 'ss');
const split = (s: string) => (plain(s).match(/[\p{L}\p{N}][\p{L}\p{N}.-]*/gu) ?? []).map((t) => t.replace(/[.-]+$/, ''));
/* Japanese and Arabic words are found anywhere in the line: those languages join their words without a space */
const joined = (w: string) => /[^\p{Script=Latin}\p{N}=.-]/u.test(w);
const hits = (list: string, token: string, line = '') => list.split(' ').some((w) => w && (joined(w) ? line.includes(w) : w[0] === '=' ? token === w.slice(1) : token.startsWith(w)));
const MAKER_WORD: Record<string, string> = { claude: 'anthropic', anthropic: 'anthropic', chatgpt: 'openai', gpt: 'openai', openai: 'openai', gemini: 'google', google: 'google', grok: 'xai', xai: 'xai', deepseek: 'deepseek', mistral: 'mistral', qwen: 'alibaba', kimi: 'moonshot' };
const CHEAP = 'cheap =free afford inexpensive tani najtan darmo';
const VALUE = '=value everyday =daily reasonabl oplacal';
const BEST = '=best top-notch najleps';
const WRITE = 'writ =wrote napis =pisze =pisac';
const LANDING = plain('landing ランディング هبوط');
/* somebody who names the language of the page wants it built, whatever the verb */
const BUILT = '=html =css =react javascript typescript';

/** The word lists of a language: English and Polish for every page, and the language of the page on top. */
function lists(lang: T['lang']) {
  const i = (MORE_LANGS as readonly string[]).indexOf(lang); const more = (x: Record<string, string[]>) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plain(v[i])]));
  if (i < 0) return { words: WORDS, weak: WEAK, cheap: CHEAP, value: VALUE, best: BEST, write: WRITE, bundles: BUNDLES };
  const add = (a: Record<string, string>, b: Record<string, string>) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, [a[k], b[k]].filter(Boolean).join(' ')]));
  return { words: add(WORDS, more(MORE_WORDS)), weak: add(WEAK, more(MORE_WEAK)), cheap: `${CHEAP} ${plain(MORE_CHEAP)}`, value: `${VALUE} ${plain(MORE_VALUE)}`, best: `${BEST} ${plain(MORE_BEST)}`, write: `${WRITE} ${plain(MORE_WRITE)}`, bundles: { ...BUNDLES, ...MORE_BUNDLES } };
}

const alias = (m: Model) => { const n = plain(m.name); const x = [n, n.replace(/^(claude|gemini) /, '')]; return [...x, ...x.map((y) => y.replace(/-/g, ' '))]; };
const byLength = [...MODELS].sort((a, b) => b.name.length - a.name.length);

/** `t`: the language of the page. A line it offered in that language counts for its jobs as it is. */
export function understand(text: string, t: T = EN): Ask {
  const L = lists(t.lang);
  let line = ` ${split(text).join(' ')} `;
  const models = byLength.flatMap((m) => { const a = alias(m).find((x) => line.includes(` ${x} `)); if (!a) return []; const at = line.indexOf(` ${a} `); line = line.replace(` ${a} `, ` ${'_'.repeat(a.length)} `); return [{ m, at }]; })
    .sort((a, b) => a.at - b.at).map((x) => x.m);
  let cheap = /\b(on a|low|tight|small|no|zero) budget\b/.test(line);
  if (cheap) line = line.replace(/\b(on a|low|tight|small|no|zero) budget\b/, ' ');
  const tokens = line.split(' ').filter(Boolean);
  cheap ||= tokens.some((x) => hits(L.cheap, x, line));
  const find = (lists: Record<string, string>) => { const out: string[] = []; for (const x of tokens) for (const [job, list] of Object.entries(lists)) if (!out.includes(job) && hits(list, x, line)) out.push(job); return out; };
  const said = t.lang === 'en' ? [] : SAY.filter((s) => line.includes(` ${split(t(s.text)).join(' ')} `)).flatMap((s) => s.jobs);
  let ids = [...new Set([...said, ...find(L.words)])];
  if (!ids.length) { const b = Object.keys(L.bundles).find((w) => tokens.some((x) => x.startsWith(w))); ids = b ? L.bundles[b] : find(L.weak).slice(0, 1); }
  /* "who writes my landing page" is about its words first, and the page after them */
  const has = (list: string) => tokens.some((x) => hits(list, x, line));
  if (!said.length && ids.length === 1 && ids[0] === 'frontend' && has(L.write) && has(LANDING) && !has(BUILT)) ids = ['copy', 'frontend'];
  const makers = [...new Set(tokens.flatMap((x, i) => (MAKER_WORD[x] && !(x === 'google' && /^ads?$/.test(tokens[i + 1] ?? '')) ? [MAKER_WORD[x]] : [])))];
  return {
    jobs: ids.slice(0, 4).map((id) => JOBS.find((j) => j.id === id)!),
    lead: cheap ? 'cheap' : tokens.some((x) => hits(L.value, x, line)) ? 'value' : tokens.some((x) => hits(L.best, x, line)) ? 'best' : undefined,
    makers, models,
  };
}

/** Lines to offer while somebody types: the ones that begin with it first, then the ones that share its words, then its job. */
export function suggest(text: string, limit = 5, t: T = EN): string[] {
  const say = SAY.map((s) => ({ ...s, text: t(s.text) }));
  const q = plain(text).trim(); if (!q) return say.slice(0, limit).map((s) => s.text);
  const words = split(text).filter((w) => w.length > 1 && !['an', 'the', 'for', 'my', 'of', 'to', 'with'].includes(w)); const ids = understand(text, t).jobs.map((j) => j.id);
  return say.map((s, i) => { const p = plain(s.text); const x = split(s.text); const same = words.filter((w) => x.some((y) => y.startsWith(w))).length;
    return { s, i, n: (p.startsWith(q) ? 100 : 0) + (words.length && same === words.length ? 20 : 0) + same * 4 + (s.jobs.some((j) => ids.includes(j)) ? 2 : 0) }; })
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, limit).map((x) => x.s.text);
}
