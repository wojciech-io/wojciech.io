// The pair pages in eight languages: src/data/pairs-i18n/ holds the words the tables of the model pages do not have.
import { describe, expect, it } from 'vitest';
import { PAIRS } from '../data/pairs';
import { MODEL_LANGS } from '../lib/models-i18n';
import { keysIn } from '../lib/models-i18n-keys';
import { tableOf } from '../lib/models-i18n-tables';
import { headings } from '../lib/pair';
import { PAIR_SOURCES, PAIR_TABLES, pairT } from '../lib/pair-i18n';

const KEYS = keysIn(PAIR_SOURCES).map((k) => k.en);
const marks = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[0]).sort().join(' ');

describe.each(MODEL_LANGS)('pair pages in %s', (lang) => {
  const own = PAIR_TABLES[lang] as Record<string, string>;
  it('has every string of the pages', () => expect(KEYS.filter((k) => own[k] === undefined && tableOf(lang)[k] === undefined)).toEqual([]));
  it('has no string the pages stopped using', () => expect(Object.keys(own).filter((k) => !KEYS.includes(k))).toEqual([]));
  it('keeps every placeholder and leaves no English', () => {
    for (const [en, s] of Object.entries(own)) { expect(marks(s), en).toBe(marks(en)); if (en !== '{n} s') expect(s, en).not.toBe(en); }
  });
  it('keeps every description short enough for a search result', () => expect(PAIRS.map((p) => pairT(lang)(p.description)).filter((d) => d.length > 160)).toEqual([]));
  it('has no dashes', () => expect(Object.values(own).filter((s) => /[–—]/.test(s))).toEqual([]));
  it('fills every heading', () => { for (const p of PAIRS) for (const s of Object.values(headings(p, pairT(lang)))) expect(s).not.toMatch(/[{}]/); });
});
it('German says Sie, and Polish says ty', () => {
  expect(Object.values(PAIR_TABLES.de).filter((s) => /\b(du|dich|dir|dein\w*)\b/i.test(String(s)))).toEqual([]);
  expect(Object.values(PAIR_TABLES.pl).filter((s) => /\b(Pan|Pani|Państwo|Państwa)\b/.test(String(s)))).toEqual([]);
});
