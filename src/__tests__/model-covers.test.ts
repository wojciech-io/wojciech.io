import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MODELS } from '../data/models';
import scenes from '../data/model-covers.json';
import { MEDIA } from '../lib/media';
import { coverOf } from '../lib/model-cover';

const all = [...MODELS, ...MEDIA];
describe('the cover of a model page', () => {
  it('has a light and a dark picture for every model', () => {
    for (const m of all) for (const theme of ['light', 'dark']) { const src = coverOf(m); expect(src, m.slug).toBeTruthy(); expect(existsSync(`public${src}-${theme}.webp`), `${m.slug} ${theme}`).toBe(true); }
  });
  it('does not give one picture to two models of a maker that stand next to each other', () => {
    for (const [maker, own] of Object.entries(scenes)) if (own.length > 1) { const seen = all.filter((m) => m.maker === maker).map(coverOf); seen.slice(1).forEach((s, i) => expect(s, maker).not.toBe(seen[i])); }
  });
  it('keeps no picture that no scene asks for', () => {
    const asked = Object.entries(scenes).flatMap(([m, own]) => own.flatMap((s) => [`${m}-${s}-dark.webp`, `${m}-${s}-light.webp`]));
    expect(readdirSync('public/models/covers').sort()).toEqual(asked.sort());
  });
});
