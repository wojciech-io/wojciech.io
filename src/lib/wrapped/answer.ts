/* From what people paste to the year on the picture. Pure functions, nothing is stored or sent.
   A pasted answer is never put in an error message: errors can reach the error log, and the answer is private.
   People paste whatever their assistant gave them, so the reader is forgiving: JSON with talk around it, smart quotes,
   trailing commas, comments, unquoted keys, digits from other scripts, a map instead of a list, and when there is no
   JSON at all, a list or a table of topics with percentages. What it cannot read it names, so the page can say why. */
import { derivePersona, personaOf, type PersonaId } from './persona';
import { TOOLS, toolIn, toolNamed } from './tools';
import type { Facts, Level, Theme, Tool, Year } from './types';

export const MAX = { theme: 20, model: 18, question: 44, request: 24, learned: 12, why: 90, themes: 6, tools: 4 } as const;
/** The most text the reader looks at. A reply is a few hundred characters; a whole chat export is not an answer. */
export const LONGEST = 200_000;
/* More text than this with no answer in it is a whole chat pasted, not a reply. */
const WORDY = 20_000;
export interface Part { name: string; share: number; level: Level }
/** `persona` is set only when the answer names one from the list; `why` is the assistant's one sentence about it. */
export interface Answer { tool: string; model?: string; weight: number; parts: Part[]; facts: Facts; persona?: PersonaId; why?: string }
/** Why nothing could be read: nothing pasted, the prompt itself, a reply that was cut or changed, far too much text, or no year in it at all. */
export type Problem = 'empty' | 'prompt' | 'broken' | 'long' | 'nothing';
export interface Reading { answers: Answer[]; problem?: Problem }
/** What the assistant is called when the answer does not say. */
export const UNNAMED = 'AI';

/* Letters and digits the way people's keyboards and assistants write them: Arabic and full-width digits, full-width
   brackets and quotes, the Arabic percent sign and comma. */
const DIGITS: [RegExp, number][] = [[/[\u0660-\u0669]/g, 0x0660], [/[\u06f0-\u06f9]/g, 0x06f0], [/[\uff10-\uff19]/g, 0xff10]];
export function plainText(s: string) {
  let out = s;
  for (const [re, zero] of DIGITS) out = out.replace(re, (d) => String(d.charCodeAt(0) - zero));
  return out.replace(/\uff5b/g, '{').replace(/\uff5d/g, '}').replace(/\uff3b/g, '[').replace(/\uff3d/g, ']').replace(/\uff1a/g, ':').replace(/\uff0c/g, ',')
    .replace(/[\uff05\u066a]/g, '%').replace(/\u066b/g, '.').replace(/\u066c/g, '').replace(/\uff02/g, '"').replace(/\ufeff/g, '');
}

/* The first number in a value: 40, "40", "40%", "about 40", "12,5". */
const num = (v: unknown) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v !== 'string') return 0;
  const m = plainText(v).match(/-?\d+(?:[.,]\d+)?/);
  return m ? parseFloat(m[0].replace(',', '.')) : 0;
};

/* Whole characters as people see them: an emoji with a skin tone or a flag is one, never cut in half. */
const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
export const graphemes = (s: string): string[] => (segmenter ? [...segmenter.segment(s)].map((g) => g.segment) : [...s]);

/* Text from the template itself means the assistant left that line as it was. */
const echo = /max \d+ characters|only if you know it|^(n\/?a|none|null|undefined|unknown|not sure|\.+|-+|\?+|…)$/i;
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
/** A line of the answer cut to fit the picture. `said` holds the example values of the prompt, in any language. */
export function clean(v: unknown, max: number, said: Set<string> = new Set()) {
  if (typeof v !== 'string') return undefined;
  /* a line of the picture is short: the rest of a very long value is never shown, and cutting it first keeps every step fast.
     The joiners inside an emoji and inside Persian words stay, the marks that only turn text around go. */
  const s = v.slice(0, 600).replace(/[\u2012-\u2015]/g, ',').replace(/\s+,/g, ',').replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff\s]+/g, ' ')
    .replace(/^[*_`#>\s]+|[*_`\s]+$/g, '').replace(/^["“„«「『](.*)["”“»」』]$/u, '$1').trim();
  if (!s || echo.test(s) || said.has(squash(s))) return undefined;
  const all = graphemes(s);
  if (all.length <= max) return s;
  const cut = all.slice(0, max - 1).join(''), space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
const level = (v: unknown): Level => { const n = Math.round(num(v)); return (n < 1 ? 2 : Math.min(4, n)) as Level; };

/* Whole numbers that add up to exactly 100, as close to the given ones as they can be. */
export function hundred(list: number[]): number[] {
  const sum = list.reduce((a, b) => a + b, 0); if (!list.length) return [];
  const exact = list.map((v) => (sum ? (v / sum) * 100 : 100 / list.length)), out = exact.map(Math.floor);
  const order = exact.map((v, i) => [v - out[i], i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let i = 0, left = 100 - out.reduce((a, b) => a + b, 0); i < left; i++) out[order[i][1]]++;
  return out;
}

/* Every balanced {...} in the text, with the talk around it ignored. `open` says whether a block was left unclosed. */
export function blocks(s: string) {
  const out: string[] = []; let depth = 0, from = 0, quoted = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) { if (ch === '\\') i++; else if (ch === '"') quoted = false; else if (ch === '\n') quoted = false; continue; }
    if (ch === '"' && depth) quoted = true;
    else if (ch === '{') { if (!depth++) from = i; }
    else if (ch === '}' && depth && !--depth) out.push(s.slice(from, i + 1));
  }
  return Object.assign(out, { open: depth > 0 });
}

/* JSON as assistants write it, from strict to loose: as it is, without trailing commas, without comments, with bare keys and single quotes. */
function parse(s: string): unknown {
  const tries = [
    (x: string) => x,
    (x: string) => x.replace(/,\s*([}\]])/g, '$1'),
    (x: string) => x.replace(/(^|[^:"'\\])\/\/[^\n"]*$/gm, '$1').replace(/\/\*[\s\S]*?\*\//g, '').replace(/,\s*([}\]])/g, '$1'),
    (x: string) => x.replace(/(^|[^:"'\\])\/\/[^\n"]*$/gm, '$1').replace(/([{,]\s*)([A-Za-z_][\w]*)\s*:/g, '$1"$2":').replace(/'([^'\\\n]*)'/g, '"$1"').replace(/,\s*([}\]])/g, '$1'),
  ];
  for (const fix of tries) { try { return JSON.parse(fix(s)); } catch { /* the next, looser try */ } }
  return null;
}

type Bag = Record<string, unknown>;
const isBag = (v: unknown): v is Bag => !!v && typeof v === 'object' && !Array.isArray(v);
/* The list of themes: under "themes", or any list of objects, or a map of name to share. */
function themesOf(o: Bag): Bag[] {
  const named = o.themes ?? o.topics ?? o.Themes;
  const list = Array.isArray(named) ? named : Object.values(o).find((v) => Array.isArray(v) && v.some(isBag));
  if (Array.isArray(list)) return list.filter(isBag);
  if (isBag(named)) return Object.entries(named).map(([name, share]) => (isBag(share) ? { name, ...share } : { name, share }));
  return [];
}
/* The value under one of the usual keys, or else the first value of the right kind; the level is never a share. */
const valueOf = (r: Bag, keys: string[], test: (v: unknown) => boolean) => { for (const k of keys) if (test(r[k])) return r[k]; return Object.entries(r).find(([k, v]) => k !== 'level' && test(v))?.[1]; };
const isText = (v: unknown) => typeof v === 'string' && /\p{L}/u.test(v);
const isNumber = (v: unknown) => typeof v === 'number' || (typeof v === 'string' && v.length < 40 && /^\s*\d+(?:[.,]\d+)?\s*%?\s*$/.test(plainText(v)));

/** One answer out of one parsed object, or null when it holds no theme. */
function answerOf(raw: unknown, said: Set<string>, context: string, aliases: Record<string, PersonaId>): Answer | null {
  if (!isBag(raw)) return null;
  const o = raw, seen = new Set<string>(), parts: Part[] = [];
  for (const r of themesOf(o)) {
    /* a share under its own key is read however it is written ("40", "40%", "about 40"); without one, the first plain number counts */
    const given = ['share', 'percent', 'percentage', 'pct', 'value'].map((k) => r[k]).find((v) => v !== undefined && v !== null);
    const name = clean(valueOf(r, ['name', 'theme', 'topic', 'title'], isText), MAX.theme, said), share = num(given ?? valueOf(r, [], isNumber));
    if (!name || share < 0 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase()); parts.push({ name, share, level: level(r.level) });
  }
  if (!parts.length) return null;
  /* themes named without a share each get an even part */
  if (parts.every((p) => p.share <= 0)) parts.forEach((p) => { p.share = 1; });
  const kept = parts.filter((p) => p.share > 0).sort((a, b) => b.share - a.share).slice(0, MAX.themes), shares = hundred(kept.map((p) => p.share)), days = Math.round(num(o.threadDays ?? o.thread_days ?? o.longestThreadDays));
  const named = clean(o.tool, MAX.model, said), model = clean(o.model, MAX.model, said);
  /* a persona off the list is no persona: the page works one out instead, and a reason without its persona goes with it */
  const persona = personaOf(o.persona ?? o.type ?? o.archetype, aliases), why = persona ? clean(o.why ?? o.reason, MAX.why, said) : undefined;
  return {
    persona, why,
    tool: toolNamed(named)?.name ?? toolNamed(model)?.name ?? named ?? toolIn(context)?.name ?? UNNAMED, model, weight: 0,
    parts: kept.map((p, i) => ({ ...p, share: shares[i] })).filter((p) => p.share > 0),
    facts: { question: clean(o.question, MAX.question, said), request: clean(o.request, MAX.request, said), threadDays: days > 1 && days <= 366 ? days : undefined, learned: clean(o.learned, MAX.learned, said) },
  };
}

/* No JSON at all: a list or a table of topics with percentages, the way an assistant answers when it ignores the format. */
function loose(s: string, said: Set<string>): Answer | null {
  const seen = new Set<string>(), parts: Part[] = [];
  for (const raw of s.split('\n')) {
    /* a topic is a short line with a percentage in it; anything else is skipped before a pattern has to read it */
    if (raw.length > 300 || !/[%|]/.test(raw)) continue;
    const line = raw.replace(/[*_`#>]/g, '').trim();
    if (!line || /^[\s|:-]+$/.test(line)) continue;
    let name: string | undefined, share = 0;
    if (line.includes('|')) {
      const cells = line.split('|').map((c) => c.trim()).filter(Boolean);
      const at = cells.findIndex((c) => /^\d{1,3}(?:[.,]\d+)?\s*%?$/.test(c));
      if (at < 0) continue;
      name = cells.find((c, i) => i !== at && /\p{L}/u.test(c)); share = num(cells[at]);
    } else {
      const m = line.match(/^(?:[-•·]|\d+[.)])?\s*(.*?\p{L}.*?)\s*[:\-–—(,]?\s*(\d{1,3}(?:[.,]\d+)?)\s*%/u);
      if (!m) continue;
      name = m[1].replace(/[\s:\-–—(,]+$/, ''); share = num(m[2]);
      /* a sentence with a percentage in it is talk, not a topic */
      if (graphemes(name).length > 40) continue;
    }
    const n = clean(name, MAX.theme, said);
    if (!n || share <= 0 || share > 100 || seen.has(n.toLowerCase())) continue;
    seen.add(n.toLowerCase()); parts.push({ name: n, share, level: 2 });
  }
  if (parts.length < 2) return null;
  const kept = parts.sort((a, b) => b.share - a.share).slice(0, MAX.themes), shares = hundred(kept.map((p) => p.share));
  return { tool: toolIn(s)?.name ?? UNNAMED, weight: 0, parts: kept.map((p, i) => ({ ...p, share: shares[i] })).filter((p) => p.share > 0), facts: {} };
}

/** Reads one or more answers out of pasted text, or says why there was nothing to use. `examples` are the template values of the
    prompt in the page's language; `aliases` are the persona names in that language, so "Analityk" counts as the analyst. */
export function understand(pasted: string, examples: string[] = [], aliases: Record<string, PersonaId> = {}): Reading {
  if (typeof pasted !== 'string' || !pasted.trim()) return { answers: [], problem: 'empty' };
  const said = new Set(examples.map(squash));
  const plain = plainText(pasted.slice(0, LONGEST)), straight = plain.replace(/[\u201c\u201d\u201e\u201f\u00ab\u00bb\u2033\u300c\u300d]/g, '"');
  let open = false;
  for (const s of [plain, straight]) {
    const found = blocks(s); open ||= found.open;
    const answers = found.map((b) => answerOf(parse(b), said, s, aliases)).filter((a): a is Answer => !!a);
    if (answers.length) return { answers };
  }
  const listed = loose(straight, said);
  if (listed) return { answers: [listed] };
  /* the prompt pasted back: its template is there and nothing else */
  if (examples.some((e) => e && plain.includes(e)) || /max \d+ characters/.test(plain)) return { answers: [], problem: 'prompt' };
  if (pasted.length > WORDY) return { answers: [], problem: 'long' };
  if (open || /[{}]|```/.test(plain)) return { answers: [], problem: 'broken' };
  return { answers: [], problem: 'nothing' };
}

/* Reads one or more answers out of pasted text. An empty list means there was nothing to use. */
export const read = (pasted: string, examples: string[] = [], aliases: Record<string, PersonaId> = {}): Answer[] => understand(pasted, examples, aliases).answers;

/* Adds an answer: the same assistant again replaces its older answer, a new one takes an even part of the year. */
export function add(list: Answer[], next: Answer): Answer[] {
  const at = list.findIndex((a) => a.tool === next.tool);
  if (at >= 0) return list.map((a, i) => (i === at ? { ...next, weight: a.weight } : a));
  const all = [...list, next].slice(-MAX.tools), part = 100 / all.length;
  const w = hundred(all.map((a) => (a === next ? part : a.weight * (1 - 1 / all.length) || part)));
  return all.map((a, i) => ({ ...a, weight: w[i] }));
}

/* Moves one share and lets the others give or take in proportion, so the sum stays 100. */
export function share(list: number[], at: number, value: number, least = 5): number[] {
  if (list.length < 2) return [100];
  const top = 100 - least * (list.length - 1), v = Math.max(least, Math.min(top, Math.round(value)));
  const others = list.map((x, i) => (i === at ? 0 : Math.max(0, x - least))), sum = others.reduce((a, b) => a + b, 0), free = 100 - v - least * (list.length - 1);
  const raw = others.map((x, i) => (i === at ? 0 : sum ? (x / sum) * free : free / (list.length - 1)));
  const out = raw.map(Math.floor); out[at] = v;
  let left = 100 - v - raw.reduce((a, x, i) => a + (i === at ? 0 : Math.floor(x) + least), 0);
  return out.map((x, i) => (i === at ? x : x + least + (left-- > 0 ? 1 : 0)));
}

/* One year out of all answers: shares are weighted by how much each assistant was used. A theme named by two counts once, for the one that did more of it. */
export function yearOf(list: Answer[], year = 2026): Year {
  const tools: Tool[] = list.map((a) => ({ name: a.tool, model: a.model, mark: TOOLS.find((t) => t.name === a.tool)?.mark, share: a.weight }));
  const all = new Map<string, Theme & { most: number }>();
  for (const a of list) for (const p of a.parts) {
    const s = (p.share * a.weight) / 100, k = p.name.trim().toLowerCase(), old = all.get(k); if (!k || s <= 0) continue;
    if (!old) all.set(k, { name: p.name.trim(), share: s, level: p.level, tool: a.tool, most: s });
    else { old.share += s; if (s > old.most) { old.most = s; old.tool = a.tool; old.level = p.level; } }
  }
  const top = [...all.values()].sort((a, b) => b.share - a.share).slice(0, MAX.themes), shares = hundred(top.map((t) => t.share));
  const first = [...list].sort((a, b) => b.weight - a.weight), pick = <K extends keyof Facts>(k: K) => first.find((a) => a.facts[k])?.facts[k];
  const days = Math.max(0, ...list.map((a) => a.facts.threadDays ?? 0));
  const out: Year = {
    year, tools, themes: top.map(({ name, level: l, tool }, i) => ({ name, level: l, tool, share: Math.max(1, shares[i]) })),
    facts: { question: pick('question'), request: pick('request'), learned: pick('learned'), threadDays: days || undefined },
  };
  /* the persona of the assistant that had most of the year; without one, the page works it out from the whole year */
  const chose = first.find((a) => a.persona);
  out.persona = chose?.persona ? { id: chose.persona, why: chose.why, by: chose.tool } : { id: derivePersona(out) };
  return out;
}
