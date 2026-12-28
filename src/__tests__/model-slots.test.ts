import { describe, expect, it } from 'vitest';
import { JOBS, MODELS } from '../data/models';
import { claimHolds, claimsOf, fill, readable, shownOf, typed } from '../lib/model-slots';
import { jobsOf, money, tokens } from '../lib/models';

const full = MODELS.find((m) => !m.retired && m.task && m.minutes && m.speed && m.index && m.priceIn !== undefined && m.priceOut !== undefined && m.context && jobsOf(m.name).length > 1)!;
const other = MODELS.find((m) => m !== full && !m.retired && m.task && jobsOf(m.name).length)!;
const [first, second] = jobsOf(full.name);

describe('prices in the language of the page', () => {
  it('writes the number of a price the way the language does and keeps the dollar sign', () => {
    expect([11.54, 0.004, 3, 12400].map((n) => money(n))).toEqual(['$11.54', '$0.004', '$3', '$12,400']);
    expect([11.54, 0.004, 3, 12400].map((n) => money(n, 'pl'))).toEqual(['$11,54', '$0,004', '$3', '$12\u00a0400']);
    expect([11.54, 12400].map((n) => money(n, 'de'))).toEqual(['$11,54', '$12.400']);
    expect([11.54, 12400].map((n) => money(n, 'jp'))).toEqual(['$11.54', '$12,400']);
  });

  it('fills a slot of a translated text the same way', () => {
    const m = MODELS.find((x) => x.task !== undefined && !Number.isInteger(x.task))!;
    expect(fill('{task}', m, 'pl').text).toBe(money(m.task!, 'pl'));
    expect(fill('{task}', m, 'pl').text).not.toBe(money(m.task!));
  });
});

describe('the values a text takes from the data', () => {
  it('are the ones the pages show', () => {
    const r = fill('{task}|{minutes}|{speed}|{priceIn}|{priceOut}|{context}|{index}', full);
    expect(r.text).toBe([money(full.task!), Math.round(full.minutes!), full.speed, money(full.priceIn!), money(full.priceOut!), tokens(full.context!), full.index].join('|'));
  });

  it('give a place and the size of its list', () => {
    expect(fill(`number {rank:${first.job.id}} of {of:${first.job.id}}`, full).text).toBe(`number ${first.rank} of ${first.of}`);
  });

  it('can be those of another model, by its slug', () => {
    expect(fill(`{${other.slug}.task} instead of {task}`, full).text).toBe(`${money(other.task!)} instead of ${money(full.task!)}`);
    expect(shownOf('rank', other, jobsOf(other.name)[0].job.id)).toBe(String(jobsOf(other.name)[0].rank));
  });

  it('leave the text out when the data has no such value', () => {
    expect(fill('{no-such-model.task}', full).why).toMatch(/no value/);
    expect(fill('{rank:nojob}', full).text).toBeUndefined();
    expect(fill('{task}', { ...full, task: undefined }).text).toBeUndefined();
  });

  it('are the only thing a text has to type when nothing else is hand-written', () => {
    expect(typed('Number {rank:copy} of {of:copy} costs {task}.{?rank:copy=1}')).toBe('Number  of  costs .');
    expect(claimsOf('a{?rank:copy=1}b{?task<10}')).toEqual(['rank:copy=1', 'task<10']);
  });
});

describe('the markers that prove a claim', () => {
  const j = first.job.id;
  it('hold when the data says so', () => {
    expect(claimHolds(`rank:${j}=${first.rank}`, full)).toBe(true);
    expect(claimHolds(`rank:${j}<=of:${j}`, full)).toBe(true);
    expect(claimHolds(`rank:${j}+1>rank:${j}`, full)).toBe(true);
    expect(claimHolds(`rank:${j}*2>=of:${j}`, full)).toBe(first.rank * 2 >= first.of);
    expect(claimHolds(`${other.slug}.task${other.task! < full.task! ? '<' : '>='}task`, full)).toBe(true);
    expect(claimHolds(`open=${full.open ? 1 : 0}`, full)).toBe(true);
    expect(claimHolds(`jobs=${jobsOf(full.name).length}`, full)).toBe(true);
  });

  it('do not hold when it no longer does, or when they cannot be read', () => {
    expect(claimHolds(`rank:${j}=${first.rank + 1}`, full)).toBe(false);
    expect(claimHolds(`rank:${j}=of:${j}+1`, full)).toBe(false);
    expect(claimHolds('rank:nojob=1', full)).toBe(false);
    expect(claimHolds('no-such-model.task<task', full)).toBe(false);
    expect(claimHolds('gibberish', full)).toBe(false);
    expect(claimHolds('rank=1', full)).toBe(false);
  });

  it('name the job where a model stands highest and lowest', () => {
    const jobs = jobsOf(full.name); const best = [...jobs].sort((a, b) => a.rank - b.rank); const worst = [...jobs].sort((a, b) => b.rank - a.rank);
    expect(claimHolds(`best=${best[0].job.id}`, full)).toBe(best[0].rank !== best[1].rank);
    expect(claimHolds(`worst=${worst[0].job.id}`, full)).toBe(worst[0].rank !== worst[1].rank);
    expect(second).toBeDefined();
  });

  it('hide the text they are in when one is false', () => {
    expect(fill(`It leads.{?rank:${j}=${first.rank}}`, full).text).toBe('It leads.');
    expect(fill(`It leads.{?rank:${j}=${first.rank + 1}}`, full).why).toBe(`claim: rank:${j}=${first.rank + 1}`);
  });

  it('are checked for spelling by readable()', () => {
    expect(readable(`rank:${j}*3>of:${j}*2`)).toBe(true);
    expect(readable(`${other.slug}.rank:${j}<rank:${j}`)).toBe(true);
    expect(readable(`best=${j}`)).toBe(true);
    expect(readable('rank:nojob=1')).toBe(false);
    expect(readable('rank=1')).toBe(false);
    expect(readable('nobody.task<task')).toBe(false);
    expect(JOBS.length).toBeGreaterThan(0);
  });
});
