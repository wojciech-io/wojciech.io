// The words of /models/ in the other languages: the table of the model pages plus src/data/hub-i18n/<lang>.json.
// They are kept apart because a model page carries its whole table in the browser, and this page is only read.
import pl from '../data/hub-i18n/pl.json';
import de from '../data/hub-i18n/de.json';
import es from '../data/hub-i18n/es.json';
import it from '../data/hub-i18n/it.json';
import dk from '../data/hub-i18n/dk.json';
import no from '../data/hub-i18n/no.json';
import jp from '../data/hub-i18n/jp.json';
import ar from '../data/hub-i18n/ar.json';
import { translator, type Lang, type T, type Table } from './models-i18n';
import { tableOf } from './models-i18n-tables';

export const HUB_TABLES = { pl, de, es, it, dk, no, jp, ar } as Record<Exclude<Lang, 'en'>, Table>;
/** Where the words of the story are written, for keysIn() in models-i18n-keys.ts. */
export const HUB_SOURCES = ['src/components/hub', 'src/lib/hub.ts'];
export const hubT = (lang: Lang): T => translator(lang, lang === 'en' ? {} : { ...tableOf(lang), ...HUB_TABLES[lang] });
