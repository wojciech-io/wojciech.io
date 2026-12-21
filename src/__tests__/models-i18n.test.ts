import { describe, expect, it } from 'vitest';
import { dataKeys, modelKeys } from '../lib/models-i18n-keys';
import { LANG_META, MODEL_LANGS, translator, type Entry } from '../lib/models-i18n';
import { TABLES } from '../lib/models-i18n-tables';

// The words of the model pages in eight languages (src/data/models-i18n/). A string written in English in the code is
// a key; scripts/i18n/translate-models.mjs fills the tables with DeepL and a person reads them.
const KEYS = modelKeys();
const DATA = dataKeys();
const marks = (s: string) => [...s.matchAll(/\{(\w+)\}|<\/?[a-z]+/g)].map((m) => m[0]).sort().join(' ');
const forms = (e: Entry) => (typeof e === 'string' ? [e] : Object.values(e).filter((x): x is string => typeof x === 'string'));
/* the forms a whole count can take in a language */
const counts = (lang: string) => [...new Set([0, 1, 2, 3, 4, 5, 11, 12, 21, 22, 100, 101, 102].map((n) => new Intl.PluralRules(LANG_META[lang as 'pl'].intl).select(n)))];

describe('the tables of the model pages', () => {
  it('finds the strings of the pages in the code', () => {
    expect(KEYS.length).toBeGreaterThan(400);
    expect(KEYS.some((k) => k.en === 'Best value')).toBe(true);
    expect(KEYS.some((k) => k.plural?.[1] === '{n} points behind')).toBe(true);
    expect(KEYS.filter((k) => k.say).length).toBeGreaterThan(10);
  });

  it.each(MODEL_LANGS)('%s has every string of the pages', (lang) => {
    const table = TABLES[lang];
    expect(KEYS.filter((k) => table[k.plural ? k.plural[1] : k.en] === undefined).map((k) => k.en)).toEqual([]);
  });

  it.each(MODEL_LANGS)('%s keeps every placeholder and every tag', (lang) => {
    const bad: string[] = [];
    for (const k of KEYS) {
      const e = TABLES[lang][k.plural ? k.plural[1] : k.en]; if (e === undefined) continue;
      const want = marks(k.plural ? k.plural[1] : k.en);
      for (const f of forms(e)) if (marks(f) !== want && !(k.plural && marks(f) === want.replace('{n}', '').trim())) bad.push(`${k.en} -> ${f}`);
    }
    for (const en of DATA) { const e = TABLES[lang][en]; if (typeof e === 'string' && marks(e) !== marks(en)) bad.push(`${en} -> ${e}`); }
    expect(bad).toEqual([]);
  });

  it.each(MODEL_LANGS)('%s has a form for every whole count', (lang) => {
    const cats = counts(lang);
    const bad = KEYS.filter((k) => k.plural).flatMap((k) => {
      const e = TABLES[lang][k.plural![1]];
      if (e === undefined || cats.length === 1) return [];
      return typeof e === 'string' ? [`${k.plural![1]}: one form for ${cats.join(', ')}`] : cats.filter((c) => !e[c] && !e.other).map((c) => `${k.plural![1]}: no ${c}`);
    });
    expect(bad).toEqual([]);
  });

  it.each(MODEL_LANGS)('%s has no dashes and no English left in a long sentence', (lang) => {
    const bad: string[] = [];
    for (const [en, e] of Object.entries(TABLES[lang])) for (const f of forms(e)) {
      if (/[–—]/.test(f)) bad.push(`dash: ${f}`);
      if (en.length > 40 && f === en) bad.push(`not translated: ${f}`);
    }
    expect(bad).toEqual([]);
  });

  it('German says Sie, and Polish says ty', () => {
    const de = Object.values(TABLES.de).flatMap(forms).filter((s) => /\b(du|dich|dir|dein|deine|deinen|deinem|deiner)\b/i.test(s));
    expect(de).toEqual([]);
    const pl = Object.values(TABLES.pl).flatMap(forms).filter((s) => /\b(Pan|Pani|Państwo|Państwa)\b/.test(s));
    expect(pl).toEqual([]);
  });

  it('a phrase after "I need" is a phrase, not a sentence', () => {
    for (const lang of MODEL_LANGS) for (const k of KEYS.filter((x) => x.say)) {
      const s = TABLES[lang][k.en] as string;
      expect(s, `${lang}: ${k.en}`).not.toMatch(/[.。!?]$/u);
    }
  });

  it('fills a count with the form of its language', () => {
    const pl = translator('pl', TABLES.pl);
    expect(pl.n(1, '{n} point behind', '{n} points behind')).toMatch(/^1 /);
    expect(pl.n(5, '{n} point behind', '{n} points behind')).toMatch(/^5 /);
    expect(pl.n(2, '{n} point behind', '{n} points behind')).not.toBe(pl.n(5, '{n} point behind', '{n} points behind').replace('5', '2'));
  });
});
