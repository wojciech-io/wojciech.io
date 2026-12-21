// Translates the words of the model pages with DeepL: the strings src/lib/models-i18n-keys.ts finds in the code and
// the data, into every table in src/data/models-i18n/ that lacks them. Only missing strings are sent, so a second run
// costs nothing. A count is sent once for every plural form of the language, with a sample number in place of {n}.
//
//   DEEPL_API_KEY=... node --experimental-strip-types --no-warnings --import ./scripts/i18n/_register.mjs scripts/i18n/translate-models.mjs [--dry] [pl de ...]
//
// --dry counts the characters and sends nothing. The run does not start when it would send more than CAP characters,
// and every request checks the cap again. The key is read from the environment only and never printed.
// Polish is then read by a person: the run lists the Polish lines that polish-pl-voice.mjs would change.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const CAP = 300_000;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR = join(ROOT, 'src/data/models-i18n');
const dry = process.argv.includes('--dry');
/* --redo sends again every translated string that has a placeholder, for the languages named */
const redo = process.argv.includes('--redo');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));

const { modelKeys, dataKeys } = await import(join(ROOT, 'src/lib/models-i18n-keys.ts'));
const { MODEL_LANGS, LANG_META } = await import(join(ROOT, 'src/lib/models-i18n.ts'));
const { PATTERNS: PL_VOICE } = await import(join(ROOT, 'scripts/i18n/polish-pl-voice.mjs'));

const KEY = process.env.DEEPL_API_KEY;
if (!KEY && !dry) { console.error('DEEPL_API_KEY is not set. Set it in the environment first.'); process.exit(1); }
const HOST = KEY?.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';
const TARGET = { pl: 'PL', de: 'DE', es: 'ES', it: 'IT', dk: 'DA', no: 'NB', jp: 'JA', ar: 'AR' };
/* the site says "ty" in Polish, "Sie" in German, tú and tu in Spanish and Italian, and is polite in Japanese */
const FORMALITY = { pl: 'prefer_less', de: 'prefer_more', es: 'prefer_less', it: 'prefer_less', jp: 'prefer_more' };

/* Names that are never translated. They go to DeepL inside an ignored tag and come back as they were. */
const KEEP = ['Artificial Analysis', 'Terminal-Bench', 'LiveBench', 'SWE-bench', 'Epoch AI', 'Arena', 'ChatGPT', 'Claude', 'Gemini', 'Grok', 'OpenAI', 'Anthropic', 'Google', 'xAI', 'DeepSeek', 'Mistral', 'YouTube', 'Instagram', 'LinkedIn', 'PowerPoint', 'Excel', 'API', 'PDF', 'CRM', 'Slow Monday', 'Wojciech Luszczynski'];
/* A placeholder goes as an empty tag, so DeepL leaves it whole and puts the sentence around it. A count is sent with a
   number, so the words around it take the right form. */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
/* markup in a string (<mark>) is kept as markup; everything else is text */
const TAG = /<\/?[a-z][^>]*>/g;
function encode(en, n) {
  const parts = []; let last = 0;
  for (const m of en.matchAll(TAG)) { parts.push(esc(en.slice(last, m.index)), m[0]); last = m.index + m[0].length; }
  parts.push(esc(en.slice(last)));
  let s = parts.join('');
  for (const w of KEEP) s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}>"=-])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}-])`, 'gu'), `<x id="=${w}">${w}</x>`);
  return s.replace(/\{(\w+)\}/g, (_, k) => (k === 'n' && n !== undefined ? `<x id="n">${n}</x>` : `<x id="${k}"/>`));
}
const decode = (out) => unesc(out.replace(/<x id="(=?)([^"]+)"(?:\s*\/>|>[\s\S]*?<\/x>)/g, (_, lit, k) => (lit ? k : `{${k}}`)));

/* "I need ..." is translated whole, so the phrase after it takes the right case, and then the words of "I need" are cut off */
const NEED = {
  pl: /^Potrzebuję\s+/u, de: /^Ich brauche\s+/u, es: /^Necesito\s+/u, it: /^(Ho bisogno di|Mi serve|Mi servono)\s+/u,
  dk: /^Jeg har brug for\s+/u, no: /^Jeg trenger\s+/u, ar: /^(أحتاج إلى|أحتاج)\s+/u, jp: /(が必要です|が必要|を必要としています)。?$/u,
};

/* A sample number for every plural form of a language. */
function samples(lang) {
  const rules = new Intl.PluralRules(LANG_META[lang].intl); const out = {};
  for (const n of [1, 2, 3, 5, 0, 11, 21, 22, 100, 101]) { const c = rules.select(n); if (!(c in out)) out[c] = n; }
  return out;
}

let sent = 0;
async function deepl(lang, texts, context) {
  const size = texts.reduce((n, t) => n + t.length, 0);
  if (sent + size > CAP) throw new Error(`stopped: ${sent + size} characters would pass the cap of ${CAP}`);
  sent += size;
  const body = new URLSearchParams();
  texts.forEach((t) => body.append('text', t));
  body.append('target_lang', TARGET[lang]); body.append('source_lang', 'EN');
  body.append('tag_handling', 'xml'); body.append('ignore_tags', 'x'); body.append('preserve_formatting', '1');
  if (FORMALITY[lang]) body.append('formality', FORMALITY[lang]);
  if (context) body.append('context', context);
  /* too many requests, or the service busy: wait a little longer each time, then ask again */
  let res;
  for (let wait = 1; ; wait *= 2) {
    res = await fetch(`${HOST}/v2/translate`, { method: 'POST', headers: { Authorization: `DeepL-Auth-Key ${KEY}` }, body });
    if (![429, 503].includes(res.status) || wait > 32) break;
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  if (!res.ok) throw new Error(`DeepL ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).translations.map((t) => t.text);
}
async function usage() {
  if (!KEY) return null;
  const r = await fetch(`${HOST}/v2/usage`, { headers: { Authorization: `DeepL-Auth-Key ${KEY}` } });
  return r.ok ? r.json() : null;
}

const CONTEXT = {
  page: 'Short interface texts of a web page that helps people choose an AI model for a job, with prices, scores out of 100 and a comparison tool. Plain, direct words; the reader is addressed as you. "Job" means a kind of work, such as slides or finance.',
  say: 'Each text is typed into a search box on a page that recommends an AI model for a job. Keep it short and natural.',
  data: 'A one-sentence description of a public benchmark that scores AI models.',
};

const keys = [...modelKeys(ROOT), ...dataKeys(ROOT).map((en) => ({ en, data: true }))];
const idOf = (k) => (k.plural ? k.plural[1] : k.en);
const textOf = (k, lang) => (k.say ? `I need ${k.en}.` : k.en);
const ids = new Set(keys.map(idOf));
const plan = [];
for (const lang of MODEL_LANGS.filter((l) => !only.length || only.includes(l))) {
  const file = join(DIR, `${lang}.json`); let table = {}; try { table = JSON.parse(readFileSync(file, 'utf8')); } catch { /* a new table */ }
  /* a string the pages no longer say, or a list description the Saturday refresh replaced, leaves the table */
  const stale = Object.keys(table).filter((k) => !ids.has(k)); for (const k of stale) delete table[k];
  if (stale.length && !dry) writeFileSync(file, `${JSON.stringify(table, null, 2)}\n`);
  plan.push({ lang, file, table, todo: keys.filter((k) => table[idOf(k)] === undefined || (redo && !k.plural && /\{\w+\}/.test(k.en) && typeof table[idOf(k)] === 'string')) });
}
/* everything is counted first: the run fits under the cap or does not start */
const cost = (p, k) => (k.plural ? Object.values(samples(p.lang)).reduce((n, s) => n + encode(s === 1 ? k.plural[0] : k.plural[1], s).length, 0) : encode(textOf(k, p.lang)).length);
const total = plan.reduce((n, p) => n + p.todo.reduce((m, k) => m + cost(p, k), 0), 0);
console.log(`translate-models: ${plan.map((p) => `${p.lang} ${p.todo.length}`).join(', ')} strings, about ${total} characters (cap ${CAP}).`);
if (total > CAP) { console.error('translate-models: that is over the cap, nothing was sent.'); process.exit(1); }
if (dry) process.exit(0);

const before = await usage();
console.log(`translate-models: DeepL usage before: ${before?.character_count ?? '?'} of ${before?.character_limit ?? '?'}.`);
const odd = [];
for (const p of plan) {
  if (!p.todo.length) continue;
  for (const group of ['page', 'say', 'data']) {
    const list = p.todo.filter((k) => !k.plural && (k.say ? 'say' : k.data ? 'data' : 'page') === group);
    for (let i = 0; i < list.length; i += 50) {
      const chunk = list.slice(i, i + 50);
      const out = await deepl(p.lang, chunk.map((k) => encode(textOf(k, p.lang))), CONTEXT[group]);
      chunk.forEach((k, j) => {
        let s = decode(out[j]);
        if (k.say) { const cut = s.replace(/[.。]$/u, '').replace(NEED[p.lang], ''); if (cut === s.replace(/[.。]$/u, '')) odd.push(`${p.lang}: "${k.en}" -> "${s}"`); s = cut; }
        p.table[k.en] = s;
      });
    }
  }
  for (const k of p.todo.filter((x) => x.plural)) {
    const forms = samples(p.lang); const cats = Object.keys(forms);
    const out = await deepl(p.lang, cats.map((c) => encode(forms[c] === 1 ? k.plural[0] : k.plural[1], forms[c])), CONTEXT.page);
    const entry = Object.fromEntries(cats.map((c, j) => [c, decode(out[j])]));
    p.table[k.plural[1]] = cats.length === 1 ? entry.other : entry;
  }
  writeFileSync(p.file, `${JSON.stringify(p.table, null, 2)}\n`);
  console.log(`translate-models: ${p.lang} +${p.todo.length}`);
}
const after = await usage();
console.log(`translate-models: sent ${sent} characters. DeepL usage after: ${after?.character_count ?? '?'} of ${after?.character_limit ?? '?'}.`);
if (odd.length) console.log(`translate-models: "I need" was not where it was expected, read these:\n  ${odd.join('\n  ')}`);
/* the Polish lines the voice pass of the articles would change, for a person to read: on short labels its rules can break a phrase */
const pl = plan.find((p) => p.lang === 'pl');
if (pl) for (const [en, v] of Object.entries(pl.table)) for (const s of typeof v === 'string' ? [v] : Object.values(v)) {
  let x = s; for (const [re, to] of PL_VOICE) x = x.replace(re, to);
  if (x !== s) console.log(`polish-pl-voice would change: "${s}" -> "${x}" (${en})`);
}
