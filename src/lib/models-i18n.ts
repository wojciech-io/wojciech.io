// The words of the model pages in nine languages. Every string is written in English where it is used, inside t(...),
// and looked up in a table keyed by that English (src/data/models-i18n/<lang>.json), the way the menu and the footer
// look theirs up in src/data/revolution-i18n/. Numbers, names and prices go in as {placeholders}, so a sentence built
// from the data stays translated when the Saturday refresh moves the numbers: the template is translated, never one of
// its results. This file has no tables, so the scripts of the pages can import it; models-i18n-tables.ts has them.

/** The languages the model pages are in besides English, in the order of the language list. */
export const MODEL_LANGS = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'] as const;
export type Lang = 'en' | (typeof MODEL_LANGS)[number];
/** A translation: one string, or the forms of a count by the plural rules of its language (Intl.PluralRules). */
export type Entry = string | Partial<Record<Intl.LDMLPluralRule, string>>;
export type Table = Record<string, Entry>;
export type Vars = Record<string, string | number>;

/** What a page in each language says about itself: html lang, hreflang, Open Graph locale, direction, and the locale of its dates and lists. */
export const LANG_META: Record<Lang, { html: string; hreflang: string; og: string; dir: 'ltr' | 'rtl'; intl: string }> = {
  en: { html: 'en', hreflang: 'en', og: 'en_US', dir: 'ltr', intl: 'en-GB' },
  pl: { html: 'pl', hreflang: 'pl', og: 'pl_PL', dir: 'ltr', intl: 'pl-PL' },
  de: { html: 'de-DE', hreflang: 'de-DE', og: 'de_DE', dir: 'ltr', intl: 'de-DE' },
  es: { html: 'es-ES', hreflang: 'es-ES', og: 'es_ES', dir: 'ltr', intl: 'es-ES' },
  it: { html: 'it-IT', hreflang: 'it-IT', og: 'it_IT', dir: 'ltr', intl: 'it-IT' },
  dk: { html: 'da-DK', hreflang: 'da-DK', og: 'da_DK', dir: 'ltr', intl: 'da-DK' },
  no: { html: 'nb-NO', hreflang: 'nb-NO', og: 'nb_NO', dir: 'ltr', intl: 'nb-NO' },
  jp: { html: 'ja-JP', hreflang: 'ja-JP', og: 'ja_JP', dir: 'ltr', intl: 'ja-JP' },
  ar: { html: 'ar', hreflang: 'ar', og: 'ar_SA', dir: 'rtl', intl: 'ar-u-nu-latn' },
};

/** Marks a string that is translated where it is shown, so the list of strings to translate finds it. Returns it as it is. */
export const _ = <S extends string>(en: S): S => en;
/** The same for what can follow "I need" in the prompt: it is translated as the rest of that sentence. */
export const _say = _;

export const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

export interface T {
  /** The English string in this language, with its placeholders filled. A string the table lacks stays English. */
  (en: string, vars?: Vars): string;
  /** A count. `one` and `other` are the English forms; a table keeps every form of its language under the `other` one. `{n}` is the count. */
  n(count: number, one: string, other: string, vars?: Vars): string;
  /** "a, b and c" in this language. */
  list(items: string[]): string;
  /** "a or b" in this language. */
  or(items: string[]): string;
  /** A name inside a sentence: its first letter small where the language writes it so. German keeps its nouns, and scripts without case stay as they are. */
  low(s: string): string;
  /** A day of the data, "19 December 2026" in this language. */
  date(day: string): string;
  /** A number written the way this language writes it, rounded to `digits` after the point: 1,250 or 1 250, 1.5 or 1,5. */
  num(n: number, digits?: number): string;
  /** An address of the site in this language: /models/ becomes /pl/models/. */
  path(p: string): string;
  lang: Lang;
}

const LOWER = new Set<Lang>(['en', 'pl', 'es', 'it', 'dk', 'no']);

export function translator(lang: Lang, table: Table = {}): T {
  const intl = LANG_META[lang].intl;
  const plural = new Intl.PluralRules(intl);
  const and = new Intl.ListFormat(intl, { type: 'conjunction' });
  const or = new Intl.ListFormat(intl, { type: 'disjunction' });
  const one = (en: string): string | undefined => { const e = table[en]; return typeof e === 'string' ? e : e?.other; };
  /* Polish does not leave a word of one letter at the end of a line: "w", "z", "i" keep to the word after them. */
  const tie = lang === 'pl' ? (s: string) => s.replace(/(^|[\s(>])([aiouwzAIOUWZ]) (?=\S)/g, '$1$2\u00A0') : (s: string) => s;
  const t = ((en: string, vars?: Vars) => tie(fill(one(en) ?? en, vars))) as T;
  t.n = (count, a, b, vars) => {
    const all = { n: count, ...vars }; const e = lang === 'en' ? undefined : table[b];
    if (e === undefined) return fill(count === 1 ? a : b, all);
    return tie(fill(typeof e === 'string' ? e : e[plural.select(count)] ?? e.other ?? b, all));
  };
  t.list = (items) => and.format(items);
  t.or = (items) => or.format(items);
  /* a name that starts with two capitals (API, GPT) keeps them */
  t.low = (s) => (LOWER.has(lang) && !/^\p{Lu}{2}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  t.date = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString(intl, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/ /g, '\u00A0');
  t.num = (n, digits = 0) => Number(n.toFixed(digits)).toLocaleString(intl);
  t.path = (p) => (lang === 'en' || !p.startsWith('/') ? p : `/${lang}${p}`);
  t.lang = lang;
  return t;
}

/** English: the strings as written. Every function that speaks takes a translator and falls back to this one. */
export const EN = translator('en');

/** The translator of a page in the browser: the language and the table the page carries in #m-t. */
export function pageT(): T {
  const el = typeof document === 'undefined' ? null : document.getElementById('m-t');
  if (!el?.textContent) return EN;
  const { lang, t } = JSON.parse(el.textContent) as { lang: Lang; t: Table };
  return translator(lang, t);
}

/** The hreflang order of the rest of the site (localizedPageAlternates): the languages of the old home pages, then Arabic. */
const ALTERNATE_ORDER: Lang[] = ['de', 'dk', 'no', 'jp', 'it', 'es', 'pl', 'ar'];
/** The addresses of one page of the models in every language, for hreflang. `path` is the English one: /models/jobs/. */
export const modelAlternates = (path: string) => [
  { lang: 'x-default', href: `https://wojciech.io${path}` },
  { lang: 'en', href: `https://wojciech.io${path}` },
  ...ALTERNATE_ORDER.map((l) => ({ lang: LANG_META[l].hreflang, href: `https://wojciech.io/${l}${path}` })),
];
