import { describe, expect, it } from 'vitest';
import { keysIn } from '../lib/models-i18n-keys';
import { LANG_META, type Entry } from '../lib/models-i18n';
import { WRAPPED_LANGS, WRAPPED_SOURCES, WRAPPED_TABLES, wrappedAlternates, wrappedT } from '../lib/wrapped/i18n';
import { promptFor, templateValues } from '../lib/wrapped/prompt';
import { pictureWords, daysIn } from '../lib/wrapped/words';
import { understand } from '../lib/wrapped/answer';

// The words of the AI Wrapped page, its prompt and its picture in eight languages (src/data/wrapped-i18n/).
const KEYS = keysIn(WRAPPED_SOURCES);
const idOf = (k: (typeof KEYS)[number]) => (k.plural ? k.plural[1] : k.en);
const marks = (s: string) => [...s.matchAll(/\{(\w+)\}|<\/?[a-z]+/g)].map((m) => m[0]).sort().join(' ');
const forms = (e: Entry) => (typeof e === 'string' ? [e] : Object.values(e).filter((x): x is string => typeof x === 'string'));
const counts = (lang: string) => [...new Set([0, 1, 2, 3, 4, 5, 7, 11, 12, 21, 22, 100].map((n) => new Intl.PluralRules(LANG_META[lang as 'pl'].intl).select(n)))];
const table = (lang: string) => WRAPPED_TABLES[lang as keyof typeof WRAPPED_TABLES];

describe('the tables of the AI Wrapped page', () => {
  it('finds the strings in the code', () => {
    expect(KEYS.length).toBeGreaterThan(90);
    expect(KEYS.some((k) => k.en === 'Bring back the answer')).toBe(true);
    expect(KEYS.some((k) => k.plural?.[1] === '{n} days')).toBe(true);
  });

  it.each(WRAPPED_LANGS)('%s has every string, and no string the page does not use', (lang) => {
    const ids = new Set(KEYS.map(idOf));
    expect(KEYS.filter((k) => table(lang)[idOf(k)] === undefined).map(idOf)).toEqual([]);
    expect(Object.keys(table(lang)).filter((k) => !ids.has(k))).toEqual([]);
  });

  it.each(WRAPPED_LANGS)('%s keeps every placeholder and every tag, and has a form for every count', (lang) => {
    const bad: string[] = []; const cats = counts(lang);
    for (const k of KEYS) {
      const e = table(lang)[idOf(k)]; if (e === undefined) continue;
      const want = marks(idOf(k));
      for (const f of forms(e)) if (marks(f) !== want && !(k.plural && marks(f) === want.replace('{n}', '').replace(/\s+/g, ' ').trim())) bad.push(`${idOf(k)} -> ${f}`);
      if (k.plural && typeof e !== 'string') for (const c of cats) if (!e[c] && !e.other) bad.push(`${idOf(k)}: no ${c}`);
      if (k.plural && typeof e === 'string' && cats.length > 1) bad.push(`${idOf(k)}: one form for ${cats.join(', ')}`);
    }
    expect(bad).toEqual([]);
  });

  it.each(WRAPPED_LANGS)('%s has no dashes and no English left in a sentence', (lang) => {
    const bad: string[] = [];
    for (const [en, e] of Object.entries(table(lang))) for (const f of forms(e)) {
      if (/[–—]/.test(f)) bad.push(`dash: ${f}`);
      if (en.length > 30 && f === en) bad.push(`not translated: ${f}`);
    }
    expect(bad).toEqual([]);
  });

  it('German says Sie, and Polish says ty', () => {
    expect(Object.values(WRAPPED_TABLES.de).flatMap(forms).filter((s) => /\b(du|dich|dir|dein|deine|deinen|deinem|deiner)\b/i.test(s))).toEqual([]);
    expect(Object.values(WRAPPED_TABLES.pl).flatMap(forms).filter((s) => /\b(Pan|Pani|Państwo|Państwa)\b/.test(s))).toEqual([]);
  });

  it('never promises that the answer is kept, sent or shown to anyone', () => {
    for (const lang of WRAPPED_LANGS) {
      const t = wrappedT(lang);
      expect(t('Is my answer sent anywhere?'), lang).not.toBe('Is my answer sent anywhere?');
      expect(t('Free. It runs in your browser, and your answer stays there.'), lang).not.toMatch(/\d+ ?(€|\$|zł|kr)/);
    }
  });
});

describe('the prompt in every language', () => {
  it.each(['en', ...WRAPPED_LANGS] as const)('%s keeps the JSON keys in English and asks for the language of the page', (lang) => {
    const p = promptFor(wrappedT(lang));
    for (const key of ['"tool"', '"model"', '"themes"', '"name"', '"share"', '"level"', '"question"', '"request"', '"threadDays"', '"learned"']) expect(p, key).toContain(key);
    expect(p).not.toMatch(/[–—]/);
    if (lang !== 'en') expect(p).not.toContain('Write in English');
  });

  it.each(['en', ...WRAPPED_LANGS] as const)('%s: the prompt pasted back is recognised as the prompt', (lang) => {
    const t = wrappedT(lang);
    expect(understand(promptFor(t), Object.values(templateValues(t))).problem).toBe('prompt');
  });
});

describe('the words of the picture', () => {
  it.each(['en', ...WRAPPED_LANGS] as const)('%s fills every word and says the days in the right form', (lang) => {
    const w = pictureWords(wrappedT(lang));
    for (const v of [w.mine, w.withAi, w.myYear, w.myYearWithAi, w.best, w.typed, w.longest, w.skill, w.quote, w.sign]) expect(v.length).toBeGreaterThan(0);
    expect(w.quote).toContain('{text}');
    expect(w.sign).toBe(lang === 'en' ? 'wojciech.io/wrapped' : `wojciech.io/${lang}/wrapped`);
    for (const n of [1, 2, 3, 5, 11, 14, 21, 100]) expect(daysIn(w, n)).toMatch(n === 1 || n === 2 ? /\S/ : new RegExp(String(n)));
    expect(w.rtl).toBe(lang === 'ar');
  });

  it('Polish counts days the Polish way', () => {
    const w = pictureWords(wrappedT('pl'));
    expect([1, 2, 5, 22].map((n) => daysIn(w, n))).toEqual(['1 dzień', '2 dni', '5 dni', '22 dni']);
  });
});

describe('the page addresses', () => {
  it('lists every language once, English as the default', () => {
    const alt = wrappedAlternates();
    expect(alt[0]).toEqual({ lang: 'x-default', href: 'https://wojciech.io/wrapped/' });
    expect(alt.map((a) => a.lang)).toEqual(['x-default', 'en', 'de-DE', 'da-DK', 'nb-NO', 'ja-JP', 'it-IT', 'es-ES', 'pl', 'ar']);
    expect(new Set(alt.map((a) => a.href)).size).toBe(9);
  });
});
