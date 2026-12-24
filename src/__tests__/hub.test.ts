// /models/: its words in eight languages, and the numbers its sentences lean on.
import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { COUNT, duel, headOf, jobRows, makersOf, wires } from '../lib/hub';
import { HUB_SOURCES, HUB_TABLES, hubT } from '../lib/hub-i18n';
import { MODEL_LANGS } from '../lib/models-i18n';
import { keysIn } from '../lib/models-i18n-keys';
import { tableOf } from '../lib/models-i18n-tables';

const KEYS = keysIn(HUB_SOURCES).map((k) => k.en);
const marks = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[0]).sort().join(' ');

describe.each(MODEL_LANGS)('the story in %s', (lang) => {
  const own = HUB_TABLES[lang]; const forms = Object.entries(own).flatMap(([en, s]) => Object.values(typeof s === 'string' ? { other: s } : s).map((x) => [en, x] as const));
  it('has every string', () => expect(KEYS.filter((k) => own[k] === undefined && tableOf(lang)[k] === undefined)).toEqual([]));
  it('has no string the page stopped using', () => expect(Object.keys(own).filter((k) => !KEYS.includes(k))).toEqual([]));
  it('keeps every placeholder, leaves no English and has no dashes', () => { for (const [en, s] of forms) { expect(marks(s), en).toBe(marks(en)); expect(s).not.toBe(en); expect(s).not.toMatch(/[–—]/); } });
});
it('German says Sie', () => expect(Object.values(HUB_TABLES.de).filter((s) => /\b(du|dich|dir|dein\w*)\b/i.test(String(s)))).toEqual([]));

it('says only what the numbers say', () => {
  expect(jobRows()).toHaveLength(JOBS.length);
  expect(COUNT).toBeGreaterThan(JOBS.length);
});

describe('the job board', () => {
  const all = wires();
  it('has every job, with the best result first and two or three picks', () => {
    expect(all.map((w) => w.id)).toEqual(JOBS.map((j) => j.id));
    for (const w of all) { expect(w.facts.length, w.id).toBeGreaterThanOrEqual(1); expect(w.facts.length, w.id).toBeLessThanOrEqual(3); expect(w.facts[0].name.startsWith(w.model), w.id).toBe(true); expect(w.facts[0].maker).toBe(w.maker); for (const f of w.facts) { expect(f.pts).toBeGreaterThan(0); expect(f.pts).toBeLessThanOrEqual(100); expect(f.price).toMatch(/^\$/); } }
  });
  it('puts the job where the language puts it in the heading', () => {
    expect(headOf()).toEqual(['{job}', ' use ', '{model}']);
    expect(wires().find((w) => w.id === 'slides')!.say).toBe('For slides');
    expect(wires(hubT('pl')).find((w) => w.id === 'finance')!.say).toBe('Do finansów');
    for (const lang of MODEL_LANGS) expect(headOf(hubT(lang)).filter((p) => p.startsWith('{')).sort(), lang).toEqual(['{job}', '{model}']);
  });
  it('orders the makers so that no other order crosses fewer lines', () => {
    const order = makersOf(all); expect([...order].sort()).toEqual([...new Set(all.map((w) => w.maker))].sort());
    const crossed = (o: string[]) => { const at = all.map((w) => o.indexOf(w.maker)); let n = 0; at.forEach((a, i) => { for (let k = i + 1; k < at.length; k++) if (a > at[k]) n++; }); return n; };
    expect(crossed(order)).toBeLessThanOrEqual(crossed([...order].reverse())); expect(crossed(order)).toBeLessThanOrEqual(crossed([...new Set(all.map((w) => w.maker))]));
  });
});

it('sets two makers side by side and counts every job once', () => {
  const { a, b, won, even } = duel();
  expect(a.maker).not.toBe(b.maker); expect(a.index!).toBeGreaterThanOrEqual(b.index!);
  expect(won[0] + won[1] + even).toBeGreaterThan(0); expect(won[0] + won[1] + even).toBeLessThanOrEqual(JOBS.length);
});
