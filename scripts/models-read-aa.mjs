// Reads the lists that come from Artificial Analysis and writes their rows into src/data/model-lists.
// Then run: node scripts/models-build.mjs. A page that does not answer, or answers in another shape, changes nothing.
//
//   node scripts/models-read-aa.mjs            fetch the pages
//   node scripts/models-read-aa.mjs <folder>   read pages saved there as models.html, aa-briefcase.html,
//                                              atlas-finance-aa.html, automationbench-aa.html, omniscience.html
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { key, rewrite } from './models-list-file.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://artificialanalysis.ai';
const PAGES = { models: '/leaderboards/models', 'aa-briefcase': '/evaluations/aa-briefcase', 'atlas-finance-aa': '/evaluations/atlas-finance-aa', 'automationbench-aa': '/evaluations/automationbench-aa', omniscience: '/evaluations/omniscience' };
const folder = process.argv[2];

async function page(id) {
  if (folder) { const f = join(folder, `${id}.html`); if (!existsSync(f)) throw new Error(`no ${f}`); return readFileSync(f, 'utf8'); }
  const res = await fetch(SITE + PAGES[id], { headers: { 'user-agent': 'Mozilla/5.0 (compatible; wojciech.io weekly model lists)' } });
  if (!res.ok) throw new Error(`${PAGES[id]} answered ${res.status}`);
  return res.text();
}

/** The page keeps its rows in the Next.js flight payload: pieces of one long text, each a JSON string. */
function payload(html) { let out = ''; for (const m of html.matchAll(/self\.__next_f\.push\(\[1,"(.*?)"\]\)<\/script>/gs)) { try { out += JSON.parse(`"${m[1]}"`); } catch { /* a piece that is not text */ } } return out; }
/** Where the object that opens at `from` closes, minding the strings. -1 when it never does. */
function close(s, from) {
  let deep = 0; let text = false;
  for (let i = from; i < s.length; i++) { const c = s[i];
    if (text) { if (c === '\\') i++; else if (c === '"') text = false; continue; }
    if (c === '"') text = true; else if (c === '{') deep++; else if (c === '}' && --deep === 0) return i + 1; }
  return -1;
}
/** Every outer object in the payload that starts with one of the keys a row starts with. */
function objects(html) {
  const s = payload(html); const out = []; let done = 0;
  for (const m of s.matchAll(/\{"(?:id|slug|model|modelId|modelSlug|agent|key)":/g)) {
    if (m.index < done) continue; const end = close(s, m.index); if (end < 0) continue;
    try { out.push(JSON.parse(s.slice(m.index, end))); done = end; } catch { /* not an object after all */ }
  }
  return out;
}

const ours = readFileSync(join(root, 'src/data/model-lists/_models.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => { const [name, , maker, , aka] = l.split('|'); return { name, maker, names: [name, ...(aka || '').split(';')].map((x) => x.trim()).filter(Boolean).map(key) }; });
const r = (x, n = 2) => (x === null || x === undefined ? '' : Number(x.toFixed(n)));

const all = objects(await page('models')).filter((o) => o.release && o.intelligenceIndex);
/* the line a model is known by: its setting with the highest overall score */
const best = new Map(); const gone = [];
for (const m of ours) { const mine = all.filter((o) => m.names.includes(key(o.release.name))); if (!mine.length) { gone.push(m.name); continue; } best.set(m.name, mine.reduce((a, b) => (b.intelligenceIndex > a.intelligenceIndex ? b : a))); }

const specs = [];
for (const [name, b] of best) specs.push([name, Math.round(b.intelligenceIndex), r(b.intelligenceIndexCostPerTask), b.intelligenceIndexTimePerTask ? r(b.intelligenceIndexTimePerTask / 60, 1) : '', b.contextWindowTokens ?? '', b.isOpenWeights === undefined ? '' : b.isOpenWeights ? 'yes' : 'no', b.price1mInputTokens ?? '', b.price1mOutputTokens ?? '', b.outputSpeed ? Math.round(b.outputSpeed) : ''].join('|'));

const office = new Map(objects(await page('aa-briefcase')).filter((o) => 'presentationElo' in o).map((o) => [o.name, o]));
const down = (rows) => rows.sort((a, b) => b[1] - a[1]).map((x) => x.join('|'));
const slides = []; const reports = [];
for (const [name, b] of best) { const o = office.get(b.name); const t = b.intelligenceIndexCostPerTask; if (!o || !t) continue; if (o.presentationElo) slides.push([name, Math.round(o.presentationElo), r(t)]); if (o.elo) reports.push([name, Math.round(o.elo), r(t)]); }

/* a scored test: the score, and what the whole run cost divided by the tasks in it */
async function scored(id, times, tasks) {
  const rows = new Map();
  for (const o of objects(await page(id))) { const n = tasks(o); const c = o.evalCost; if (typeof o.score === 'number' && c && typeof c === 'object' && c.total && n) rows.set(o.name, [o.score, c.total / n]); }
  /* the setting a model is known by; when the test was not run at that setting, the best line the test has for the model */
  const mine = (m) => [...rows].filter(([n]) => m.names.includes(key(n.replace(/\s*\([^()]*\)$/, '')))).map(([, x]) => x).sort((x, y) => y[0] - x[0])[0];
  const out = []; for (const [name, b] of best) { const x = rows.get(b.name) ?? mine(ours.find((m) => m.name === name)); if (x) out.push([name, r(x[0] * times, 1), r(x[1], x[1] < 0.1 ? 4 : 2)]); }
  return down(out);
}
const finance = await scored('atlas-finance-aa', 100, (o) => o.telemetry?.observedAttempts);
const automation = await scored('automationbench-aa', 100, (o) => o.observedTaskCount);
/* every published rate of this test is a whole number of 3,000 questions */
const research = await scored('omniscience', 1, () => 3000);

/* every page is read before the first file is written */
for (const [id, lines] of Object.entries({ _specs: specs, slides: down(slides), reports: down(reports), finance, automation, research })) {
  try { const lost = rewrite(join(root, `src/data/model-lists/${id}.txt`), lines); console.log(`${id}: ${lines.length} rows${lost.length ? `, old line kept for ${lost.join(', ')}` : ''}`); }
  catch (e) { console.error(`${id}: not refreshed, ${e.message}`); process.exitCode = 1; }
}

/* what a person has to look at */
const makers = new Set(ours.map((m) => m.maker)); const known = new Set(ours.flatMap((m) => m.names));
const news = new Map(); for (const o of all) { if (o.deprecated || !makers.has(key(o.modelCreatorName ?? '')) || known.has(key(o.release.name))) continue; const was = news.get(o.release.name); if (!was || o.intelligenceIndex > was.intelligenceIndex) news.set(o.release.name, o); }
/* the strongest ten are enough to see a new release; the small and old ones are left out */
const fresh = [...news.values()].sort((x, y) => y.intelligenceIndex - x.intelligenceIndex).slice(0, 10).map((o) => `${o.release.name} (${o.modelCreatorName}, overall ${Math.round(o.intelligenceIndex)})`);
if (gone.length) console.log(`\n# Not on the page today, keep their old lines and say so: ${gone.join(', ')}`);
if (fresh.length) console.log(`\n# On the page from makers we list, but not in _models.txt:\n# ${fresh.join('\n# ')}`);
