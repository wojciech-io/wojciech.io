// The AI news log: what OpenAI and Anthropic shipped, one checked fact per item, in src/data/ai-news/<YYYY-MM>.json.
// The procedure that fills it is docs/ai-news-log.md. This file reads the log, lists what is wrong with it and
// proposes what the /models/ data could take from it. It writes nothing.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LOG_DIR = join(root, 'src/data/ai-news');

export const MAKERS = {
  anthropic: { hosts: ['anthropic.com', 'claude.com', 'claude.ai'], github: 'anthropics' },
  openai: { hosts: ['openai.com', 'chatgpt.com'], github: 'openai' },
};
export const KINDS = ['model', 'feature', 'product', 'pricing', 'retirement', 'policy', 'event'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEXT_FIELDS = ['product', 'title', 'what'];

/** Every item of every month file, with the file it came from. */
export function readLog(dir = LOG_DIR) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  return files.flatMap((file) => {
    const items = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    if (!Array.isArray(items)) throw new Error(`${file}: the file must be an array of items`);
    return items.map((item) => ({ file, item }));
  });
}

/** A link is fine when it is https, belongs to the maker and carries no query string (mail links carry tracking). */
export function linkProblem(url, maker) {
  let u;
  try { u = new URL(url); } catch { return `not a URL: ${url}`; }
  if (u.protocol !== 'https:') return `not https: ${url}`;
  if (u.search) return `has a query string, keep the plain page address: ${url}`;
  const m = MAKERS[maker];
  if (!m) return null;
  const host = u.hostname.replace(/^www\./, '');
  const own = m.hosts.some((h) => host === h || host.endsWith(`.${h}`));
  const repo = host === 'github.com' && u.pathname.split('/')[1] === m.github;
  return own || repo ? null : `not a page of ${maker}: ${url}`;
}

/** Everything that would make the log wrong. An empty list means it is fine. */
export function problems(entries = readLog()) {
  const out = [];
  const seen = new Map();
  for (const { file, item } of entries) {
    const at = `${file} ${item?.id ?? '(no id)'}`;
    const month = file.replace(/\.json$/, '');
    if (!/^\d{4}-\d{2}$/.test(month)) out.push(`${file}: name the file after its month, YYYY-MM.json`);
    if (!ID.test(item.id ?? '')) out.push(`${at}: id must be lowercase words joined by hyphens`);
    else if (seen.has(item.id)) out.push(`${at}: id already used in ${seen.get(item.id)}`);
    else seen.set(item.id, file);
    if (!DAY.test(item.date ?? '')) out.push(`${at}: date must be YYYY-MM-DD`);
    else if (!item.date.startsWith(month)) out.push(`${at}: date ${item.date} belongs in ${item.date.slice(0, 7)}.json`);
    if (!MAKERS[item.maker]) out.push(`${at}: maker must be one of ${Object.keys(MAKERS).join(', ')}`);
    if (!KINDS.includes(item.kind)) out.push(`${at}: kind must be one of ${KINDS.join(', ')}`);
    for (const f of TEXT_FIELDS) {
      if (typeof item[f] !== 'string' || !item[f].trim()) out.push(`${at}: ${f} is empty`);
      else if (/[\u2014\u2013]/.test(item[f])) out.push(`${at}: ${f} has a dash, use a colon or a comma`);
    }
    if (!Array.isArray(item.links) || item.links.length === 0) out.push(`${at}: needs at least one official link`);
    else for (const l of item.links) { const p = linkProblem(l, item.maker); if (p) out.push(`${at}: ${p}`); }
    if (!DAY.test(item.checked ?? '')) out.push(`${at}: checked must be the day the links were read, YYYY-MM-DD`);
    else if (DAY.test(item.date ?? '') && item.checked < item.date) out.push(`${at}: checked ${item.checked} is before the change itself`);
    if (item.models !== undefined && (!Array.isArray(item.models) || item.models.some((m) => typeof m !== 'string' || !m))) out.push(`${at}: models must be a list of names`);
    for (const v of item.via ?? []) {
      if (v.kind !== 'newsletter') out.push(`${at}: via.kind must be newsletter`);
      if (!v.list || !v.subject) out.push(`${at}: via needs the list name and the subject`);
      if (!DAY.test(v.received ?? '')) out.push(`${at}: via.received must be YYYY-MM-DD`);
      if (/@/.test(`${v.list} ${v.subject}`)) out.push(`${at}: via must not carry an email address`);
    }
  }
  return out;
}

/** Names and other names of the language models on /models/, from _models.txt. */
export function modelNames() {
  const txt = readFileSync(join(root, 'src/data/model-lists/_models.txt'), 'utf8');
  const names = new Set();
  for (const line of txt.split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [name, , , , other = ''] = line.split('|');
    names.add(name.trim());
    for (const o of other.split(';')) if (o.trim()) names.add(o.trim());
  }
  return names;
}

/** Models that have a maker page on /models/, from model-links.ts. */
export function linkedModels() {
  const ts = readFileSync(join(root, 'src/data/model-links.ts'), 'utf8');
  return new Set([...ts.matchAll(/^ {2}"([^"]+)": \{/gm)].map((m) => m[1]));
}

/** What /models/ could take from the log. Proposals only: a person decides, by the rules in docs/models-weekly-refresh.md. */
export function proposals(entries = readLog()) {
  const known = modelNames();
  const linked = linkedModels();
  const out = [];
  for (const { item } of entries) {
    for (const m of item.models ?? []) {
      if (!known.has(m)) out.push(`${item.id}: "${m}" is not in _models.txt. Add it only when a list has a number for it (docs/models-weekly-refresh.md, step 2).`);
      else if (item.kind === 'model' && !linked.has(m)) out.push(`${item.id}: "${m}" has no maker page in model-links.ts. Candidate: ${item.links[0]}`);
    }
  }
  return out;
}
