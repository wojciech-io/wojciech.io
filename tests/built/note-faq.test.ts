import { describe, expect, it } from 'vitest';
import notes from '../../apps/revolution-home/src/data/notes.json';
import { PREVIEW_LOCALES } from '../../src/data/revolution-i18n/locales';
import { MOUNTED_PAGES } from '../../src/lib/mountRoot';
import { rootPath } from '../../src/lib/rootPages';
import { html, htmlLang, jsonLd, requireDist } from './helpers';

/** The short notes answer questions at the end, and their FAQPage says what the page shows (28.12.2026). */
requireDist();
type Faq = { '@type': string; inLanguage: string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
const pages = MOUNTED_PAGES.filter((p) => p.startsWith('insights/'));
const english = (page: string) => (notes as unknown as Record<string, { faq?: [string, string][] }>)[page.replace(/\.html$/, '')].faq ?? [];
const plain = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** The questions as a reader sees them, in page order. */
const shown = (doc: string) =>
  [...doc.matchAll(/<div class="x-faq[^"]*"><button[^>]*>([^<]*)<i[^>]*>\+<\/i><\/button><div><p>([^<]*)<\/p>/g)].map((m) => [plain(m[1]), plain(m[2])]);

describe('questions on the short notes', () => {
  it('covers all seven notes', () => expect(pages).toHaveLength(7));

  it.each(pages.flatMap((p) => PREVIEW_LOCALES.map((l) => [rootPath(p, l.key), p, l.key] as const)))('%s shows them and gives the same words as FAQPage', (path, page, lang) => {
    const doc = html(path);
    const blocks = (jsonLd(doc) as Faq[]).filter((b) => b['@type'] === 'FAQPage');
    expect(blocks).toHaveLength(1);
    expect(blocks[0].inLanguage).toBe(htmlLang(doc));
    const visible = shown(doc);
    expect(visible.length).toBeGreaterThanOrEqual(3);
    expect(blocks[0].mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(visible);
    if (lang === 'en') expect(visible).toEqual(english(page));
    // no question or answer is left in English
    else expect(visible.flat().filter((x) => english(page).flat().includes(x))).toEqual([]);
  });
});
