import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { coverFile } from '../../apps/revolution-home/src/data/cover-file';
import { NEXT_COVERS, PAGE_COVERS, RESOURCE_COVERS } from '../lib/coverFiles';
import { SOLUTIONS } from '../../apps/revolution-home/src/data/solutions';
import { agents, featured, latest, pairs, playbooks } from '../../apps/revolution-home/src/data/insights';

/** An article without a picture would show an empty frame, so a new article has to bring one. */
describe('revolution article covers', () => {
  const dir = join(process.cwd(), 'public/revolution/h/covers');
  const articles = readdirSync(join(process.cwd(), 'src/content/insights')).filter((f) => /^[^.]+\.mdx?$/.test(f)).map((f) => f.replace(/\.mdx?$/, ''));
  const listed = [featured, ...latest, ...agents, ...playbooks].map((p) => p.slug).concat(pairs.map((p) => `${p.a}|${p.b}`)).map(coverFile);
  const files = [...articles, ...RESOURCE_COVERS, ...PAGE_COVERS, ...NEXT_COVERS];
  it('has a light and a dark picture in both sizes for every article', () => {
    const missing = files.flatMap((f) => ['', '-s', '-d', '-d-s'].map((x) => `${f}${x}.webp`)).filter((f) => !existsSync(join(dir, f)));
    expect(missing).toEqual([]);
  });
  it('finds the picture of every card and comparison the pages list', () => {
    expect(listed.filter((f) => !files.includes(f))).toEqual([]);
  });
  it('has a picture for every problem on the Solutions page', () => {
    expect(SOLUTIONS.map((s) => `page-${s.slug}`).filter((f) => !PAGE_COVERS.includes(f))).toEqual([]);
  });
  it('keeps no picture without an article', () => {
    expect(readdirSync(dir).filter((f) => !files.includes(f.replace(/(-d)?(-s)?\.webp$/, '')))).toEqual([]);
  });
});
