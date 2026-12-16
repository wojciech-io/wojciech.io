import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { coverFile } from '../../apps/revolution-home/src/data/cover-file';
import { STUDIO_COVERS } from '../lib/coverFiles';
import { agents, featured, latest, pairs, playbooks } from '../../apps/revolution-home/src/data/insights';

/** An article without a picture would show an empty frame, so a new article has to bring one. */
describe('revolution article covers', () => {
  const dir = join(process.cwd(), 'public/revolution/h/covers');
  const files = [featured, ...latest, ...agents, ...playbooks].map((p) => p.slug).concat(pairs.map((p) => `${p.a}|${p.b}`)).map(coverFile).concat([...new Set(Object.values(STUDIO_COVERS))].map((s) => `studio-${s}`));
  it('has a light and a dark picture in both sizes for every article and comparison', () => {
    const missing = files.flatMap((f) => ['', '-s', '-d', '-d-s'].map((x) => `${f}${x}.webp`)).filter((f) => !existsSync(join(dir, f)));
    expect(missing).toEqual([]);
  });
  it('keeps no picture without an article', () => {
    expect(readdirSync(dir).filter((f) => !files.includes(f.replace(/(-d)?(-s)?\.webp$/, '')))).toEqual([]);
  });
});
