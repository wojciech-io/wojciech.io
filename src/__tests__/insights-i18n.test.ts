import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { localNumber } from '../lib/revolutionI18n';

const ROOT = new URL('../content/insights/', import.meta.url);
const LOCALES = ['pl'] as const;

/** Articles that MUST exist in every locale (baseline coverage). */
const REQUIRED_SLUGS = [
  'ai-production-stack',
  'claude-code-client-gtm',
  'claude-code-vs-clay',
  'crm-first-ai-adoption',
] as const;

const LOCALE_MARKERS: Record<(typeof LOCALES)[number], RegExp[]> = {
  pl: [/\b(że|jest|nie|który|która)\b/i, /\b(się|tylko|dla)\b/i],
};

function slugsInLocale(locale: (typeof LOCALES)[number]) {
  const dir = join(ROOT.pathname, locale);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''))
    .sort();
}

function read(locale: (typeof LOCALES)[number], slug: string) {
  return readFileSync(join(ROOT.pathname, locale, `${slug}.mdx`), 'utf8');
}

function frontmatterValue(content: string, key: string) {
  const prefix = `${key}:`;
  const line = content.split('\n').find((entry) => entry.startsWith(prefix));
  return line?.slice(prefix.length).trim().replace(/^"|"$/g, '');
}

describe('localized insight articles', () => {
  it.each(LOCALES)('%s has at least the required translated articles', (locale) => {
    const dir = join(ROOT.pathname, locale);
    expect(existsSync(dir), `${locale} directory missing`).toBe(true);
    const slugs = slugsInLocale(locale);
    for (const required of REQUIRED_SLUGS) {
      expect(slugs, `${locale} missing required article: ${required}`).toContain(required);
    }
  });

  it.each(LOCALES)('%s articles are localized content, not short EN stubs', (locale) => {
    const joined = REQUIRED_SLUGS.map((slug) => read(locale, slug)).join('\n\n');
    expect(joined.length, `${locale} localized article copy too short`).toBeGreaterThan(16000);
    for (const marker of LOCALE_MARKERS[locale]) {
      expect(joined, `${locale} missing marker ${marker}`).toMatch(marker);
    }
  });

  it.each(LOCALES)('%s articles do not keep the English summary, questions or title', (locale) => {
    /** The lines of one frontmatter field: the key and everything indented under it. */
    const block = (content: string, key: string) => {
      const lines = content.split('\n');
      const from = lines.findIndex((line) => line.startsWith(`${key}:`));
      if (from < 0) return undefined;
      const rest = lines.slice(from + 1);
      const end = rest.findIndex((line) => !/^\s+\S/.test(line));
      return [lines[from], ...rest.slice(0, end)].join('\n');
    };
    const kept: string[] = [];
    for (const slug of slugsInLocale(locale)) {
      const source = join(ROOT.pathname, `${slug}.mdx`);
      if (!existsSync(source)) continue;
      const english = readFileSync(source, 'utf8');
      for (const key of ['title', 'description', 'tldr', 'faq']) {
        const own = block(read(locale, slug), key);
        if (own && own === block(english, key)) kept.push(`${slug}: ${key}`);
      }
    }
    expect(kept).toEqual([]);
  });

  it.each(LOCALES)('%s articles carry locale metadata and source slug', (locale) => {
    const slugs = slugsInLocale(locale);
    for (const slug of slugs) {
      const content = read(locale, slug);
      expect(frontmatterValue(content, 'locale'), `${locale}/${slug} locale`).toBe(locale);
      expect(frontmatterValue(content, 'translationOf'), `${locale}/${slug} translationOf`).toBe(slug);
    }
  });

  it.each(LOCALES)('%s article links stay in the active locale', (locale) => {
    const slugs = slugsInLocale(locale);
    for (const slug of slugs) {
      const content = read(locale, slug);
      expect(content, `${locale}/${slug} has bare EN insight link`).not.toMatch(/\]\(\/insights\//);
      expect(content, `${locale}/${slug} has bare EN contact anchor`).not.toContain('/contact#book-call');
    }
  });

  it('MDX comparison and takeaway components are exercised by published articles', () => {
    const englishTakeaway = readFileSync(join(ROOT.pathname, 'ai-production-stack.mdx'), 'utf8');
    const englishComparison = readFileSync(join(ROOT.pathname, 'claude-code-vs-clay.mdx'), 'utf8');
    expect(englishTakeaway).toContain('<KeyTakeaway');
    expect(englishComparison).toContain('<Comparison');

    for (const locale of LOCALES) {
      const takeaway = read(locale, 'ai-production-stack');
      const comparison = read(locale, 'claude-code-vs-clay');
      expect(takeaway).toContain('<KeyTakeaway');
      expect(comparison).toContain('<Comparison');
    }
  });
});

/** Languages translated in batches: English articles without a translation yet are fine. */
const BATCH_LOCALES = ['dk', 'no', 'jp', 'ar'] as const;

describe.each(BATCH_LOCALES)('insight articles translated so far: %s', (locale) => {
  const slugsIn = (dir: string) =>
    readdirSync(join(ROOT.pathname, dir))
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => f.replace(/\.mdx$/, ''));
  const slugs = slugsIn(locale);
  const own = (slug: string) => readFileSync(join(ROOT.pathname, locale, `${slug}.mdx`), 'utf8');
  const english = (slug: string) => readFileSync(join(ROOT.pathname, `${slug}.mdx`), 'utf8');

  it('has articles, each named after its English source', () => {
    expect(slugs.length).toBeGreaterThan(0);
    const sources = new Set(slugsIn('.'));
    expect(slugs.filter((slug) => !sources.has(slug))).toEqual([]);
    for (const slug of slugs) {
      expect(frontmatterValue(own(slug), 'locale'), slug).toBe(locale);
      expect(frontmatterValue(own(slug), 'translationOf'), slug).toBe(slug);
    }
  });

  it('keeps no English prose: every long text line differs from the source', () => {
    const kept: string[] = [];
    for (const slug of slugs) {
      const source = new Set(english(slug).split('\n'));
      for (const line of own(slug).split('\n')) {
        // Source quotes and claims stay in the language of the source.
        if (/^\s+(- url|quote|claim|checkedAt):/.test(line)) continue;
        const words = line.replace(/https?:\S+|\/images\/\S+/g, '').match(/\b[a-z]{3,}\b/g) ?? [];
        if (words.length > 8 && source.has(line)) kept.push(`${slug}: ${line.trim().slice(0, 80)}`);
      }
    }
    expect(kept).toEqual([]);
  });

  it('keeps the price and percentage figures of the source, written the way the language writes them', () => {
    const local = (figure: string) => figure.replace(/\d[\d.,]*\d|\d/, (n) => localNumber(n, locale));
    const figures = (text: string) => text.match(/\$\d[\d.,\u00a0]*\d|\$\d|\d+[.,]\d+%/g) ?? [];
    const sorted = (list: string[]) => [...new Set(list)].sort();
    for (const slug of slugs) {
      const source = new Set(english(slug).split('\n'));
      // A line kept as the source has it (a quote, a claim, a row of figures alone) may keep the English form.
      const mine = own(slug).split('\n').flatMap((line) => (source.has(line) ? figures(line).map(local) : figures(line)));
      expect(sorted(mine), slug).toEqual(sorted(figures(english(slug)).map(local)));
    }
  });

  it('has no redirect left that would hide the article', () => {
    const rules = readFileSync(new URL('../../public/_redirects', import.meta.url), 'utf8').split('\n').map((line) => line.split(/\s+/)[0]);
    const pages = [`/${locale}/insights/`, ...slugs.map((slug) => `/${locale}/insights/${slug}/`)];
    expect(pages.filter((page) => rules.includes(page) || rules.includes(page.slice(0, -1)))).toEqual([]);
  });

  it('links to its own language where the article exists, to English where it does not', () => {
    const wrong: string[] = [];
    for (const slug of slugs) {
      for (const [, prefix, target] of own(slug).matchAll(/\]\((\/[a-z]{2})?\/insights\/([a-z0-9-]+)\//g)) {
        // Seven articles are React pages, in every language.
        const expected = slugs.includes(target) || existsSync(new URL(`../../public/revolution/insights/${target}.html`, import.meta.url)) ? `/${locale}` : undefined;
        if (prefix !== expected) wrong.push(`${slug}: ${prefix ?? ''}/insights/${target}/`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
