// Reads the lists that come from Arena and prints them as lines for src/data/model-lists.
// The numbers come from the open dataset Arena publishes (lmarena-ai/leaderboard-dataset, CC BY 4.0),
// not from its website, which its terms close to scripts. The vote lists have no prices, so a line keeps
// the price it already has in the list file and a line that is new is printed apart, without one.
// The agent list (back end) has its own price, the median dollars of one task, and a score measured from
// the average model, which stands at 0.
// It writes the lists, then run: node scripts/models-build.mjs. A list that does not answer stays as it was.
//
//   NODE_USE_ENV_PROXY=1 node scripts/models-read-arena.mjs          every list
//   NODE_USE_ENV_PROXY=1 node scripts/models-read-arena.mjs stories  one list
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { key, rewrite } from './models-list-file.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lists = join(root, 'src/data/model-lists');
const API = 'https://datasets-server.huggingface.co/filter?dataset=lmarena-ai%2Fleaderboard-dataset&split=latest';
/** job: [part of the dataset, category, lists of language models are matched to _models.txt]. */
export const WHERE = {
  backend: ['agent', 'overall', true],
  frontend: ['webdev', 'overall', true],
  quick: ['text', 'instruction_following', true],
  stories: ['text', 'creative_writing', true],
  articles: ['text', 'industry_writing_and_literature_and_language', true],
  copy: ['text', 'industry_business_and_management_and_financial_operations', true],
  images: ['text_to_image', 'overall', false],
  ads: ['text_to_image', 'commercial_design', false],
  video: ['text_to_video', 'overall', false],
};

async function rows(config, category) {
  const out = [];
  for (let offset = 0; ; offset += 100) {
    const url = `${API}&config=${config}&where=${encodeURIComponent(`"category"='${category}'`)}&offset=${offset}&length=100`;
    let data;
    for (let go = 0; go < 4 && !data; go++) {
      try { const res = await fetch(url); if (res.ok) data = await res.json(); else if (res.status < 500 && res.status !== 429) throw new Error(`${config}/${category} answered ${res.status}`); } catch (e) { if (go === 3) throw e; }
      if (!data) await new Promise((r) => setTimeout(r, 1500 * (go + 1)));
    }
    if (!data) throw new Error(`${config}/${category} did not answer`);
    out.push(...data.rows.map((x) => x.row));
    if (offset + 100 >= data.num_rows_total) return out;
  }
}

/** Where the dataset names a media model in its own way. */
const ALIAS = { gemininanobanana3: 'Nano Banana 3', grokimagineimage20: 'Grok Imagine 2.0', kling4020261103: 'Kling 4.0', dreaminaseedance25: 'Seedance 2.5' };
/** "GPT-6.3 Astra (Max)" is the model "GPT-6.3 Astra" at the setting "max". A date in brackets is part of the name. */
export function split(name) {
  const m = name.match(/^(.*?)\s*\(([^()]*)\)$/);
  return m && !/^\d+$/.test(m[2]) ? [m[1], m[2].toLowerCase()] : [name, ''];
}
const ours = readFileSync(join(lists, '_models.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => { const [name, , , , aka] = l.split('|'); return { name, names: [name, ...(aka ? aka.split(';') : [])].map(key) }; });
const known = (board) => ours.find((m) => m.names.includes(key(board)) || m.names.includes(key(split(board)[0])))?.name;

const missed = [];
for (const job of process.argv[2] ? [process.argv[2]] : Object.keys(WHERE)) {
  if (!WHERE[job]) throw new Error(`no list "${job}" here: ${Object.keys(WHERE).join(', ')}`);
  try {
    const [config, category, text] = WHERE[job];
    /* a vote list gives a rating; the agent list a score from the average model, and the price of one task */
    const value = (r) => (typeof r.rating === 'number' ? Math.round(r.rating) : Number(r.score.toFixed(4)));
    const paid = (r) => (typeof r.cost_per_task_p50 === 'number' && r.cost_per_task_p50 > 0 ? String(Number(r.cost_per_task_p50.toFixed(r.cost_per_task_p50 < 0.1 ? 4 : 2))) : undefined);
    const now = (await rows(config, category)).filter((r) => Number.isFinite(r.rating ?? r.score)).sort((a, b) => (b.rating ?? b.score) - (a.rating ?? a.score));
    const path = join(lists, `${job}.txt`);
    const file = readFileSync(path, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('|'));
    const price = new Map(file.map(([name, , cost]) => [key(name), cost]));
    const label = (r) => {
      const [base, setting] = split(r.model_name);
      if (text) { const name = known(r.model_name); return name && (setting && !key(name).endsWith(key(setting)) ? `${name} (${setting})` : name); }
      const name = ALIAS[key(base)] ?? base; const full = setting && !/^\d+p$/.test(setting) ? `${name} (${setting})` : name;
      return file.map((f) => f[0]).find((n) => key(n) === key(full));
    };
    const kept = []; const fresh = []; const seen = new Set();
    for (const r of now) {
      const name = label(r); if (!name || seen.has(key(name))) continue; seen.add(key(name));
      const cost = paid(r) ?? price.get(key(name));
      if (cost === undefined) fresh.push(`${name}|${value(r)}`); else kept.push(`${name}|${value(r)}|${cost}`);
    }
    const dated = [...new Set(now.map((r) => r.leaderboard_publish_date))].sort().at(-1);
    const lost = rewrite(path, kept, dated);
    console.log(`${job}: ${kept.length} rows, list dated ${dated}`);
    if (fresh.length) console.log(`  on the list with no price in our file, left out: ${fresh.join(', ')}`);
    if (lost.length) console.log(`  not found on the list today, old line kept: ${lost.join(', ')}`);
    if (!text) console.log(`  top of the list as it names things: ${now.slice(0, 8).map((r) => r.model_name).join(', ')}`);
  } catch (e) { missed.push(`${job}: ${e.message}`); }
}
if (missed.length) { console.error(`\nNot refreshed, the old rows stay:\n${missed.join('\n')}`); process.exitCode = 1; }
