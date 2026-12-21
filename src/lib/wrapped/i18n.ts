// The words of the AI Wrapped page, its prompt and its picture in the nine languages of the site. They work like the
// pack and model pages: every string is written in English inside t(...) where it is used and looked up in a table
// keyed by that English, src/data/wrapped-i18n/<lang>.json. Polish is written by hand. A string a table lacks stays
// English, and the test of the tables lists it.
import pl from '../../data/wrapped-i18n/pl.json';
import de from '../../data/wrapped-i18n/de.json';
import es from '../../data/wrapped-i18n/es.json';
import it from '../../data/wrapped-i18n/it.json';
import dk from '../../data/wrapped-i18n/dk.json';
import no from '../../data/wrapped-i18n/no.json';
import jp from '../../data/wrapped-i18n/jp.json';
import ar from '../../data/wrapped-i18n/ar.json';
import { LANG_META, MODEL_LANGS, translator, type Lang, type T, type Table } from '../models-i18n';

export { LANG_META, type Lang, type T };
/** Where the strings of the page are written: the list of strings to translate reads these files. */
export const WRAPPED_SOURCES = ['src/components/wrapped', 'src/lib/wrapped/prompt.ts', 'src/lib/wrapped/sample.ts', 'src/lib/wrapped/words.ts', 'src/lib/wrapped/gallery-words.ts'];
/** The languages besides English, in the order of the language list. The same as the model and pack pages. */
export const WRAPPED_LANGS = MODEL_LANGS;
export const WRAPPED_TABLES = { pl, de, es, it, dk, no, jp, ar } as Record<Exclude<Lang, 'en'>, Table>;

export const wrappedT = (lang: Lang): T => translator(lang, lang === 'en' ? {} : WRAPPED_TABLES[lang]);

/** The hreflang list of the page, in the order of the rest of the site. */
const ALTERNATE_ORDER: Lang[] = ['de', 'dk', 'no', 'jp', 'it', 'es', 'pl', 'ar'];
export const wrappedAlternates = (path = '/wrapped/') => [
  { lang: 'x-default', href: `https://wojciech.io${path}` },
  { lang: 'en', href: `https://wojciech.io${path}` },
  ...ALTERNATE_ORDER.map((l) => ({ lang: LANG_META[l].hreflang, href: `https://wojciech.io/${l}${path}` })),
];
