// The words of the pack pages, the mail with the link and the download page, in the nine languages of the site. They
// work like the model pages (models-i18n.ts): every string is written in English inside t(...) where it is used and
// looked up in a table keyed by that English, src/data/packs-i18n/<lang>.json. Polish is written by hand; the other
// tables come from scripts/i18n/translate-packs.mjs. A string a table lacks stays English, and the test of the tables
// lists it.
import pl from '../data/packs-i18n/pl.json';
import de from '../data/packs-i18n/de.json';
import es from '../data/packs-i18n/es.json';
import it from '../data/packs-i18n/it.json';
import dk from '../data/packs-i18n/dk.json';
import no from '../data/packs-i18n/no.json';
import jp from '../data/packs-i18n/jp.json';
import ar from '../data/packs-i18n/ar.json';
import { LANG_META, MODEL_LANGS, translator, type Lang, type T, type Table } from './models-i18n';

export { LANG_META, type Lang, type T };
/** The languages besides English, in the order of the language list. The same as the model pages. */
export const PACK_LANGS = MODEL_LANGS;
export const PACK_TABLES = { pl, de, es, it, dk, no, jp, ar } as Record<Exclude<Lang, 'en'>, Table>;
export { PACK_SOURCES } from './packs';

export const isLang = (x: unknown): x is Lang => x === 'en' || (PACK_LANGS as readonly unknown[]).includes(x);
export const packT = (lang: Lang): T => translator(lang, lang === 'en' ? {} : PACK_TABLES[lang]);

/** The hreflang list of one pack page. The same order as the model pages. */
const ALTERNATE_ORDER: Lang[] = ['de', 'dk', 'no', 'jp', 'it', 'es', 'pl', 'ar'];
export const packAlternates = (path: string) => [
  { lang: 'x-default', href: `https://wojciech.io${path}` },
  { lang: 'en', href: `https://wojciech.io${path}` },
  ...ALTERNATE_ORDER.map((l) => ({ lang: LANG_META[l].hreflang, href: `https://wojciech.io/${l}${path}` })),
];
