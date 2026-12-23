// The story on /models/: its words in eight languages, and the numbers its sentences lean on.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { COUNT, WINNERS, bill, jobRows } from '../lib/hub';
import { HUB_SOURCES, HUB_TABLES } from '../lib/hub-i18n';
import { unpack } from '../lib/frames';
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
  /* "No model wins everything", and there are many more models than winners */
  expect(WINNERS).toBeGreaterThan(1); expect(COUNT).toBeGreaterThan(WINNERS);
  /* "not always the one to pay for": the cheaper report is close in points, and the money buys at least two */
  const { best, value, many } = bill();
  expect(best.pts).toBe(100); expect(value.pts).toBeGreaterThanOrEqual(80); expect(many).toBeGreaterThanOrEqual(2); expect(many).toBeLessThanOrEqual(6); expect(many * value.cost).toBeLessThanOrEqual(best.cost);
});

it.each(['travel', 'keys', 'keys-phone', 'columns', 'makers'])('the film %s is a row of WebP pictures', async (name) => {
  const file = readFileSync(`public/models/film/${name}.bin`); const parts = unpack(new Uint8Array(file).buffer);
  expect(parts.length).toBeGreaterThan(40); expect(parts.length * 4 + 4 + parts.reduce((n, p) => n + p.size, 0)).toBe(file.length);
  for (const p of [parts[0], parts.at(-1)!]) expect(new TextDecoder().decode((await p.arrayBuffer()).slice(8, 12))).toBe('WEBP');
});
