/**
 * Translation of the static /revolution/ preview pages.
 *
 * `public/revolution/*.html` is written in English and edited by hand, so the translations never touch
 * it. At build time every segment of the English page is looked up in a string table
 * (`src/data/revolution-i18n/<lang>.json`, keyed by the normalised English string) and replaced.
 *
 * A segment is one of
 *   - the inner HTML of an element that has its own text and only inline children (`em`, `b`, `br` ...),
 *   - a text node of any other element,
 *   - the value of alt, aria-label, title, placeholder (and the description and social `content` of a <meta>).
 *
 * Text without a letter ("+25%", "01", "→") is never a segment. Names, language names, brand names and
 * quotes that stay as they are live in `_invariant.json`. Strings that the page's own scripts put on the
 * screen are listed in `_script.json` and replaced where they stand as a quoted literal.
 *
 * Everything here is pure string work with no dependencies, so the same code runs in the Astro build
 * hook, in the unit tests and in the freshness tests that fail when a table and the English page drift.
 */

export type SegmentKind = 'text' | 'inline' | 'attr' | 'title';

export interface Segment {
  kind: SegmentKind;
  /** The normalised English string: the key of the string table. */
  key: string;
  /** Range of the original page that the translation replaces (trimmed of surrounding whitespace). */
  start: number;
  end: number;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW_TEXT = new Set(['script', 'style']);
/** Elements that can sit inside a segment. `i` is deliberately missing: the preview uses it for icons. */
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'br', 'cite', 'code', 'em', 'kbd', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr']);
const TEXT_ATTRS = new Set(['alt', 'aria-label', 'title', 'placeholder', 'aria-description', 'aria-roledescription']);
const TEXT_META = new Set(['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt']);

interface Attr {
  name: string;
  value: string;
  /** Range of the value inside the quotes. */
  start: number;
  end: number;
}

interface Node {
  type: 'el' | 'text' | 'comment';
  name: string;
  attrs: Attr[];
  children: Node[];
  /** el: range between the open and the close tag. text: the text itself. */
  start: number;
  end: number;
}

function fail(message: string): never {
  throw new Error(`revolutionI18n: ${message}`);
}

/** Collapse whitespace runs. The table keys and the lookups all go through this. */
export function normalise(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

const hasLetter = (s: string): boolean => /\p{L}/u.test(s);

/* ---------------------------------------------------------------- parsing */

const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

function parseOpenTag(html: string, from: number): { name: string; attrs: Attr[]; end: number; selfClose: boolean } {
  let i = from + 1;
  let name = '';
  while (i < html.length && /[^\s/>]/.test(html[i])) name += html[i++];
  const attrsStart = i;
  let quote = '';
  for (; i < html.length; i++) {
    const c = html[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '>') break;
  }
  if (i >= html.length) fail(`unterminated <${name} at offset ${from}`);
  const raw = html.slice(attrsStart, i);
  const selfClose = /\/\s*$/.test(raw);
  const attrs: Attr[] = [];
  for (const m of raw.matchAll(ATTR)) {
    const value = m[2] ?? m[3] ?? m[4];
    if (value === undefined) {
      attrs.push({ name: m[1].toLowerCase(), value: '', start: -1, end: -1 });
      continue;
    }
    const valueOffset = (m[0].length - value.length - (m[4] === undefined ? 1 : 0));
    const start = attrsStart + (m.index ?? 0) + valueOffset;
    attrs.push({ name: m[1].toLowerCase(), value, start, end: start + value.length });
  }
  return { name: name.toLowerCase(), attrs, end: i + 1, selfClose };
}

/** A small HTML tree with source offsets. The preview is machine-friendly markup; anything unbalanced fails loudly. */
export function parse(html: string): Node {
  const root: Node = { type: 'el', name: '#root', attrs: [], children: [], start: 0, end: html.length };
  const stack: Node[] = [root];
  const top = () => stack[stack.length - 1];
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    const textEnd = lt < 0 ? html.length : lt;
    if (textEnd > i) top().children.push({ type: 'text', name: '', attrs: [], children: [], start: i, end: textEnd });
    if (lt < 0) break;
    i = lt;
    if (html.startsWith('<!--', i)) {
      const close = html.indexOf('-->', i + 4);
      if (close < 0) fail('unterminated comment');
      i = close + 3;
    } else if (html[i + 1] === '!' || html[i + 1] === '?') {
      i = html.indexOf('>', i) + 1;
    } else if (html[i + 1] === '/') {
      const close = html.indexOf('>', i);
      const name = html.slice(i + 2, close).trim().toLowerCase();
      const at = stack.map((n) => n.name).lastIndexOf(name);
      if (at < 1) fail(`stray </${name}> at offset ${i}`);
      if (at !== stack.length - 1) fail(`</${name}> at offset ${i} closes <${top().name}> first (unbalanced markup)`);
      const node = stack.pop() as Node;
      node.end = i;
      i = close + 1;
    } else if (/[A-Za-z]/.test(html[i + 1] ?? '')) {
      const tag = parseOpenTag(html, i);
      const node: Node = { type: 'el', name: tag.name, attrs: tag.attrs, children: [], start: tag.end, end: tag.end };
      top().children.push(node);
      i = tag.end;
      if (VOID.has(tag.name) || tag.selfClose) continue;
      if (RAW_TEXT.has(tag.name)) {
        const close = html.toLowerCase().indexOf(`</${tag.name}`, i);
        if (close < 0) fail(`unterminated <${tag.name}>`);
        node.end = close;
        i = html.indexOf('>', close) + 1;
        continue;
      }
      stack.push(node);
    } else {
      // a lone "<" in text
      top().children.push({ type: 'text', name: '', attrs: [], children: [], start: i, end: i + 1 });
      i += 1;
    }
  }
  if (stack.length !== 1) fail(`<${top().name}> is never closed`);
  return root;
}

/* ---------------------------------------------------------------- segments */

/** True when every element below `node` may sit inside a segment. */
function inlineOnly(node: Node): boolean {
  return node.children.every((c) => c.type !== 'el' || (INLINE.has(c.name) && inlineOnly(c)));
}

const ownText = (html: string, node: Node): boolean =>
  node.children.some((c) => c.type === 'text' && hasLetter(html.slice(c.start, c.end)));

function attrSegments(html: string, node: Node, out: Segment[]): void {
  const isMeta = node.name === 'meta';
  const metaKey = isMeta ? (node.attrs.find((a) => a.name === 'name' || a.name === 'property')?.value ?? '') : '';
  for (const a of node.attrs) {
    if (a.start < 0) continue;
    const wanted = isMeta ? a.name === 'content' && TEXT_META.has(metaKey) : TEXT_ATTRS.has(a.name);
    // "Polski · Soon" is composed by the language-list renderer from the translated word for "Soon".
    if (!wanted || !hasLetter(a.value) || / · Soon$/.test(a.value)) continue;
    out.push({ kind: 'attr', key: normalise(a.value), start: a.start, end: a.end });
  }
}

function walk(html: string, node: Node, out: Segment[]): void {
  // Match the React translator: these nodes already contain the locale's own content.
  if (node.type !== 'el' || node.attrs.some((a) => a.name === 'data-own')) return;
  if (node.name !== '#root') attrSegments(html, node, out);
  if (RAW_TEXT.has(node.name)) return;
  if (node.name !== '#root' && ownText(html, node) && inlineOnly(node)) {
    // Inline attributes of the children (alt, aria-label ...) still count.
    const collect = (n: Node) => {
      for (const c of n.children) {
        if (c.type === 'el') {
          attrSegments(html, c, out);
          collect(c);
        }
      }
    };
    collect(node);
    const raw = html.slice(node.start, node.end);
    const lead = raw.length - raw.trimStart().length;
    const trail = raw.length - raw.trimEnd().length;
    out.push({
      kind: node.name === 'title' ? 'title' : 'inline',
      key: normalise(raw),
      start: node.start + lead,
      end: node.end - trail,
    });
    return;
  }
  for (const c of node.children) {
    if (c.type === 'text') {
      const raw = html.slice(c.start, c.end);
      if (!hasLetter(raw)) continue;
      const lead = raw.length - raw.trimStart().length;
      const trail = raw.length - raw.trimEnd().length;
      out.push({ kind: 'text', key: normalise(raw), start: c.start + lead, end: c.end - trail });
    } else {
      walk(html, c, out);
    }
  }
}

/** Every translatable segment of an English page, in document order. */
export function segmentsOf(html: string): Segment[] {
  const out: Segment[] = [];
  walk(html, parse(html), out);
  return out;
}

/** The text nodes that hold a digit and no letter, outside scripts, styles and segments: "18.0%", "€12,400". */
function bareTextsOf(html: string): Array<{ start: number; end: number }> {
  const out: Array<{ start: number; end: number }> = [];
  const visit = (node: Node) => {
    if (node.type !== 'el' || RAW_TEXT.has(node.name) || node.attrs.some((a) => a.name === 'data-own')) return;
    if (node.name !== '#root' && ownText(html, node) && inlineOnly(node)) return;
    for (const c of node.children) {
      if (c.type !== 'text') visit(c);
      else if (/\d[.,]\d/.test(html.slice(c.start, c.end)) && !hasLetter(html.slice(c.start, c.end))) out.push({ start: c.start, end: c.end });
    }
  };
  visit(parse(html));
  return out;
}

/* ---------------------------------------------------------------- numbers */

/**
 * How a language writes what English writes as 12,400.5: its decimal mark, its thousands mark and the
 * length a whole number has to reach before it is grouped (Polish writes 2683 but 12 400). The values are
 * those of the CLDR. A language that is not listed writes numbers the English way.
 */
const NUMBER_STYLE: Record<string, { decimal: string; group: string; from: number }> = {
  pl: { decimal: ',', group: '\u00a0', from: 5 },
  de: { decimal: ',', group: '.', from: 4 },
  es: { decimal: ',', group: '.', from: 5 },
  it: { decimal: ',', group: '.', from: 5 },
  dk: { decimal: ',', group: '.', from: 4 },
  no: { decimal: ',', group: '\u00a0', from: 4 },
};

/** An English number with a decimal point or grouped thousands: "2.70", "12,400", "1,284.5". */
const ENGLISH_NUMBER = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/;

/** "12,400.5" as `lang` writes it; a number with neither mark, and any number in a language that is not listed, comes back as it is. */
export function localNumber(n: string, lang: string | undefined): string {
  const style = lang === undefined ? undefined : NUMBER_STYLE[lang];
  const m = ENGLISH_NUMBER.exec(n);
  if (!style || !m || (!n.includes(',') && m[2] === undefined)) return n;
  const whole = m[1].replace(/,/g, '');
  const grouped = whole.length >= style.from ? whole.replace(/\B(?=(?:\d{3})+$)/g, style.group) : whole;
  return m[2] === undefined ? grouped : grouped + style.decimal + m[2];
}

/** A number of a text that holds no letter: not part of a date, a time or a dotted version. */
const BARE_NUMBER = /(?<![\d.,:/])(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?![\d:/]|[.,]\d)/g;

/** A number with its unit and nothing else: "1.18M", "27.8 KB". Such a text is the same in every language, apart from the number. */
const MEASURE = /^[−+~]?[€$£]?\d[\d.,]*\s?\p{Lu}{1,2}$/u;

/**
 * A text that is a number and no word ("18.0%", "€12,400", "−6.8", "1.18M") as `lang` writes it. No table
 * holds such a text; with no word in it, it cannot be the version of a product either.
 */
export function localBareNumbers(text: string, lang: string | undefined): string {
  if (lang === undefined || !NUMBER_STYLE[lang] || (hasLetter(text) && !MEASURE.test(text.trim()))) return text;
  return text.replace(BARE_NUMBER, (n) => localNumber(n, lang));
}

/* ---------------------------------------------------------------- tables */

export type Table = Record<string, string>;

/** Numbers outside entities: "€113 today" -> ["113"]. `&#8203;` and the like are skipped. A no-break space groups thousands. */
const NUMBER = /&#?\w+;|\d+(?:[.,\u00a0]\d+)*/g;
const numbersIn = (s: string): Array<{ n: string; at: number }> =>
  [...s.matchAll(NUMBER)].filter((m) => /^\d/.test(m[0])).map((m) => ({ n: m[0], at: m.index ?? 0 }));

/** A key with its numbers taken out: "€113 today" and "€127 today" have the same shape. */
export function shapeOf(key: string): string {
  return key.replace(NUMBER, (m) => (/^\d/.test(m) ? '#' : m));
}

const shapes = new WeakMap<Table, Map<string, string>>();

/**
 * The translation of `key`: its own entry or, for a number that changes as the page runs (a ticking budget,
 * a count), the entry of the same shape with `key`'s numbers put in its place. The numbers of the matched
 * entry are found in its translation one by one, as English writes them or as `lang` does, and the number
 * that takes the place is written the same way; when one is not there, or appears twice, nothing is
 * returned, so a guess never reaches the page.
 */
export function lookup(table: Table, key: string, lang?: string): string | undefined {
  const own = table[key];
  if (own !== undefined) return own;
  const live = numbersIn(key);
  if (!live.length) return undefined;
  let byShape = shapes.get(table);
  if (!byShape) {
    byShape = new Map();
    for (const k of Object.keys(table)) if (/\d/.test(k) && !byShape.has(shapeOf(k))) byShape.set(shapeOf(k), k);
    shapes.set(table, byShape);
  }
  const model = byShape.get(shapeOf(key));
  if (model === undefined) return undefined;
  const from = numbersIn(model).map((x) => x.n);
  if (from.length !== live.length || new Set(from).size !== from.length) return undefined;
  const value = table[model];
  const local = from.map((n) => localNumber(n, lang));
  const indexOf = (n: string) => (from.includes(n) ? from.indexOf(n) : local.indexOf(n));
  const found = numbersIn(value);
  if (found.filter((x) => indexOf(x.n) >= 0).length !== from.length) return undefined;
  let out = value;
  for (const x of [...found].reverse()) {
    const i = indexOf(x.n);
    if (i >= 0) out = out.slice(0, x.at) + (x.n === from[i] ? live[i].n : localNumber(live[i].n, lang)) + out.slice(x.at + x.n.length);
  }
  return out;
}

/** The result of one translation pass. */
export interface Translated {
  html: string;
  /** Segments that are in neither the table nor the invariant list. They stay English. */
  missing: string[];
}

/** Apply `edits` (non-overlapping) to `html`. */
function applyEdits(html: string, edits: Array<{ start: number; end: number; text: string }>): string {
  let out = html;
  for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

/**
 * Replace every segment of `html` that `table` has a translation for. Segments in `invariant` stay as
 * they are. Anything else is reported in `missing` and stays English, so a half-finished table still
 * builds (the freshness test is what fails). With `lang`, the numbers of the texts that are no segment
 * (no letter in them) are written the way that language writes numbers.
 */
export function translateSegments(html: string, table: Table, invariant: ReadonlySet<string>, lang?: string): Translated {
  const edits: Array<{ start: number; end: number; text: string }> = [];
  const missing = new Set<string>();
  for (const s of segmentsOf(html)) {
    if (invariant.has(s.key)) {
      // "1.18M" stays as it is in every language, apart from the way its number is written
      const own = localBareNumbers(html.slice(s.start, s.end), lang);
      if (own !== html.slice(s.start, s.end)) edits.push({ start: s.start, end: s.end, text: own });
      continue;
    }
    const tr = lookup(table, s.key, lang);
    if (tr === undefined) {
      missing.add(s.key);
      continue;
    }
    edits.push({ start: s.start, end: s.end, text: tr });
  }
  for (const t of bareTextsOf(html)) {
    const text = localBareNumbers(html.slice(t.start, t.end), lang);
    if (text !== html.slice(t.start, t.end)) edits.push({ ...t, text });
  }
  return { html: applyEdits(html, edits), missing: [...missing] };
}

/** The distinct keys of a page (what a table must cover, together with the invariant list). */
export function keysOf(html: string): string[] {
  return [...new Set(segmentsOf(html).map((s) => s.key))];
}

/* ---------------------------------------------------------------- script strings */

/**
 * A string that a page script puts on the screen is registered as the code around it with the string in
 * double braces: `'aria-label','{{Close menu}}'`. The context keeps `'Score'` in a label array apart from
 * `'Score'` used as a key. Translations of script strings may hold no quote, backslash, backtick or `${`
 * (the tests enforce it), so nothing here needs escaping.
 */
export interface ScriptEntry {
  before: string;
  text: string;
  after: string;
}

export function parseScriptEntry(entry: string): ScriptEntry {
  const m = /^([\s\S]*?)\{\{([\s\S]+?)\}\}([\s\S]*)$/.exec(entry);
  if (!m) fail(`script entry without {{text}}: ${entry}`);
  return { before: m[1], text: m[2], after: m[3] };
}

/** The part of a script string that has to be translated: the text between the braces. */
export const scriptTextOf = (entry: string): string => parseScriptEntry(entry).text;

let scriptCache: { html: string; scripts: Array<{ start: number; end: number }> } | undefined;

/** Raw `<script>` bodies without `src`, with their offsets. Parsing a 600 KB page is slow, so the last page is remembered. */
function inlineScripts(html: string): Array<{ start: number; end: number }> {
  if (scriptCache?.html === html) return scriptCache.scripts;
  const scripts = findInlineScripts(html);
  scriptCache = { html, scripts };
  return scripts;
}

function findInlineScripts(html: string): Array<{ start: number; end: number }> {
  const out: Array<{ start: number; end: number }> = [];
  const walkNodes = (n: Node) => {
    for (const c of n.children) {
      if (c.type !== 'el') continue;
      if (c.name === 'script') {
        const type = c.attrs.find((a) => a.name === 'type')?.value;
        if (!c.attrs.some((a) => a.name === 'src') && (!type || type === 'text/javascript' || type === 'module')) out.push({ start: c.start, end: c.end });
      } else walkNodes(c);
    }
  };
  walkNodes(parse(html));
  return out;
}

/** Does the code of `entry` stand in one of the page's scripts? */
export function scriptHasEntry(html: string, entry: string): boolean {
  const { before, text, after } = parseScriptEntry(entry);
  const needle = before + text + after;
  return inlineScripts(html).some(({ start, end }) => html.slice(start, end).includes(needle));
}

/** Replace the registered strings of the page's scripts with their translations. */
export function translateScripts(html: string, entries: readonly string[], table: Table, invariant: ReadonlySet<string>): Translated {
  const missing = new Set<string>();
  const edits: Array<{ start: number; end: number; text: string }> = [];
  const parsed = entries.map(parseScriptEntry);
  for (const { start, end } of inlineScripts(html)) {
    let code = html.slice(start, end);
    for (const { before, text, after } of parsed) {
      if (invariant.has(text)) continue;
      const tr = table[text];
      if (tr === undefined) {
        missing.add(text);
        continue;
      }
      // split/join, so nothing in the string is read as a pattern
      code = code.split(before + text + after).join(before + tr + after);
    }
    edits.push({ start, end, text: code });
  }
  return { html: applyEdits(html, edits), missing: [...missing] };
}

/* ---------------------------------------------------------------- css content strings */

/** A string the page's stylesheets draw with `content: "..."`, and the selector that draws it. */
export interface CssEntry {
  selector: string;
  text: string;
}

/**
 * A `<style>` block that redraws the registered strings, to go last in `<head>`. The selector of an entry
 * has to be at least as specific as the rule it overrides (the freshness test cannot check that).
 */
export function cssContentOverrides(entries: readonly CssEntry[], table: Table, invariant: ReadonlySet<string>): { style: string; missing: string[] } {
  const rules: string[] = [];
  const missing: string[] = [];
  for (const { selector, text } of entries) {
    if (invariant.has(text)) continue;
    const tr = table[text];
    if (tr === undefined) missing.push(text);
    else rules.push(`${selector}{content:"${tr}"}`);
  }
  return { style: rules.length ? `<style>${rules.join('')}</style>` : '', missing };
}

/* ---------------------------------------------------------------- checks used by the tests */

/** Digit groups of a string, sorted: "6 December, 18:00" -> ["18:00", "6"]. */
export function numbersOf(s: string): string[] {
  return (s.replace(/&[#\w]+;/g, ' ').match(/\d+(?:[.,:\u00a0]\d+)*/g) ?? []).sort();
}

/** The tags of a segment in order, attributes included, `br` and `wbr` left out (line breaks move between languages). */
export function tagSkeleton(s: string): string[] {
  return [...s.matchAll(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi)].filter((m) => !/^w?br$/i.test(m[1])).map((m) => m[0].replace(/\s+/g, ' '));
}
