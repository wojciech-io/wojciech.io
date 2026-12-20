import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOARDS, JOBS, MODELS, ROWS } from '../data/models';
import { entries, onList, picks, pts, sourcesOf } from '../lib/models';

const DIR = 'src/data/model-lists';
const extra = readdirSync(DIR)
  .filter((f) => f.endsWith('.txt') && !f.startsWith('_'))
  .map((f) => ({ f, text: readFileSync(`${DIR}/${f}`, 'utf8') }))
  .filter((x) => !/^# main: yes$/m.test(x.text));

describe('the list files', () => {
  it('give exactly what is in the JSON', () => {
    expect(execFileSync('node', ['scripts/models-build.mjs', '--check'], { encoding: 'utf8' })).toContain('in step');
  });

  it('say for every extra list where it was read and on what terms', () => {
    expect(extra.length).toBe(BOARDS.length);
    for (const { f, text } of extra) {
      expect(text, f).toMatch(/^# url: https:\/\/\S+$/m);
      expect(text, f).toMatch(/^# terms: \S.{20,}$/m);
    }
  });
});

describe('the weights', () => {
  it('add up to the whole for every job', () => {
    for (const job of JOBS.filter((j) => ROWS[j.id])) {
      const lists = sourcesOf(job);
      expect(lists.reduce((n, s) => n + s.share, 0), job.id).toBeCloseTo(1, 10);
      expect(lists.filter((s) => s.main).length, job.id).toBe(1);
    }
  });
});

describe('a job with one list', () => {
  afterEach(() => { vi.doUnmock('../data/models'); vi.resetModules(); });

  it('keeps the points and the order of that list alone', async () => {
    vi.resetModules();
    vi.doMock('../data/models', async (original) => ({ ...(await original<typeof import('../data/models')>()), BOARDS: [] }));
    const alone = await import('../lib/models');
    for (const job of JOBS.filter((j) => ROWS[j.id])) {
      const top = Math.max(...ROWS[job.id].map((r) => r[1]));
      const listed = alone.entries(job.id);
      expect(listed.map((e) => e.score), job.id).toEqual([...ROWS[job.id].map((r) => r[1])].sort((a, b) => b - a));
      for (const e of listed) expect(alone.pts(job, e), `${job.id} ${e.name}`).toBe(Math.round(onList(job.kind, e.score, top)));
    }
  });
});

describe('a retired model', () => {
  const retired = MODELS.filter((m) => m.retired).map((m) => m.name);

  it('stays on the lists and is never a pick', () => {
    expect(retired.length).toBeGreaterThan(0);
    expect(JOBS.some((j) => entries(j.id).some((e) => retired.includes(e.name)))).toBe(true);
    for (const job of JOBS) {
      for (const p of picks(job)) expect(retired, `${job.id} ${p.role}`).not.toContain(p.name);
      for (const p of picks(job, ['google'])) expect(retired, `${job.id} google ${p.role}`).not.toContain(p.name);
    }
  });
});

describe('a row read from a page', () => {
  it('goes into a list file only as one line of a name and numbers', async () => {
    const { isRow, check } = await import('../../scripts/models-list-file.mjs');
    for (const f of readdirSync(DIR).filter((x) => x.endsWith('.txt') && x !== '_models.txt')) {
      for (const l of readFileSync(`${DIR}/${f}`, 'utf8').split('\n').filter((x) => x.trim() && !x.startsWith('#'))) expect(isRow(l), `${f}: ${l}`).toBe(true);
    }
    for (const bad of ['# weight: 5|1', 'Model|1\n# terms: none', 'Model|1\rX|2', ' Model|1', 'Model', 'Model|12abc', 'Mo|del|1|<b>', 'Model\u0000|1']) expect(isRow(bad), JSON.stringify(bad)).toBe(false);
    expect(() => check(['GPT-6.3 Astra (max)|1942|9.43'], '2026-12-18')).not.toThrow();
    expect(() => check(['GPT-6.3 Astra|1942\n# low: yes'])).toThrow();
    expect(() => check(['GPT-6.3 Astra|1942'], '2026-12-18\n# weight: 5')).toThrow();
  });
});

describe('a model with no points on the main list', () => {
  it('still gets the weighted mean of the other lists that have it', () => {
    let seen = 0;
    for (const job of JOBS.filter((j) => ROWS[j.id])) {
      const top = Math.max(...ROWS[job.id].map((r) => r[1]));
      for (const e of entries(job.id)) {
        if (onList(job.kind, e.score, top) > 0) continue; seen++;
        /* its points on each other list, by that list's own rule */
        const there = BOARDS.filter((b) => b.job === job.id).map((b) => { const mine = b.rows.filter((r) => r[0] === e.name).map((r) => r[1]); const best = (b.low ? Math.min : Math.max)(...b.rows.map((r) => r[1])); return mine.length ? onList(b.kind, (b.low ? Math.min : Math.max)(...mine), best, b.low) : 0; });
        expect(pts(job, e) > 0, `${job.id} ${e.name}`).toBe(there.some((p) => Math.round(p) > 0));
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
