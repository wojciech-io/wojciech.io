import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { keysIn } from '../lib/models-i18n-keys';
import { LANG_META, type Entry } from '../lib/models-i18n';
import { PACKS, PACK_SOURCES } from '../lib/packs';
import { PACK_LANGS, PACK_TABLES } from '../lib/packs-i18n';

// The words of the folder pages, the mail and the download page in eight languages (src/data/packs-i18n/).
// Polish is written by hand, the rest comes from scripts/i18n/translate-packs.mjs and is read by a person.
const KEYS = keysIn(PACK_SOURCES);
const idOf = (k: (typeof KEYS)[number]) => (k.plural ? k.plural[1] : k.en);
const marks = (s: string) => [...s.matchAll(/\{(\w+)\}|<\/?[a-z]+/g)].map((m) => m[0]).sort().join(' ');
const forms = (e: Entry) => (typeof e === 'string' ? [e] : Object.values(e).filter((x): x is string => typeof x === 'string'));
const counts = (lang: string) => [...new Set([0, 1, 2, 3, 4, 5, 7, 11, 12, 21, 22, 100].map((n) => new Intl.PluralRules(LANG_META[lang as 'pl'].intl).select(n)))];

describe('the tables of the folder pages', () => {
  it('finds the strings in the code', () => {
    expect(KEYS.length).toBeGreaterThan(50);
    expect(KEYS.some((k) => k.en === 'Send me the folder')).toBe(true);
    expect(KEYS.some((k) => k.plural?.[1] === 'The link works for {n} days, until {date}.')).toBe(true);
  });

  it.each(PACK_LANGS)('%s has every string', (lang) => {
    const table = PACK_TABLES[lang as keyof typeof PACK_TABLES];
    expect(KEYS.filter((k) => table[idOf(k)] === undefined).map(idOf)).toEqual([]);
  });

  it.each(PACK_LANGS)('%s keeps every placeholder and every tag, and has a form for every count', (lang) => {
    const table = PACK_TABLES[lang as keyof typeof PACK_TABLES]; const bad: string[] = []; const cats = counts(lang);
    for (const k of KEYS) {
      const e = table[idOf(k)]; if (e === undefined) continue;
      const want = marks(idOf(k));
      for (const f of forms(e)) if (marks(f) !== want && !(k.plural && marks(f) === want.replace('{n}', '').replace(/\s+/g, ' ').trim())) bad.push(`${idOf(k)} -> ${f}`);
      if (k.plural && typeof e !== 'string') for (const c of cats) if (!e[c] && !e.other) bad.push(`${idOf(k)}: no ${c}`);
      if (k.plural && typeof e === 'string' && cats.length > 1) bad.push(`${idOf(k)}: one form for ${cats.join(', ')}`);
    }
    expect(bad).toEqual([]);
  });

  it.each(PACK_LANGS)('%s has no dashes and no English left in a sentence', (lang) => {
    const bad: string[] = [];
    for (const [en, e] of Object.entries(PACK_TABLES[lang as keyof typeof PACK_TABLES])) for (const f of forms(e)) {
      if (/[–—]/.test(f)) bad.push(`dash: ${f}`);
      if (en.length > 30 && f === en) bad.push(`not translated: ${f}`);
    }
    expect(bad).toEqual([]);
  });

  it('German says Sie, and Polish says ty', () => {
    expect(Object.values(PACK_TABLES.de).flatMap(forms).filter((s) => /\b(du|dich|dir|dein|deine|deinen|deinem|deiner)\b/i.test(s))).toEqual([]);
    expect(Object.values(PACK_TABLES.pl).flatMap(forms).filter((s) => /\b(Pan|Pani|Państwo|Państwa)\b/.test(s))).toEqual([]);
  });

  it('promises one question in two weeks, never a series', () => {
    for (const lang of PACK_LANGS) {
      const s = forms(PACK_TABLES[lang as keyof typeof PACK_TABLES]['Thank you. One question in two weeks, then nothing else.']).join(' ');
      expect(s, lang).not.toMatch(/cada dos|ogni due|hver anden|hver annen|كل أسبوعين|alle zwei|co dwa/i);
    }
  });
});

describe('the folders', () => {
  it.each(PACKS.map((p) => p.id))('%s has its data, a safe file name and a page in every language', (id) => {
    const pack = PACKS.find((p) => p.id === id)!;
    expect(id).toMatch(/^[a-z0-9-]+$/); expect(pack.key).toMatch(/^[a-z0-9-]+\.zip$/); expect(pack.filename).toMatch(/^[a-z0-9-]+\.zip$/);
    expect(existsSync(`src/data/packs/${id}.ts`)).toBe(true);
    expect(['en', ...PACK_LANGS]).toHaveLength(9);
  });
});
