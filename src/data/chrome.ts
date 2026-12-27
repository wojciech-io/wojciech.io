// The footer of the Astro pages: the same groups, words and order as the React pages (Footer in
// apps/revolution-home/src/main.tsx). The menu is in src/lib/menu/data.ts. The words of both are written in English and
// looked up in src/data/revolution-i18n/<lang>.json, so both halves of the site say the same thing in all nine languages.
import pl from './revolution-i18n/pl.json';
import de from './revolution-i18n/de.json';
import es from './revolution-i18n/es.json';
import it from './revolution-i18n/it.json';
import dk from './revolution-i18n/dk.json';
import no from './revolution-i18n/no.json';
import jp from './revolution-i18n/jp.json';
import ar from './revolution-i18n/ar.json';
import type { UiLocale } from './uiStrings';
import type { PhosphorName } from './phosphor';

const TABLES: Partial<Record<UiLocale, Record<string, string>>> = { pl, de, es, it, dk, no, jp, ar };

/** Names and terms that read the same in every language, so the tables leave them out. */
export const CHROME_INVARIANT = new Set(['GTM', 'RevOps', 'Lekto', 'AI Espresso', 'NotchCue', 'LinkedIn', 'GitHub']);

/** Words only the Astro pages show, so the shared tables do not carry them. All eight languages, or the test fails. */
export const CHROME_OWN: Record<string, Partial<Record<UiLocale, string>>> = {
  Terms: { pl: 'Regulamin', de: 'Nutzungsbedingungen', es: 'Términos', it: 'Termini', dk: 'Vilkår', no: 'Vilkår', jp: '利用規約', ar: 'الشروط' },
  updated: { pl: 'aktualizacja', de: 'aktualisiert', es: 'actualizado', it: 'aggiornato', dk: 'opdateret', no: 'oppdatert', jp: '更新', ar: 'آخر تحديث' },
  'Model pages': { pl: 'Strony modeli', de: 'Modellseiten', es: 'Páginas de los modelos', it: 'Pagine dei modelli', dk: 'Modelsider', no: 'Modellsider', jp: 'モデルのページ', ar: 'صفحات النماذج' },
  'How I work on this': { pl: 'Jak nad tym pracuję', de: 'Wie ich daran arbeite', es: 'Cómo trabajo en esto', it: 'Come ci lavoro', dk: 'Sådan arbejder jeg med det', no: 'Slik jobber jeg med dette', jp: 'この分野での仕事', ar: 'كيف أعمل على هذا' },
  'The pages behind the numbers and quotes in this article.': {
    pl: 'Strony, z których pochodzą liczby i cytaty w tym artykule.', de: 'Die Seiten, von denen die Zahlen und Zitate in diesem Artikel stammen.',
    es: 'Las páginas de donde salen las cifras y las citas de este artículo.', it: 'Le pagine da cui vengono i numeri e le citazioni di questo articolo.',
    dk: 'Siderne bag tallene og citaterne i denne artikel.', no: 'Sidene bak tallene og sitatene i denne artikkelen.',
    jp: 'この記事の数字と引用の出典です。', ar: 'الصفحات التي أُخذت منها الأرقام والاقتباسات في هذا المقال.',
  },
  Now: { pl: 'Teraz', de: 'Aktuell', es: 'Ahora', it: 'Adesso', dk: 'Lige nu', no: 'Akkurat nå', jp: '現在', ar: 'الآن' },
};

/** The word in the page's language. A table that lacks it leaves the English word (chrome.test.ts fails on that). */
export function chromeText(locale: UiLocale) {
  const table = TABLES[locale];
  return (en: string): string => table?.[en] ?? CHROME_OWN[en]?.[locale] ?? en;
}

/** Languages with their own insights index. The others read the English one. */
const INSIGHTS_IN = new Set<UiLocale>(['en', 'pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar']);
/** AI Wrapped is in every language once src/pages/[locale]/wrapped.astro is there, and in English until then. The React
    half decides the same way, from the folders the build wrote (astroPages in src/lib/mountRoot.ts). */
const WRAPPED_IN_EVERY_LANGUAGE = Object.keys(import.meta.glob('../pages/*/wrapped.astro')).length > 0;

/** App pages with a Polish version (src/pages/pl/apps/); the others are English only on the Astro side. */
const APPS_IN_POLISH = ['/apps/lekto/', '/apps/weft/'];

/** Address of a page in a language. The app pages (/apps/) are in English only. */
export function chromeHref(path: string, locale: UiLocale): string {
  if (locale === 'pl' && APPS_IN_POLISH.includes(path)) return `/pl${path}`;
  if (!path.startsWith('/') || locale === 'en' || path.startsWith('/apps/')) return path;
  if (path.startsWith('/insights/') && !INSIGHTS_IN.has(locale)) return path;
  if (path.startsWith('/wrapped/') && !WRAPPED_IN_EVERY_LANGUAGE) return path;
  return `/${locale}${path}`;
}

export const APPS = [
  { k: 'relora', t: 'Relora', d: 'Who is waiting for your reply', href: '/app/?app=relora' },
  { k: 'adsai', t: 'Spendra', d: 'Where the ad budget leaks', href: '/app/?app=spendra' },
  { k: 'growth', t: 'Dacapo', d: 'The step where people stop', href: '/app/?app=dacapo' },
  { k: 'woody', t: 'Woody', d: 'Drafts held until you say yes', href: '/app/?app=woody' },
] as const;

/** Quotes stay in the words they were written in (they are in _invariant.json for the same reason). */
export const QUOTES = [
  { q: '“What stands out most is how well he syncs up with our sales team.”', who: 'Daniel Kajak', role: 'Ex-CRO · SentiOne', pic: '/revolution/h/img/refs/daniel-kajak.webp' },
  { q: '“He doesn’t leave loose ends, and you can trust that what he delivers has been checked.”', who: 'Piotr Sobczyk', role: 'Runs Captains.pl', pic: '/revolution/h/img/refs/piotr-sobczyk.webp' },
] as const;

export const LOGOS = ['GetResponse', 'SentiOne', 'CodiLime', 'mBank'] as const;

export interface FootLink {
  t: string;
  href: string;
  icon: PhosphorName;
  cta?: 'Book a call' | 'newsletter';
}

export const FOOT: ReadonlyArray<{ h: string; links: readonly FootLink[] }> = [
  { h: 'Work', links: [
    { t: 'Selected work', href: '/#work', icon: 'selection' },
    { t: 'Cases', href: '/work/', icon: 'briefcase' },
    { t: 'GTM', href: '/gtm/', icon: 'funnel' },
    { t: 'Marketing', href: '/marketing/', icon: 'megaphone' },
    { t: 'Growth', href: '/growth/', icon: 'trend-up' },
  ] },
  { h: 'Read', links: [
    { t: 'Insights', href: '/insights/', icon: 'book-open' },
    { t: 'AI Espresso', href: '/newsletter/', icon: 'coffee', cta: 'newsletter' },
    { t: 'Podcast', href: 'https://open.spotify.com/show/3zbzzBw7i1Q0dlDHgPeaKZ', icon: 'microphone' },
    { t: 'Lekto', href: '/apps/lekto/', icon: 'graduation-cap' },
    { t: 'Library', href: '/library/', icon: 'books' },
  ] },
  { h: 'About', links: [
    { t: 'About me', href: '/about/', icon: 'user' },
    { t: 'Stack', href: '/stack/', icon: 'stack' },
    { t: 'Certificates', href: '/about/#certs', icon: 'seal' },
    { t: 'NotchCue', href: '/apps/notchcue/', icon: 'notch' },
  ] },
  { h: 'Talk', links: [
    { t: 'How can I help', href: '/contact/', icon: 'chat' },
    { t: 'Book a call', href: '/contact/', icon: 'calendar', cta: 'Book a call' },
    { t: 'Contact', href: '/contact/', icon: 'envelope' },
  ] },
];
