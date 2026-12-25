import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TRANSLATED_LOCALES } from '../data/revolution-i18n/locales';
import { bookTable } from '../lib/bookStrings';

/** The small table an Astro page fetches for the booking window (src/pages/revolution/assets/i18n/book.[lang].json.ts). */
const read = (p: string) => readFileSync(p, 'utf8');
const source = read('apps/revolution-home/src/book.tsx') + read('apps/revolution-home/src/book-dialog.tsx');
const tableOf = (lang: string) => JSON.parse(read(`src/data/revolution-i18n/${lang}.json`)) as Record<string, string>;

/** What book.tsx draws: the text of its elements, its labels, and the strings of its constants. */
const drawn = [
  ...[...source.matchAll(/<(?:p|h2|h3|b|i|em|span|label|legend|button|a|div)\b(?:[^<>{}]|\{[^{}]*\})*>([^<>{}]*\p{L}{2}[^<>{}]*)<\//gu)].map((m) => m[1].trim()),
  ...[...source.matchAll(/\b(?:aria-label|placeholder)="([^"]+)"/g)].map((m) => m[1]),
  ...[...source.matchAll(/^(?:const|export const) (?:ERR|PARTS|SEE_YOU|REMOVE|BOOK_PROBLEMS|BOOK_ROLES|BOOK_PATHS)\b.*?;$/gms)].flatMap((m) => [...m[0].matchAll(/: '([^']+)'|[[\s]'([^']+,?)'(?=[,\]])/g)].map((s) => s[1] ?? s[2])),
];
const NAMES = new Set(['RevOps', 'Marketing', 'Audit', 'Website']);

describe('strings of the booking window on the Astro pages', () => {
  it('reads the strings out of the source', () => {
    for (const s of ['When suits you?', 'Pick a team size', 'Evening', 'See you on Sunday,', 'Remove the path', 'Leads go cold', 'Close', 'Book a call']) expect(drawn).toContain(s);
  });

  it.each(TRANSLATED_LOCALES.map((l) => l.key))('%s has every one of them, and little else', (lang) => {
    const table = bookTable(source, tableOf(lang), lang);
    expect(drawn.filter((s) => !(s in table) && !NAMES.has(s))).toEqual([]);
    for (const s of ['Problem:', 'I am:', 'Path:', 'Booking…', 'Book the call']) expect(table).toHaveProperty([s]);
    expect(Object.keys(table).some((k) => k.includes('<a href="/privacy/"'))).toBe(true);
    expect(JSON.stringify(table).length).toBeLessThan(16_000);
  });

  it('holds short Polish words to the next one, like the React pages', () => {
    expect(Object.values(bookTable(source, tableOf('pl'), 'pl')).join(' ')).not.toMatch(/ [iwzo] \p{L}/u);
  });
});
