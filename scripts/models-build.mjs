// Builds src/data/models.json and src/data/model-boards.json from the plain lists in src/data/model-lists.
// One file is one public list, read by a person or an agent from the page named in its header. Nothing is fetched here.
//
//   node scripts/models-build.mjs           write both files and print what moved
//   node scripts/models-build.mjs --check   write nothing, fail when the files are not what the lists give
//
// A list file:
//   # job: backend            which job it counts for
//   # main: yes               the list that gives the price and the order (one per job), else it is an extra one
//   # by: Terminal-Bench      who publishes it
//   # url: https://...        the page the numbers were read from
//   # kind: vote|share|points|index
//   # low: yes                a smaller number is better (optional)
//   # weight: 1               how much it counts next to the other lists of the job
//   # test: One sentence on what is measured, for the method page.
//   # read: 2026-12-19        the day the numbers were read
//   # dated: 2026-12-16       the day the list itself shows (optional)
//   # via: Epoch AI|https://...  who republishes the list we read it from (optional, extra lists only)
//   # fetch: how to read it again
//   # terms: what the publisher asks for
//   Model name (setting)|score|price      the price only on a main list
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(root, 'src/data/model-lists');
const OUT = join(root, 'src/data/models.json');
const OUT_BOARDS = join(root, 'src/data/model-boards.json');
const KINDS = ['vote', 'share', 'points', 'index'];
const fail = (why) => { console.error(`models-build: ${why}`); process.exit(1); };

/** The header as a map and the lines that are not comments. */
function read(file) {
  const head = {}; const lines = [];
  for (const raw of readFileSync(join(DIR, file), 'utf8').split('\n')) {
    const l = raw.trim(); if (!l) continue;
    if (l.startsWith('#')) { const m = l.match(/^#\s*([a-z]+):\s*(.*)$/); if (m && !(m[1] in head)) head[m[1]] = m[2].trim(); continue; }
    lines.push(l.split('|').map((x) => x.trim()));
  }
  return { head, lines };
}
const num = (s, file) => { const n = Number(s); if (s === '' || !Number.isFinite(n)) fail(`${file}: "${s}" is not a number`); return n; };
const opt = (s, file) => (s === undefined || s === '' ? undefined : num(s, file));
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/* The models: name|slug|maker|the version it replaced in the articles|other names the lists use, split by ;|retired on */
const key = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const m0 = read('_models.txt');
const models = m0.lines.map(([name, slug, maker, prev, aka, retired]) => ({ name, slug, maker, prev: prev || null, retired: retired || undefined, aka: (aka || '').split(';').map((x) => x.trim()).filter(Boolean) }));
const byKey = new Map(); for (const m of models) for (const n of [m.name, ...m.aka]) { if (byKey.has(key(n)) && byKey.get(key(n)) !== m.name) fail(`_models.txt: "${n}" names two models`); byKey.set(key(n), m.name); }
/** Media models have no line in _models.txt: their names stand as written. */
const TEXT = new Set(['copy', 'articles', 'stories', 'research', 'slides', 'finance', 'reports', 'automation', 'quick', 'frontend', 'backend']);
function named(raw, file, job) {
  const m = raw.match(/^(.*?)\s*\(([^()]*)\)$/); const name = m ? m[1] : raw; const setting = m ? m[2].toLowerCase() : undefined;
  const ours = byKey.get(key(name)); if (!ours && TEXT.has(job)) fail(`${file}: "${name}" is not in _models.txt. Add the model there, or its spelling to that model's other names.`);
  return [ours ?? name, setting];
}

/* The numbers every language model has: name|index|task|minutes|context|open|priceIn|priceOut|speed */
const s0 = read('_specs.txt'); const specs = new Map();
for (const [raw, index, task, minutes, context, open, priceIn, priceOut, speed] of s0.lines) {
  const [name] = named(raw, '_specs.txt', 'copy');
  specs.set(name, { index: opt(index, '_specs.txt'), task: opt(task, '_specs.txt'), minutes: opt(minutes, '_specs.txt'), context: opt(context, '_specs.txt'), open: open === '' || open === undefined ? undefined : open === 'yes', priceIn: opt(priceIn, '_specs.txt'), priceOut: opt(priceOut, '_specs.txt'), speed: opt(speed, '_specs.txt') });
}

const rows = {}; const boards = []; const days = [s0.head.read];
/* the order of the jobs in models.json, so a rebuild of the same numbers changes no line */
const ORDER = ['slides', 'reports', 'finance', 'automation', 'research', 'frontend', 'backend', 'stories', 'articles', 'copy', 'quick', 'images', 'ads', 'video', 'voice'];
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.txt') && !f.startsWith('_')).sort()) {
  const { head, lines } = read(file); const { job } = head;
  for (const k of ['job', 'by', 'url', 'kind', 'read']) if (!head[k]) fail(`${file}: the header has no "${k}"`);
  if (!ORDER.includes(job)) fail(`${file}: unknown job "${job}"`);
  if (!KINDS.includes(head.kind)) fail(`${file}: kind must be one of ${KINDS.join(', ')}`);
  if (!DAY.test(head.read) || (head.dated && !DAY.test(head.dated))) fail(`${file}: dates are written as 2026-12-19`);
  if (!/^https:\/\//.test(head.url)) fail(`${file}: the url must start with https://`);
  const [viaBy, viaUrl] = (head.via ?? '').split('|').map((x) => x.trim());
  if (head.via && (!viaBy || !/^https:\/\//.test(viaUrl ?? ''))) fail(`${file}: via is written as Epoch AI|https://...`);
  if (!lines.length) fail(`${file}: no lines`);
  const low = head.low === 'yes'; days.push(head.read);
  if (head.main === 'yes') {
    if (rows[job]) fail(`${file}: ${job} already has a main list`);
    rows[job] = lines.map(([raw, score, cost]) => { const [name, setting] = named(raw, file, job); if (cost === undefined || cost === '') fail(`${file}: "${raw}" has no price, and a main list needs one`); return [name, num(score, file), num(cost, file), ...(setting ? [setting] : [])]; })
      .map((r, i) => ({ r, i })).sort((a, b) => b.r[1] - a.r[1] || a.i - b.i).map((x) => x.r);
    const seen = new Set(); for (const r of rows[job]) { const k = `${r[0]}|${r[3] ?? ''}`; if (seen.has(k)) fail(`${file}: "${k}" is there twice`); seen.add(k); }
  } else {
    for (const k of ['weight', 'test', 'terms']) if (!head[k]) fail(`${file}: an extra list needs "${k}" in its header`);
    const weight = num(head.weight, file); if (weight <= 0 || weight > 5) fail(`${file}: weight is between 0 and 5`);
    const mine = lines.map(([raw, score]) => { const [name, setting] = named(raw, file, job); const n = num(String(score).replace(/%$/, ''), file); if (low && n <= 0) fail(`${file}: a list where less is better cannot hold ${n}`); return [name, n, ...(setting ? [setting] : [])]; })
      .sort((a, b) => (low ? a[1] - b[1] : b[1] - a[1]));
    boards.push({ id: file.replace(/\.txt$/, ''), job, by: head.by, url: head.url, kind: head.kind, weight, ...(low ? { low: true } : {}), test: head.test, read: head.read, ...(head.dated ? { dated: head.dated } : {}), ...(head.via ? { via: { by: viaBy, url: viaUrl } } : {}), rows: mine });
  }
}
for (const b of boards) if (!rows[b.job]) fail(`${b.id}: ${b.job} has no main list`);
for (const m of models) if (!specs.has(m.name)) fail(`_specs.txt: no line for ${m.name}`);

const checked = m0.head.checked; if (!checked || !DAY.test(checked)) fail('_models.txt: the header needs "# checked: 2026-12-19", the day every list was last gone through');
if (days.some((d) => d > checked)) fail(`_models.txt: a list was read after the day in "checked" (${checked})`);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const out = { checked, models: models.map((m) => clean({ name: m.name, slug: m.slug, maker: m.maker, prev: m.prev, retired: m.retired, ...specs.get(m.name) })), rows: Object.fromEntries(ORDER.filter((j) => rows[j]).map((j) => [j, rows[j]])) };
/* one line per model and per row keeps a review readable */
const lines = (list) => (list.length ? `[\n${list.map((x) => JSON.stringify(x)).join(',\n')}\n]` : '[]');
const text = `{\n"checked": ${JSON.stringify(out.checked)},\n"models": ${lines(out.models)},\n"rows": {\n${Object.entries(out.rows).map(([j, r]) => `${JSON.stringify(j)}: ${lines(r)}`).join(',\n')}\n}\n}\n`;
const textBoards = `{\n"boards": ${lines(boards)}\n}\n`;

if (process.argv.includes('--check')) {
  const same = (file, now) => { try { return JSON.stringify(JSON.parse(readFileSync(file, 'utf8'))) === JSON.stringify(JSON.parse(now)); } catch { return false; } };
  if (!same(OUT, text) || !same(OUT_BOARDS, textBoards)) fail('the JSON files are not what the lists give. Run: node scripts/models-build.mjs');
  console.log(`models-build: in step. ${models.length} models, ${Object.keys(rows).length} main lists, ${boards.length} extra lists, checked ${checked}.`);
} else {
  /* what moved against the files as they were: new and gone names, and the first place of every job */
  let before; try { before = JSON.parse(readFileSync(OUT, 'utf8')); } catch { before = { models: [], rows: {} }; }
  const was = new Set(before.models.map((m) => m.name)); const is = new Set(out.models.map((m) => m.name));
  for (const n of is) if (!was.has(n)) console.log(`+ model ${n}`); for (const n of was) if (!is.has(n)) console.log(`- model ${n}`);
  for (const [j, r] of Object.entries(out.rows)) { const a = before.rows?.[j]?.[0]?.[0]; if (a && a !== r[0][0]) console.log(`~ ${j}: the main list is now led by ${r[0][0]}, it was ${a}`); }
  writeFileSync(OUT, text); writeFileSync(OUT_BOARDS, textBoards);
  console.log(`models-build: wrote ${models.length} models, ${Object.keys(rows).length} main lists, ${boards.length} extra lists, checked ${checked}.`);
}
