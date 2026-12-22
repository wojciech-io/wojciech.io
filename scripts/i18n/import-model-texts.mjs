// Puts translated model and job texts into src/data/model-texts.json. Each input file is one JSON object:
//   {"lang":"de","kind":"models","items":{"claude-fable-5-2":{...}}}      kind is models or jobs
// An item goes in only when it has the same fields, slots and markers as the English text, no long dash and no number
// typed by hand. The others are listed with the reason, and the run ends with an error so nobody misses them.
//
//   node --experimental-strip-types --no-warnings --import ./scripts/i18n/_register.mjs scripts/i18n/import-model-texts.mjs [--dry] de-1.json de-2.json ...
//
// The texts are then read by a person before the pull request.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE = join(ROOT, 'src/data/model-texts.json');
const { differs, typed } = await import(join(ROOT, 'src/lib/model-slots.ts'));
const { numbersIn } = await import(join(ROOT, 'src/lib/model-texts.ts'));
const { MODEL_LANGS } = await import(join(ROOT, 'src/lib/models-i18n.ts'));

const dry = process.argv.includes('--dry');
const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!files.length) { console.error('Name at least one file.'); process.exit(1); }

const data = JSON.parse(readFileSync(FILE, 'utf8'));
const strings = (x, at = '') => (typeof x === 'string' ? [[at, x]] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => strings(v, `${at}/${k}`)) : []);
const bad = []; let put = 0;
for (const file of files) {
  let d; try { d = JSON.parse(readFileSync(file, 'utf8').replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, '')); } catch (e) { bad.push(`${file}: not JSON (${e.message})`); continue; }
  if (d.lang === 'pl' || !MODEL_LANGS.includes(d.lang) || !['models', 'jobs'].includes(d.kind) || !d.items) { bad.push(`${file}: lang, kind or items is wrong`); continue; }
  for (const [id, x] of Object.entries(d.items)) {
    const known = Object.hasOwn(data[d.kind], id) && data[d.kind][id]; if (!known) { bad.push(`${d.lang} ${id}: no such text in English`); continue; }
    const why = differs(known.en, x);
    const typedIn = new Set(strings(known.en).flatMap(([, s]) => numbersIn(typed(s))));
    for (const [at, s] of strings(x)) {
      if (/[–—]/.test(s)) why.push(`${at}: long dash`);
      const extra = numbersIn(typed(s)).filter((n) => !typedIn.has(n)); if (extra.length) why.push(`${at}: number not in English (${extra.join(', ')})`);
    }
    if (why.length) { bad.push(...why.map((w) => `${d.lang} ${id}${w}`)); continue; }
    known[d.lang] = x; put += 1;
  }
}
if (!dry && put) writeFileSync(FILE, `${JSON.stringify(data, null, 1)}\n`);
console.log(`${dry ? 'would put in' : 'put in'}: ${put}, left out: ${bad.length} remarks`);
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; }
