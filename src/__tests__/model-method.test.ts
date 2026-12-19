import { describe, expect, it } from 'vitest';
import { JOBS } from '../data/models';
import { HALF, allLists, floorOf, followed, listsOf, mapOf, publishers, readings, ruleOf, shownJob, sourceUrls, sumOf } from '../lib/method';
import { entries, onList, partsOf, picks, pts, ranking, sourcesOf, winsOf100 } from '../lib/models';

// /models/method/ explains the rule on real numbers. These hold the page to the rule: what it shows is what the rule counts.
describe('the lists behind a job', () => {
  it('are the ones the rule counts, in the same order, with the same points', () => {
    for (const job of JOBS) {
      const lists = listsOf(job); expect(lists.map((l) => l.source.url)).toEqual(sourcesOf(job).map((s) => s.url)); expect(lists[0].source.main).toBe(true);
      for (const e of ranking(job.id)) partsOf(job, e.name).forEach((part, i) => {
        const score = lists[i].score.get(e.name);
        expect(score === undefined ? undefined : Math.round(onList(lists[i].source.kind, score, lists[i].top, lists[i].low)), `${job.id}, ${e.name}, ${part.source.by}`).toBe(part.pts);
      });
    }
  });
  it('credit the data a list is read from, next to its publisher and in the citations', () => {
    const urls = sourceUrls(); const pubs = publishers();
    for (const l of allLists().filter((x) => x.via)) { expect(urls).toContain(l.via!.url); expect(pubs.find((p) => p.by === l.source.by)!.via.map((v) => v.url)).toContain(l.via!.url); }
  });
  it('tell two lists of one publisher on a job apart', () => {
    for (const job of JOBS) { const names = listsOf(job).map((l) => l.label); expect(new Set(names).size, job.id).toBe(names.length); }
  });
  it('are all credited: every address once, every list under its publisher', () => {
    const all = allLists(); expect(all.length).toBeGreaterThanOrEqual(JOBS.length);
    expect(new Set(sourceUrls())).toEqual(new Set(all.flatMap((l) => [l.source.url, ...(l.via ? [l.via.url] : [])])));
    expect(publishers().reduce((n, p) => n + p.lists.length, 0)).toBe(all.length);
    for (const p of publishers()) { expect(p.href).toMatch(/^https:\/\/[^/]+\/$/); expect(p.lists.every((l) => l.source.url.startsWith(p.href))).toBe(true); }
  });
});

describe('one scale', () => {
  const shown = shownJob(); const lines = readings(shown, followed(shown)?.name);
  it('shows a real line for every rule in use', () => {
    expect(new Set(lines.map((r) => r.rule))).toEqual(new Set(allLists().map(ruleOf)));
    for (const r of lines) { expect(r.points).toBeGreaterThanOrEqual(30); expect(r.points).toBeLessThanOrEqual(85); expect(r.name).not.toBe(r.best); }
  });
  it('reads a vote as wins of 100, where an even match is 100 points', () => {
    const vote = lines.find((r) => r.rule === 'vote'); if (!vote) return;
    expect(vote.ticks.map((t) => t.label)).toEqual(['0', '25', '50']); expect(vote.points).toBe(vote.wins! * 2);
    expect(Math.round(onList('vote', 1400, 1400))).toBe(100); expect(winsOf100(1400, 1400)).toBe(50);
  });
  it('finds the base of an index from the rule', () => {
    const index = lines.find((r) => r.rule === 'index'); if (!index) return;
    const base = Number(index.base!.replace(/,/g, '')); expect(Math.round(onList('index', base, index.list.top))).toBe(0);
  });
});

describe('the sum of one model', () => {
  it('gives the points of the rule for nearly every model, and exactly for the one the page follows', () => {
    let off = 0; let all = 0;
    for (const job of JOBS) for (const e of ranking(job.id)) {
      const s = sumOf(job, e.name)!; expect(s.final).toBe(pts(job, e));
      /* the rule does not lift a model with nothing on the main list, so the page never shows such a sum */
      if (s.parts[0].pts === 0) continue; all++;
      const again = Math.round((100 * s.mean) / s.best.mean); expect(Math.abs(again - s.final), `${job.id}, ${e.name}`).toBeLessThanOrEqual(1); if (again !== s.final) off++; else expect(s.exact).toBe(true);
    }
    expect(off / all).toBeLessThan(0.2);
  });
  it('follows a model that is not the best one and whose sum counts exactly', () => {
    for (const job of JOBS) { const s = followed(job); if (!s || ranking(job.id).length < 2) continue; expect(s.name).not.toBe(ranking(job.id)[0].name); expect(s.exact, job.id).toBe(true); expect(s.weight).toBeGreaterThan(0); }
  });
  it('shows the job with the most lists', () => {
    const most = Math.max(...JOBS.map((j) => sourcesOf(j).length)); expect(sourcesOf(shownJob())).toHaveLength(most);
  });
});

describe('the map of the picks', () => {
  it('keeps every model inside the frame and the three picks over the floor', () => {
    for (const job of JOBS) {
      const m = mapOf(job); for (const s of m.spots) { expect(s.x).toBeGreaterThanOrEqual(0); expect(s.x).toBeLessThanOrEqual(1); expect(s.y).toBeGreaterThanOrEqual(0); expect(s.y).toBeLessThanOrEqual(1); }
      expect(m.spots.filter((s) => s.role).every((s) => s.holds)).toBe(true); expect(m.spots.filter((s) => s.role)).toHaveLength(picks(job).length);
    }
  });
  it('draws half the price where the rule cuts it', () => {
    for (const job of JOBS) {
      const [best, value] = picks(job); const floor = floorOf(job); if (!value || value.role !== 'value') continue;
      const cheapEnough = entries(job.id).some((e) => pts(job, e) >= floor && e.cost <= best.cost / HALF);
      if (cheapEnough) expect(value.cost, job.id).toBeLessThanOrEqual(best.cost / HALF); else expect(value.cost).toBeLessThan(best.cost);
    }
  });
});
