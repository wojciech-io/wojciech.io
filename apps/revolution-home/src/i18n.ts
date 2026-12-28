/**
 * Translation of the React pages of the /revolution/ preview, in the browser.
 *
 * The string tables in src/data/revolution-i18n/ are keyed by segments of the prerendered English page
 * (see src/lib/revolutionI18n.ts). The build embeds the table of a translated page as
 * `<script type="application/json" id="rev-i18n">`. Here the same segments are found in the live DOM that
 * React renders and their text is swapped in place, so React keeps its nodes. A MutationObserver translates
 * what React writes later (menus, state changes) before the browser paints it.
 *
 * Every text node and attribute that is changed remembers its English value. When React writes new English
 * text into a node it is translated again from that.
 */

import { localBareNumbers, lookup, normalise } from '../../../src/lib/revolutionI18n';
import { feedPath } from '../../../src/lib/feedPaths';
import { rootHref } from '../../../src/lib/rootPages';

export interface LangLink {
  key: string;
  code: string;
  name: string;
  lang: string;
  /** Where the language lives; null while it has no page ("Soon"). */
  href: string | null;
}

export interface I18nConfig {
  /** Locale key of this page: en, pl, de ... */
  lang: string;
  langs: LangLink[];
  /** English segment -> translation. Absent on the English page; on the others loadTable() fetches it from `ts`. */
  t?: Record<string, string>;
  /** Address of the string table of this language, a file every page of it shares (src/lib/revolutionLocalePages.ts). */
  ts?: string;
  /** Preview pages that exist in every language, e.g. index.html. */
  pages?: string[];
  /** Set on the main domain (src/lib/mountRoot.ts): this page's address, and the Astro pages of this language. */
  root?: { here: string; own: string[] };
}

export function readConfig(): I18nConfig | null {
  const el = document.getElementById('rev-i18n');
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as I18nConfig;
  } catch {
    return null;
  }
}

/** Polish typography: a one-letter word (a, i, o, u, w, z) never ends a line, so it holds on to the word after it. */
const SHORT = /(^|[\s(>])([aiouwz]) (?=[^\s<])/gi;
export const holdShortWords = (s: string): string => s.replace(SHORT, '$1$2\u00a0').replace(SHORT, '$1$2\u00a0'); // twice: two in a row share a space

/** Fetches the string table into the config. The head preloads the same address, so this usually finds it waiting. */
export async function loadTable(cfg: I18nConfig | null): Promise<void> {
  if (!cfg?.ts || cfg.t) return;
  const r = await fetch(cfg.ts);
  if (!r.ok) throw new Error(`i18n: ${cfg.ts} answered ${r.status}`);
  const t = (await r.json()) as Record<string, string>;
  if (cfg.lang === 'pl') for (const k in t) t[k] = holdShortWords(t[k]);
  cfg.t = t;
}

/** The RSS feed of this page's language (src/lib/feeds.ts); languages without articles get the English one. */
export const feedHref = (): string => feedPath(readConfig()?.lang);

/* The languages that have a free folder page (src/pages/[locale]/packs/). */
const PACK_LANGS = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'] as const;
/** A free folder page in this page's language. The prefix comes from the fixed list, never from the page itself. */
export const packHref = (id: 'gtm-agent'): string => {
  const lang = readConfig()?.lang;
  const prefix = PACK_LANGS.find((l) => l === lang);
  return `${prefix ? `/${prefix}` : ''}/packs/${id}/`;
};

/* ---------------------------------------------------------------- the same rules as revolutionI18n.ts */

const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'br', 'cite', 'code', 'em', 'kbd', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const ATTRS = ['alt', 'aria-label', 'title', 'placeholder', 'aria-description', 'aria-roledescription'];
const hasLetter = (s: string) => /\p{L}/u.test(s);

/* ---------------------------------------------------------------- English memory */

const enText = new WeakMap<Text, string>();
const ourText = new WeakMap<Text, string>();
const enAttr = new WeakMap<Element, Map<string, string>>();
const ourAttr = new WeakMap<Element, Map<string, string>>();

/** The English text of a node: what React last wrote into it. */
function englishOf(t: Text): string {
  const v = t.nodeValue ?? '';
  if (ourText.has(t) && ourText.get(t) === v) return enText.get(t) ?? v;
  enText.set(t, v);
  ourText.delete(t);
  return v;
}

function setText(t: Text, value: string): void {
  const en = englishOf(t);
  enText.set(t, en);
  ourText.set(t, value);
  if (t.nodeValue !== value) t.nodeValue = value;
}

function englishAttr(el: Element, name: string): string | null {
  const v = el.getAttribute(name);
  if (v === null) return null;
  const ours = ourAttr.get(el)?.get(name);
  if (ours !== undefined && ours === v) return enAttr.get(el)?.get(name) ?? v;
  ourAttr.get(el)?.delete(name);
  if (!enAttr.has(el)) enAttr.set(el, new Map());
  enAttr.get(el)!.set(name, v);
  return v;
}

function setAttr(el: Element, name: string, value: string): void {
  const en = englishAttr(el, name);
  if (en === null) return;
  if (!ourAttr.has(el)) ourAttr.set(el, new Map());
  ourAttr.get(el)!.set(name, value);
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

/* ---------------------------------------------------------------- serialising like innerHTML, in English */

const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/\u00a0/g, '&nbsp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/\u00a0/g, '&nbsp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function serialise(node: Node): string {
  let out = '';
  for (const c of Array.from(node.childNodes)) {
    if (c.nodeType === 3) out += escText(englishOf(c as Text));
    else if (c.nodeType === 1) {
      const el = c as Element;
      const tag = el.localName;
      let attrs = '';
      for (const a of Array.from(el.attributes)) attrs += ` ${a.name}="${escAttr(ATTRS.includes(a.name) || a.name === 'href' || a.name === 'target' ? (englishAttr(el, a.name) ?? a.value) : a.value)}"`;
      out += `<${tag}${attrs}>`;
      if (!VOID.has(tag)) out += `${serialise(el)}</${tag}>`;
    }
  }
  return out;
}

/* ---------------------------------------------------------------- segments */

const inlineOnly = (el: Element): boolean => Array.from(el.children).every((c) => INLINE.has(c.localName) && inlineOnly(c));
const ownText = (el: Element): boolean => Array.from(el.childNodes).some((c) => c.nodeType === 3 && hasLetter(englishOf(c as Text)));
const isSegment = (el: Element): boolean => !RAW.has(el.localName) && ownText(el) && inlineOnly(el);

/** Children as a flat list of tags and runs of text, in document order. */
function tokens(node: Node, out: Array<string | Text[]> = []): Array<string | Text[]> {
  for (const c of Array.from(node.childNodes)) {
    if (c.nodeType === 3) {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(c as Text);
      else out.push([c as Text]);
    } else if (c.nodeType === 1) {
      const el = c as Element;
      out.push(`<${el.localName}>`);
      if (!VOID.has(el.localName)) {
        tokens(el, out);
        out.push(`</${el.localName}>`);
      }
    }
  }
  return out;
}

/** Put `html` (the translation, same tags as the English) into `el` without replacing React's nodes. */
function applySegment(el: Element, html: string): void {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  const have = tokens(el);
  const want = tokens(tpl.content);
  // Walk both lists slot by slot: a slot is the run of text between two tags.
  const slots = (list: Array<string | Text[]>) => {
    const res: Array<Text[] | null> = [];
    let cur: Text[] | null = null;
    for (const x of list) {
      if (typeof x === 'string') {
        res.push(cur);
        cur = null;
      } else cur = x;
    }
    res.push(cur);
    return res;
  };
  const tags = (list: Array<string | Text[]>) => list.filter((x) => typeof x === 'string').join('');
  if (tags(have) !== tags(want) || slots(want).some((run, i) => run && !slots(have)[i] && run.some((t) => t.nodeValue?.trim()))) {
    // A <br> moved: the node structure differs, so the children are replaced.
    for (const t of have.filter(Array.isArray).flat()) englishOf(t);
    el.replaceChildren(...Array.from(tpl.content.childNodes));
    return;
  }
  const a = slots(have);
  const b = slots(want);
  const first = a.findIndex((s) => s !== null);
  const lastIdx = a.length - 1 - [...a].reverse().findIndex((s) => s !== null);
  a.forEach((run, i) => {
    let text = (b[i] ?? []).map((t) => t.nodeValue).join('');
    if (!run) return;
    const en = run.map(englishOf).join('');
    // keep the whitespace around the segment, as the build does
    if (i === first) text = en.slice(0, en.length - en.trimStart().length) + text.trimStart();
    if (i === lastIdx) text = text.trimEnd() + en.slice(en.trimEnd().length);
    setText(run[0], text);
    for (const t of run.slice(1)) setText(t, '');
  });
}

function translateAttrs(el: Element, t: Record<string, string>, lang: string): void {
  for (const name of ATTRS) {
    const en = englishAttr(el, name);
    if (en === null || !hasLetter(en)) continue;
    const tr = lookup(t, normalise(en), lang);
    if (tr !== undefined) setAttr(el, name, tr);
  }
}

/** `about.html`, `work/x.html` -> `/revolution/…`; pages that exist in this language stay in it. */
function fixLink(el: Element, cfg: I18nConfig): void {
  if (el.localName !== 'a') return;
  // the English href is remembered like a text attribute, so a segment's key never sees the rewritten link
  const href = englishAttr(el, 'href');
  if (!href) return;
  if (cfg.root) {
    const to = rootHref(href, { lang: cfg.lang, here: cfg.root.here, pages: cfg.pages ?? [], own: cfg.root.own });
    if (to === null) return;
    setAttr(el, 'href', to);
    // the preview opened the live site in a new tab; here it is the same site
    if (/^https:\/\/wojciech\.io(?:[/?#]|$)/.test(href)) setAttr(el, 'target', '_self');
    return;
  }
  const m = /^(?:\.\/|\/revolution\/)?((?:[\w-]+\/)?[\w-]+\.html)([?#].*)?$/.exec(href);
  if (!m) return;
  const page = m[1];
  const here = (cfg.pages ?? []).includes(page);
  const path = here ? (page === 'index.html' ? `/revolution/${cfg.lang}/` : `/revolution/${cfg.lang}/${page}`) : `/revolution/${page}`;
  setAttr(el, 'href', path + (m[2] ?? ''));
}

/** What a component wrote in the language of the page itself (dates, cities, book.tsx). "Do" is Thursday there, not a word to translate. */
const OWN = '[data-own]';

function walk(el: Element, cfg: I18nConfig): void {
  if (el.matches(OWN)) return;
  const t = cfg.t ?? {};
  translateAttrs(el, t, cfg.lang);
  fixLink(el, cfg);
  if (RAW.has(el.localName)) return;
  if (isSegment(el)) {
    el.querySelectorAll('*').forEach((c) => { translateAttrs(c, t, cfg.lang); fixLink(c, cfg); });
    const en = normalise(serialise(el));
    // "1.18M" is in no table: it stays, apart from the way its number is written
    const tr = lookup(t, en, cfg.lang) ?? (en.includes('<') || localBareNumbers(en, cfg.lang) === en ? undefined : localBareNumbers(en, cfg.lang));
    if (tr !== undefined) applySegment(el, tr);
    return;
  }
  for (const c of Array.from(el.childNodes)) {
    if (c.nodeType === 1) walk(c as Element, cfg);
    else if (c.nodeType === 3) {
      const en = englishOf(c as Text);
      if (!hasLetter(en)) {
        // no table holds a text without a letter ("18.0%"): its numbers are written the way the language writes them
        const own = localBareNumbers(en, cfg.lang);
        if (own !== en) setText(c as Text, own);
        continue;
      }
      const own = localBareNumbers(normalise(en), cfg.lang);
      const tr = lookup(t, normalise(en), cfg.lang) ?? (own === normalise(en) ? undefined : own);
      if (tr === undefined) continue;
      setText(c as Text, en.slice(0, en.length - en.trimStart().length) + tr + en.slice(en.trimEnd().length));
    }
  }
}

/** The outermost segment element that holds `node`, if any (the one the build finds from the top). */
function segmentOf(node: Node, root: Element): Element | null {
  let found: Element | null = null;
  for (let el = node.nodeType === 1 ? (node as Element) : node.parentElement; el && el !== root; el = el.parentElement) {
    if (isSegment(el)) found = el;
    // a block element cannot sit inside a segment, so nothing above it is one
    if (!INLINE.has(el.localName)) break;
  }
  return found;
}

/** The English page on the main domain has no text to change, only its links. */
function keepLinks(root: Element, cfg: I18nConfig): () => void {
  const fix = (el: Element) => { fixLink(el, cfg); el.querySelectorAll('a[href]').forEach((a) => fixLink(a, cfg)); };
  fix(root);
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'attributes') fixLink(r.target as Element, cfg);
      else for (const n of Array.from(r.addedNodes)) if (n.nodeType === 1) fix(n as Element);
    }
    mo.takeRecords();
  });
  mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
  return () => mo.disconnect();
}

/** Translate `root` now and keep translating what React renders into it. Returns a stop function. */
export function translatePage(root: Element, cfg: I18nConfig): () => void {
  if (!cfg.t || cfg.lang === 'en') return cfg.root ? keepLinks(root, cfg) : () => {};
  walk(root, cfg);
  const mo = new MutationObserver((records) => {
    const todo = new Set<Element>();
    for (const r of records) {
      const target = r.target;
      const seg = segmentOf(target, root);
      if (seg) todo.add(seg);
      else if (r.type === 'characterData') {
        const p = target.parentElement;
        if (p) todo.add(p);
      } else if (r.type === 'attributes') todo.add(target as Element);
      else {
        for (const n of Array.from(r.addedNodes)) {
          if (n.nodeType === 1) todo.add(n as Element);
          else if (n.parentElement) todo.add(n.parentElement);
        }
      }
    }
    for (const el of todo) if (el.isConnected && !el.closest(OWN)) walk(el, cfg);
    mo.takeRecords();
  });
  mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, 'href'] });
  return () => mo.disconnect();
}
