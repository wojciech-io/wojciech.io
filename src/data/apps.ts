// The four pages under /apps/ in nine languages. Words: src/data/apps-i18n/<lang>.json. Pages: src/components/apps/.
import { everyLanguageAlternates, htmlLangForLocale, ogLocaleForLocale } from './localizedPages';
import { ALL_LOCALES, type LocaleKey } from './locale-codes';
import ar from './apps-i18n/ar.json';
import de from './apps-i18n/de.json';
import dk from './apps-i18n/dk.json';
import en from './apps-i18n/en.json';
import es from './apps-i18n/es.json';
import it from './apps-i18n/it.json';
import jp from './apps-i18n/jp.json';
import no from './apps-i18n/no.json';
import pl from './apps-i18n/pl.json';

export type AppLocale = (typeof ALL_LOCALES)[number] | 'ar';
export type AppCopy = typeof en;
export type AppSlug = 'kade' | 'lekto' | 'notchcue' | 'weft';

export const APP_SLUGS: AppSlug[] = ['kade', 'lekto', 'notchcue', 'weft'];
export const APP_COPY: Record<AppLocale, AppCopy> = { en, pl, de, es, it, dk, no, jp, ar };

/** What the layout of an app page needs in a language, and the start of its links. */
export function appPage(slug: AppSlug, locale: AppLocale) {
  const base = locale === 'en' ? '' : `/${locale}`;
  const own = locale === 'en' ? { htmlLang: 'en', ogLocale: 'en_US' }
    : locale === 'ar' ? { htmlLang: 'ar', ogLocale: 'ar_SA', dir: 'rtl' as const }
      : { htmlLang: htmlLangForLocale(locale as LocaleKey), ogLocale: ogLocaleForLocale(locale as LocaleKey) };
  const path = `${base}/apps/${slug}/`;
  const { title, description } = APP_COPY[locale][slug];
  return {
    base,
    url: `https://wojciech.io${path}`,
    home: `https://wojciech.io${base}/`,
    layout: { ...own, title, description, canonical: path, alternates: everyLanguageAlternates(`/apps/${slug}/`) },
  };
}
