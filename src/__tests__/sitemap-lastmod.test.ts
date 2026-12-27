import { describe, it, expect } from 'vitest';
import { articleChangedOn, sitemapLastmod, type LastmodSources } from '../lib/sitemapLastmod';

const src: LastmodSources = {
  articles: new Map([
    ['en:old-post', '2026-09-16'],
    ['en:rewritten-post', '2026-12-05'],
    ['pl:rewritten-post', '2026-12-06'],
    ['de:old-post', '2026-10-01'],
  ]),
  notes: { 'insights/a-short-note.html': '2026-11-20' },
  resources: { 'a-checklist': '2026-12-20', 'a-sheet': '2026-12-22', 'pl:a-checklist': '2026-12-27' },
  solutionsChanged: '2026-12-21',
  modelsChecked: '2026-12-19',
};

describe('articleChangedOn', () => {
  it('takes updatedAt when it is later than publishedAt', () => {
    const file = '---\ntitle: "x"\npublishedAt: "2026-09-16"\nupdatedAt: "2026-09-23"\n---\nBody';
    expect(articleChangedOn(file)).toBe('2026-09-23');
  });

  it('falls back to publishedAt', () => {
    expect(articleChangedOn('---\npublishedAt: 2026-11-01\n---\nBody')).toBe('2026-11-01');
  });

  it('never goes back before the publish day', () => {
    expect(articleChangedOn('---\npublishedAt: "2026-11-10"\nupdatedAt: "2026-11-01"\n---\n')).toBe('2026-11-10');
  });

  it('reads the frontmatter only, not a date in the body', () => {
    expect(articleChangedOn('---\npublishedAt: "2026-09-16"\n---\nupdatedAt: "2030-01-01"\n')).toBe('2026-09-16');
  });

  it('returns undefined for a file with no dates', () => {
    expect(articleChangedOn('---\ntitle: "x"\n---\n')).toBeUndefined();
    expect(articleChangedOn('no frontmatter')).toBeUndefined();
  });
});

describe('sitemapLastmod', () => {
  it('gives the Solutions pages their own day in every language', () => {
    for (const path of ['/solutions/', '/solutions/crm-is-a-mess/', '/pl/solutions/', '/jp/solutions/internal-tool/']) expect(sitemapLastmod(path, src), path).toBe('2026-12-21');
  });

  it('gives an article the day it last changed, per language', () => {
    expect(sitemapLastmod('/insights/old-post/', src)).toBe('2026-09-16');
    expect(sitemapLastmod('/insights/rewritten-post/', src)).toBe('2026-12-05');
    expect(sitemapLastmod('/pl/insights/rewritten-post/', src)).toBe('2026-12-06');
    expect(sitemapLastmod('/de/insights/old-post/', src)).toBe('2026-10-01');
  });

  it('gives a short note the day it was published, in every language', () => {
    expect(sitemapLastmod('/insights/a-short-note/', src)).toBe('2026-11-20');
    expect(sitemapLastmod('/es/insights/a-short-note/', src)).toBe('2026-11-20');
  });

  it('gives an article list the newest article or note of that language', () => {
    expect(sitemapLastmod('/insights/', src)).toBe('2026-12-05');
    expect(sitemapLastmod('/pl/insights/', src)).toBe('2026-12-06');
    expect(sitemapLastmod('/de/insights/', src)).toBe('2026-11-20');
    expect(sitemapLastmod('/ar/insights/', src)).toBe('2026-11-20');
  });

  it('gives every model page the day the models were checked, in every language', () => {
    for (const path of ['/models/', '/models/jobs/', '/models/claude-opus-5-5/', '/pl/models/', '/de/models/compare/']) {
      expect(sitemapLastmod(path, src), path).toBe('2026-12-19');
    }
  });

  it('gives a download page its own day and the list of downloads the newest one', () => {
    expect(sitemapLastmod('/resources/a-checklist/', src)).toBe('2026-12-20');
    expect(sitemapLastmod('/resources/', src)).toBe('2026-12-22');
    expect(sitemapLastmod('/ar/resources/', src)).toBe('2026-12-22');
    expect(sitemapLastmod('/pl/resources/a-checklist/', src)).toBe('2026-12-27');
    expect(sitemapLastmod('/pl/resources/', src)).toBe('2026-12-27');
  });

  it('dates a comparison index that lists English articles by those articles', () => {
    for (const l of ['dk', 'no', 'jp', 'ar']) expect(sitemapLastmod(`/${l}/compare/`, { ...src, modelsChecked: '2026-11-01' })).toBe('2026-12-05');
  });

  it('gives the comparison index the newer of the check day and its newest article', () => {
    expect(sitemapLastmod('/compare/', src)).toBe('2026-12-19');
    expect(sitemapLastmod('/compare/', { ...src, modelsChecked: '2026-11-01' })).toBe('2026-12-05');
  });

  it('leaves the date out of every page the site keeps no change date for', () => {
    for (const path of ['/', '/pl/', '/about/', '/gtm/', '/apps/lekto/', '/packs/', '/wrapped/', '/now/', '/pl/work/']) {
      expect(sitemapLastmod(path, src), path).toBeUndefined();
    }
  });

  it('leaves it out for an article it has no date for', () => {
    expect(sitemapLastmod('/insights/no-such-post/', src)).toBeUndefined();
  });

  it('accepts a path without the trailing slash', () => {
    expect(sitemapLastmod('/insights/old-post', src)).toBe('2026-09-16');
  });
});
