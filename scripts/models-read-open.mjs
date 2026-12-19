// Reads the extra lists whose publishers allow reuse with credit and writes their rows into src/data/model-lists.
// The header of a list file is written by a person; this only replaces the rows and the "read" and "dated" lines.
// A list that does not answer, answers in another shape or comes back with less than half its rows is left
// as it was and named at the end. Then run: node scripts/models-build.mjs
//
//   NODE_USE_ENV_PROXY=1 node scripts/models-read-open.mjs              every list
//   NODE_USE_ENV_PROXY=1 node scripts/models-read-open.mjs <folder>     write the files into another folder, to compare
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { check } from './models-list-file.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lists = join(root, 'src/data/model-lists');
const out = process.argv[2] ?? lists;
const today = new Date().toLocaleDateString('sv-SE');

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; wojciech.io weekly model lists)' } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
const once = (make) => { let made; return () => (made ??= make()); };

/** A small CSV reader: quoted cells may hold commas, quotes and line breaks. */
function csv(text) {
  const rows = []; let row = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; continue; }
    if (c === '"') quoted = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  const [head, ...rest] = rows; return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
/** One file out of a zip, found through the list at its end. */
function unzip(zip, name) {
  let end = zip.length - 22; while (end >= 0 && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip');
  for (let i = zip.readUInt32LE(end + 16), n = zip.readUInt16LE(end + 10); n > 0; n--) {
    const size = zip.readUInt32LE(i + 20); const long = zip.readUInt16LE(i + 28); const at = zip.readUInt32LE(i + 42);
    if (zip.toString('utf8', i + 46, i + 46 + long) === name) {
      const from = at + 30 + zip.readUInt16LE(at + 26) + zip.readUInt16LE(at + 28); const data = zip.subarray(from, from + size);
      return (zip.readUInt16LE(i + 10) === 8 ? inflateRawSync(data) : data).toString('utf8');
    }
    i += 46 + long + zip.readUInt16LE(i + 30) + zip.readUInt16LE(i + 32);
  }
  throw new Error(`no ${name} in the zip`);
}

/* LiveBench: the newest release is the last date in the list the site's script carries. */
const liveBench = once(async () => {
  const site = 'https://livebench.ai';
  const script = String(await get(`${site}/`)).match(/static\/js\/main\.[a-z0-9]+\.js/)?.[0]; if (!script) throw new Error('no script on livebench.ai');
  const dates = String(await get(`${site}/${script}`)).match(/\["202\d{5}"(?:,"202\d{5}")*\]/g); if (!dates) throw new Error('no list of releases on livebench.ai');
  const release = dates.flatMap((d) => JSON.parse(d)).sort().at(-1);
  const table = csv(String(await get(`${site}/data/${release}/table.csv`)));
  const parts = JSON.parse(String(await get(`${site}/data/${release}/breakdown.json`)));
  return { table, parts, dated: `${release.slice(0, 4)}-${release.slice(4, 6)}-${release.slice(6)}` };
});
const column = (name) => async () => { const b = await liveBench(); return { dated: b.dated, rows: b.table.map((r) => [r.model, Number(r[name])]) }; };
const part = (suite, task) => async () => { const b = await liveBench(); return { dated: b.dated, rows: Object.entries(b.parts[suite].models).map(([m, x]) => [m, Number(x.scores[task])]) }; };

/* Terminal-Bench: the rows are in the page itself, in the pieces Next.js sends. */
const terminal = async () => {
  let text = ''; for (const m of String(await get('https://www.tbench.ai/')).matchAll(/self\.__next_f\.push\(\[1,"(.*?)"\]\)<\/script>/gs)) { try { text += JSON.parse(`"${m[1]}"`); } catch { /* a piece that is not text */ } }
  const from = text.indexOf('"rows":[{"id"') + 7; if (from < 7) throw new Error('no rows on tbench.ai');
  let deep = 0; let quoted = false; let to = from;
  for (; to < text.length; to++) { const c = text[to];
    if (quoted) { if (c === '\\') to++; else if (c === '"') quoted = false; continue; }
    if (c === '"') quoted = true; else if (c === '[' || c === '{') deep++; else if ((c === ']' || c === '}') && --deep === 0) break; }
  const rows = JSON.parse(text.slice(from, to + 1)).filter((r) => r.metadata && !r.metadata.is_router);
  return { dated: rows.map((r) => r.metadata.date).sort().at(-1), rows: rows.map((r) => [r.metadata.model_display.label, r.metrics.accuracy, r.metadata.reasoning_effort]) };
};

/* Epoch AI: one zip with a CSV file per test. The setting is what follows the underscore in a model's name.
   Files that end in _external carry other publishers' lists and give no date for them. */
const epochZip = once(() => get('https://epoch.ai/data/benchmark_data.zip'));
const epoch = (file, value) => async () => {
  const all = csv(unzip(await epochZip(), file));
  return { dated: all.map((r) => (r['Started at'] ?? '').slice(0, 10)).filter(Boolean).sort().at(-1), rows: all.map((r) => { const [model, setting] = r['Model version'].split('_'); return [model, Math.round(Number(r[value]) * 1000) / 10, setting]; }) };
};

/** list file: where its rows come from */
export const WHERE = {
  'backend-terminal-bench': terminal,
  'backend-livebench-agentic': column('long_agentic'),
  'backend-livebench-coding': column('coding'),
  'automation-livebench-browser': column('browser'),
  'quick-livebench-data': column('data_analysis'),
  'reports-livebench-research': column('research'),
  'reports-livebench-documents': part('Design', 'Documents (DOCX)'),
  'slides-livebench-presentations': part('Design', 'Presentations (PPT)'),
  'finance-livebench-tax': part('Research', 'Tax & Finance'),
  'research-epoch-simpleqa': epoch('simpleqa_verified.csv', 'mean_score'),
  'backend-frontierswe': epoch('frontierswe_external.csv', 'Score'),
  'backend-cursorbench': epoch('cursorbench_external.csv', 'Score'),
};

const key = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const ours = readFileSync(join(lists, '_models.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => { const [name, , , , aka] = l.split('|'); return { name, names: [name, ...(aka ? aka.split(';') : [])].map(key) }; });

const missed = [];
for (const [id, read] of Object.entries(WHERE)) {
  const file = join(lists, `${id}.txt`);
  try {
    if (!existsSync(file)) throw new Error('no list file with a header');
    const head = readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('#'));
    const had = readFileSync(file, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).length;
    const { dated, rows } = await read();
    /* one line per model, its best one; a zero means the model could not run the test, so it is not a result */
    const best = new Map();
    for (const [raw, score, setting] of rows) {
      const name = ours.find((m) => m.names.includes(key(raw)))?.name; if (!name || !(score > 0)) continue;
      if (!best.has(name) || score > best.get(name)[0]) best.set(name, [score, setting && setting !== 'unknown' ? String(setting).toLowerCase() : undefined]);
    }
    if (!best.size || best.size < had / 2) throw new Error(`only ${best.size} of our models, the file had ${had}`);
    const lines = [...best].sort((a, b) => b[1][0] - a[1][0]).map(([name, [score, setting]]) => `${name}${setting ? ` (${setting})` : ''}|${score}`);
    check(lines, dated);
    const stamped = head.map((l) => (l.startsWith('# read:') ? `# read: ${today}` : l.startsWith('# dated:') && dated ? `# dated: ${dated}` : l));
    writeFileSync(join(out, `${id}.txt`), `${[...stamped, ...lines].join('\n')}\n`);
    console.log(`${id}: ${best.size} models, list dated ${dated ?? 'not said'}`);
  } catch (e) { missed.push(`${id}: ${e.message}`); }
}
if (missed.length) { console.error(`\nNot refreshed, the old rows stay:\n${missed.join('\n')}`); process.exitCode = 1; }
