// Translates the words of the pack pages, the mail with the link and the download page with DeepL: the strings
// src/lib/models-i18n-keys.ts finds in PACK_SOURCES (src/lib/packs-i18n.ts), into every table in src/data/packs-i18n/
// that lacks them. Only missing strings are sent, so a second run costs nothing. Polish is written by hand and is left
// alone unless it is named.
//
//   DEEPL_API_KEY=... node --experimental-strip-types --no-warnings --import ./scripts/i18n/_register.mjs scripts/i18n/translate-packs.mjs [--dry] [de es ...]
//
// --dry counts the characters and sends nothing. The run does not start when it would send more than CAP characters.
// The key is read from the environment only and never printed.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const CAP = 60_000;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR = join(ROOT, 'src/data/packs-i18n');
const dry = process.argv.includes('--dry');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));

const { keysIn } = await import(join(ROOT, 'src/lib/models-i18n-keys.ts'));
const { PACK_SOURCES } = await import(join(ROOT, 'src/lib/packs.ts'));
const { MODEL_LANGS: PACK_LANGS, LANG_META } = await import(join(ROOT, 'src/lib/models-i18n.ts'));

const KEY = process.env.DEEPL_API_KEY;
if (!KEY && !dry) { console.error('DEEPL_API_KEY is not set. Set it in the environment first.'); process.exit(1); }
const HOST = KEY?.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';
const TARGET = { pl: 'PL', de: 'DE', es: 'ES', it: 'IT', dk: 'DA', no: 'NB', jp: 'JA', ar: 'AR' };
/* the site says "ty" in Polish, "Sie" in German, tú and tu in Spanish and Italian, and is polite in Japanese */
const FORMALITY = { pl: 'prefer_less', de: 'prefer_more', es: 'prefer_less', it: 'prefer_less', jp: 'prefer_more' };
/* names that are never translated: they go inside an ignored tag and come back as they were */
const KEEP = ['Claude Code', 'Claude', 'README.md', 'wojciech.io', 'hello@wojciech.io', 'Wojciech Luszczynski', 'CFO', 'Head of Finance'];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const TAG = /<\/?[a-z][^>]*>/g;
function encode(en, n) {
  const parts = []; let last = 0;
  for (const m of en.matchAll(TAG)) { parts.push(esc(en.slice(last, m.index)), m[0]); last = m.index + m[0].length; }
  parts.push(esc(en.slice(last)));
  let s = parts.join('');
  for (const w of KEEP) s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}>"=@.-])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}-])`, 'gu'), `<x id="=${w}">${w}</x>`);
  return s.replace(/\{(\w+)\}/g, (_, k) => (k === 'n' && n !== undefined ? `<x id="n">${n}</x>` : `<x id="${k}"/>`));
}
const decode = (out) => unesc(out.replace(/<x id="(=?)([^"]+)"(?:\s*\/>|>[\s\S]*?<\/x>)/g, (_, lit, k) => (lit ? k : `{${k}}`)));

function samples(lang) {
  const rules = new Intl.PluralRules(LANG_META[lang].intl); const out = {};
  for (const n of [1, 2, 3, 5, 0, 7, 11, 21, 22, 100]) { const c = rules.select(n); if (!(c in out)) out[c] = n; }
  return out;
}

let sent = 0;
async function deepl(lang, texts) {
  const size = texts.reduce((n, t) => n + t.length, 0);
  if (sent + size > CAP) throw new Error(`stopped: ${sent + size} characters would pass the cap of ${CAP}`);
  sent += size;
  const body = new URLSearchParams();
  texts.forEach((t) => body.append('text', t));
  body.append('target_lang', TARGET[lang]); body.append('source_lang', 'EN');
  body.append('tag_handling', 'xml'); body.append('ignore_tags', 'x'); body.append('preserve_formatting', '1');
  if (FORMALITY[lang]) body.append('formality', FORMALITY[lang]);
  body.append('context', 'Short texts of a web page where you get a free folder of Claude Code commands for B2B sales research in exchange for your email address, the email that sends the download link, and the download page. Plain, direct words; the reader is addressed as you. "Folder" means a zip file of files.');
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

const keys = keysIn(PACK_SOURCES, ROOT);
const idOf = (k) => (k.plural ? k.plural[1] : k.en);
const ids = new Set(keys.map(idOf));
const langs = PACK_LANGS.filter((l) => (only.length ? only.includes(l) : l !== 'pl'));
const plan = [];
for (const lang of langs) {
  const file = join(DIR, `${lang}.json`); let table = {}; try { table = JSON.parse(readFileSync(file, 'utf8')); } catch { /* a new table */ }
  const stale = Object.keys(table).filter((k) => !ids.has(k)); for (const k of stale) delete table[k];
  if (stale.length && !dry) writeFileSync(file, `${JSON.stringify(table, null, 2)}\n`);
  plan.push({ lang, file, table, todo: keys.filter((k) => table[idOf(k)] === undefined) });
}
const cost = (p, k) => (k.plural ? Object.values(samples(p.lang)).reduce((n, s) => n + encode(s === 1 ? k.plural[0] : k.plural[1], s).length, 0) : encode(k.en).length);
const total = plan.reduce((n, p) => n + p.todo.reduce((m, k) => m + cost(p, k), 0), 0);
console.log(`translate-packs: ${plan.map((p) => `${p.lang} ${p.todo.length}`).join(', ')} strings, about ${total} characters (cap ${CAP}).`);
if (total > CAP) { console.error('translate-packs: that is over the cap, nothing was sent.'); process.exit(1); }
if (dry) process.exit(0);

const before = await usage();
console.log(`translate-packs: DeepL usage before: ${before?.character_count ?? '?'} of ${before?.character_limit ?? '?'}.`);
for (const p of plan) {
  if (!p.todo.length) continue;
  const flat = p.todo.filter((k) => !k.plural);
  for (let i = 0; i < flat.length; i += 50) {
    const chunk = flat.slice(i, i + 50);
    const out = await deepl(p.lang, chunk.map((k) => encode(k.en)));
    chunk.forEach((k, j) => { p.table[k.en] = decode(out[j]); });
  }
  for (const k of p.todo.filter((x) => x.plural)) {
    const forms = samples(p.lang); const cats = Object.keys(forms);
    const out = await deepl(p.lang, cats.map((c) => encode(forms[c] === 1 ? k.plural[0] : k.plural[1], forms[c])));
    const entry = Object.fromEntries(cats.map((c, j) => [c, decode(out[j])]));
    p.table[k.plural[1]] = cats.length === 1 ? entry.other : entry;
  }
  writeFileSync(p.file, `${JSON.stringify(p.table, null, 2)}\n`);
  console.log(`translate-packs: ${p.lang} +${p.todo.length}`);
}
const after = await usage();
console.log(`translate-packs: sent ${sent} characters. DeepL usage after: ${after?.character_count ?? '?'} of ${after?.character_limit ?? '?'}.`);
