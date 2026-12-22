// The words of the pair pages in the other languages: the table of the model pages plus src/data/pairs-i18n/<lang>.json.
// They are kept apart because a model page carries its whole table in the browser, and it has no use for these.
import pl from '../data/pairs-i18n/pl.json';
import de from '../data/pairs-i18n/de.json';
import es from '../data/pairs-i18n/es.json';
import it from '../data/pairs-i18n/it.json';
import dk from '../data/pairs-i18n/dk.json';
import no from '../data/pairs-i18n/no.json';
import jp from '../data/pairs-i18n/jp.json';
import ar from '../data/pairs-i18n/ar.json';
import { translator, type Lang, type T, type Table } from './models-i18n';
import { tableOf } from './models-i18n-tables';

export const PAIR_TABLES = { pl, de, es, it, dk, no, jp, ar } as Record<Exclude<Lang, 'en'>, Table>;
/** Where the words of the pair pages are written, for keysIn() in models-i18n-keys.ts. */
export const PAIR_SOURCES = ['src/data/pairs.ts', 'src/lib/pair.ts', 'src/components/pairs'];
export const pairT = (lang: Lang): T => translator(lang, lang === 'en' ? {} : { ...tableOf(lang), ...PAIR_TABLES[lang] });
