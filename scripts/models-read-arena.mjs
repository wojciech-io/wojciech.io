// Reads the lists that come from Arena and prints them as lines for src/data/model-lists.
// The numbers come from the open dataset Arena publishes (lmarena-ai/leaderboard-dataset, CC BY 4.0),
// not from its website, which its terms close to scripts. The dataset has no prices, so a line keeps
// the price it already has in the list file and a line that is new is printed apart, without one.
// It prints only: copy the lines into the files, set "# read:" and "# dated:", then run node scripts/models-build.mjs.
//
//   NODE_USE_ENV_PROXY=1 node scripts/models-read-arena.mjs          every list
//   NODE_USE_ENV_PROXY=1 node scripts/models-read-arena.mjs stories  one list
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lists = join(root, 'src/data/model-lists');
const API = 'https://datasets-server.huggingface.co/filter?dataset=lmarena-ai%2Fleaderboard-dataset&split=latest';
/** job: [part of the dataset, category, lists of language models are matched to _models.txt].
 *  Back end is not here: the dataset gives that list as a raw score and a median price, not the index the page shows. */
export const WHERE = {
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

const key = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
/** "GPT-6.3 Astra (Max)" is the model "GPT-6.3 Astra" at the setting "max". A date in brackets is part of the name. */
export function split(name) {
  const m = name.match(/^(.*?)\s*\(([^()]*)\)$/);
  return m && !/^\d+$/.test(m[2]) ? [m[1], m[2].toLowerCase()] : [name, ''];
}
const ours = readFileSync(join(lists, '_models.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => { const [name, , , , aka] = l.split('|'); return { name, names: [name, ...(aka ? aka.split(';') : [])].map(key) }; });
const known = (board) => ours.find((m) => m.names.includes(key(board)) || m.names.includes(key(split(board)[0])))?.name;

for (const job of process.argv[2] ? [process.argv[2]] : Object.keys(WHERE)) {
  if (!WHERE[job]) throw new Error(`no list "${job}" here: ${Object.keys(WHERE).join(', ')}`);
  const [config, category, text] = WHERE[job];
  const now = (await rows(config, category)).sort((a, b) => b.rating - a.rating);
  const file = readFileSync(join(lists, `${job}.txt`), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('|'));
  const price = new Map(file.map(([name, , cost]) => [key(name), cost]));
  const label = (r) => { const [base, setting] = split(r.model_name); const name = text ? known(r.model_name) : file.map((f) => split(f[0])[0]).find((n) => key(n) === key(base)); return name ? (setting && !key(name).endsWith(key(setting)) ? `${name} (${setting})` : name) : undefined; };
  const kept = []; const fresh = []; const seen = new Set();
  for (const r of now) {
    const name = label(r); if (!name || seen.has(key(name))) continue; seen.add(key(name));
    const cost = price.get(key(name)); const line = [name, Math.round(r.rating), cost ?? ''];
    (cost === undefined ? fresh : kept).push(line.join('|'));
  }
  const lost = file.filter(([name]) => !seen.has(key(name))).map(([name]) => name);
  console.log(`## ${job}.txt\n# dated: ${[...new Set(now.map((r) => r.leaderboard_publish_date))].sort().at(-1)}\n${kept.join('\n')}`);
  if (fresh.length) console.log(`# On the list now, but with no price in our file. A line needs a price before it goes in:\n${fresh.map((l) => `# ${l}`).join('\n')}`);
  if (lost.length) console.log(`# In our file, not found on the list today. Keep the old line and say so: ${lost.join(', ')}`);
  if (!text) console.log(`# The top of the list as it names things, to spot a model that is new or renamed:\n${now.slice(0, 12).map((r) => `# ${r.model_name}|${Math.round(r.rating)}`).join('\n')}`);
  console.log('');
}
