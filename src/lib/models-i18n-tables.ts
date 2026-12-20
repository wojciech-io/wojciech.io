// The tables of the model pages, for the server only: a page that needs words in the browser carries its own table in
// #m-t (see pageT in models-i18n.ts), so no script loads all eight.
import pl from '../data/models-i18n/pl.json';
import de from '../data/models-i18n/de.json';
import es from '../data/models-i18n/es.json';
import it from '../data/models-i18n/it.json';
import dk from '../data/models-i18n/dk.json';
import no from '../data/models-i18n/no.json';
import jp from '../data/models-i18n/jp.json';
import ar from '../data/models-i18n/ar.json';
import { translator, type Lang, type T, type Table } from './models-i18n';

export const TABLES = { pl, de, es, it, dk, no, jp, ar } as Record<Exclude<Lang, 'en'>, Table>;
export const tableOf = (lang: Lang): Table => (lang === 'en' ? {} : TABLES[lang]);
export const tFor = (lang: Lang): T => translator(lang, tableOf(lang));
/** What a page puts in #m-t for its scripts. Nothing on an English page. */
export const pageTable = (lang: Lang): string => (lang === 'en' ? '' : JSON.stringify({ lang, t: tableOf(lang) }).replace(/</g, '\\u003c'));
