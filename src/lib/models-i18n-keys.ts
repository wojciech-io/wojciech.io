// Every English string the model pages say, found in their code: t('...'), t.n(count, '...', '...') and _('...'), the
// marker for a string that is translated where it is shown. The test of the tables and the DeepL script both read this
// list, so a string added to a page is missing from every table until it is translated.
// The descriptions of the extra lists (`test` in model-boards.json) come from the data and change with the Saturday
// refresh. They are listed apart, and a table without one shows that sentence in English instead of failing.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Where the words of the model pages are written. */
export const MODEL_SOURCES = [
  'src/lib/models.ts', 'src/lib/guide.ts', 'src/lib/ask.ts', 'src/lib/grid.ts', 'src/lib/versus.ts', 'src/lib/model-about.ts', 'src/lib/method.ts', 'src/lib/media.ts',
  'src/data/models.ts', 'src/data/model-takes.ts', 'src/components/models',
];

/** `say`: it completes "I need ...". `plural`: the English forms of a count; its table entry is under the second. */
export interface Key { en: string; plural?: [one: string, other: string]; say?: boolean; file: string }

const files = (root: string, p: string): string[] => {
  const at = join(root, p); if (!existsSync(at)) return [];
  return statSync(at).isDirectory() ? readdirSync(at, { recursive: true }).map(String).filter((f) => /\.(ts|astro)$/.test(f)).map((f) => join(p, f)) : [p];
};

/** A string literal at `i`: its text and where it ends. */
function literal(src: string, i: number): { text: string; end: number } | undefined {
  const q = src[i]; if (q !== "'" && q !== '"') return undefined;
  let text = ''; let k = i + 1;
  for (; k < src.length && src[k] !== q; k++) { if (src[k] === '\\') k++; text += src[k]; }
  return { text, end: k + 1 };
}
/** The arguments of a call whose "(" is at `open`, as the stretches of source between its top-level commas. */
function args(src: string, open: number): string[] {
  const out: string[] = []; let depth = 0; let from = open + 1;
  for (let k = open; k < src.length; k++) {
    const c = src[k];
    if (c === "'" || c === '"') { k = literal(src, k)!.end - 1; continue; }
    if (c === '`') { k = src.indexOf('`', k + 1); continue; }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) { depth--; if (depth === 0) { out.push(src.slice(from, k)); return out; } }
    else if (c === ',' && depth === 1) { out.push(src.slice(from, k)); from = k + 1; }
  }
  return out;
}
/** The strings an argument can be: 'a', or both sides of x ? 'a' : 'b'. Strings inside a call of their own are left to that call. */
function strings(arg: string): string[] {
  const out: string[] = []; let depth = 0;
  for (let k = 0; k < arg.length; k++) {
    const c = arg[k];
    if (c === "'" || c === '"') { const l = literal(arg, k)!; if (!depth && l.text) out.push(l.text); k = l.end - 1; }
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
  }
  return out;
}

export const modelKeys = (root = process.cwd()): Key[] => keysIn(MODEL_SOURCES, root);

/** The strings of any set of files, the same way: the model pages and the pack pages each read their own. */
export function keysIn(sources: string[], root = process.cwd()): Key[] {
  const out = new Map<string, Key>();
  const put = (k: Key) => { const id = k.plural ? k.plural[1] : k.en; if (!out.has(id)) out.set(id, k); };
  for (const file of sources.flatMap((p) => files(root, p))) {
    const src = readFileSync(join(root, file), 'utf8');
    for (const m of src.matchAll(/(?<![\w.$])(t\.n|t|_|_say)\(/g)) {
      const a = args(src, m.index + m[0].length - 1);
      if (m[1] === 't.n') { const [one, other] = [strings(a[1] ?? '')[0], strings(a[2] ?? '')[0]]; if (one && other) put({ en: other, plural: [one, other], file }); continue; }
      for (const en of strings(a[0] ?? '')) put({ en, say: m[1] === '_say' || undefined, file });
    }
  }
  return [...out.values()];
}

/** The sentences from the data, which the Saturday refresh may change. */
export const dataKeys = (root = process.cwd()): string[] => {
  const { boards } = JSON.parse(readFileSync(join(root, 'src/data/model-boards.json'), 'utf8')) as { boards: { test?: string }[] };
  return [...new Set(boards.flatMap((b) => (b.test ? [b.test] : [])))];
};
