// Shared UI strings for the chrome that wraps every page:
// Header CTA, primary Nav labels, CookieBanner, Footer link labels.
//
// Translations were picked to match docs/10-tone-of-voice.md:
// - idiomatic, not literal
// - short and direct
// - no AI slop
// - DE: avoids Denglish (no "Call buchen")
// - PL/IT/ES/JP: native phrasing for B2B tech audience
//
// 'en' is the canonical fallback. Any new key MUST exist in 'en' first.

import type { LocaleKey } from './locales';

export type UiLocale = LocaleKey | 'en' | 'ar';

export interface UiStrings {
  nav: {
    work: string;
    aiSystems: string;
    insights: string;
    /** Submenu entries under Insights: the index itself, and the hub. */
    allInsights: string;
    compare: string;
    tools: string;
    stack: string;
    about: string;
    contact: string;
  };
  cta: {
    bookCall: string;
    nextStep: string;
  };
  cookie: {
    title: string;
    bannerText: string;
    privacyPolicy: string;
    accept: string;
    reject: string;
    /** Footer control that brings the banner back. */
    settings: string;
    /** Accessible name of the banner. */
    label: string;
  };
  footer: {
    getInTouch: string;
    allWriting: string;
    brandTagline: string;
    bottomTagline: string;
  };
  /** Eyebrow above the homepage brand-logo strip. */
  operatedAt: string;
}

const en: UiStrings = {
  operatedAt: 'Operated at',
  nav: {
    work: 'Work',
    aiSystems: 'AI Systems',
    insights: 'Insights',
    allInsights: 'All insights',
    compare: 'Model comparisons',
    tools: 'Tools',
    stack: 'Stack',
    about: 'About',
    contact: 'Contact',
  },
  cta: {
    bookCall: 'Book a call',
    nextStep: 'Next step',
  },
  cookie: {
    title: 'Cookies, yes or no?',
    bannerText: 'Visits are counted without cookies. With them, Google Analytics and PostHog show me who comes back. No ads.',
    privacyPolicy: 'Privacy policy',
    accept: 'Yes, count it',
    reject: 'No thanks',
    settings: 'Cookie settings',
    label: 'Analytics consent',
  },
  footer: {
    getInTouch: 'Get in touch →',
    allWriting: 'All writing →',
    brandTagline: 'AI-native revenue operator. Revenue systems for B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const pl: UiStrings = {
  operatedAt: 'Działałem w',
  nav: {
    work: 'Praca',
    aiSystems: 'Systemy AI',
    insights: 'Insights',
    allInsights: 'Wszystkie teksty',
    compare: 'Porównania modeli',
    tools: 'Narzędzia',
    stack: 'Stack',
    about: 'O mnie',
    contact: 'Kontakt',
  },
  cta: {
    bookCall: 'Umów rozmowę',
    nextStep: 'Następny krok',
  },
  cookie: {
    title: 'Cookies, tak czy nie?',
    bannerText: 'Wizyty liczę bez cookies. Z nimi Google Analytics i PostHog pokazują mi, kto wraca. Bez reklam.',
    privacyPolicy: 'Polityka prywatności',
    accept: 'Tak, policz',
    reject: 'Nie, dzięki',
    settings: 'Ustawienia cookies',
    label: 'Zgoda na analitykę',
  },
  footer: {
    getInTouch: 'Napisz do mnie →',
    allWriting: 'Wszystkie wpisy →',
    brandTagline: 'AI-native revenue operator. Systemy revenue dla B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const de: UiStrings = {
  operatedAt: 'Tätig bei',
  nav: {
    work: 'Arbeit',
    aiSystems: 'AI-Systeme',
    insights: 'Insights',
    allInsights: 'Alle Insights',
    compare: 'Modellvergleiche',
    tools: 'Tools',
    stack: 'Stack',
    about: 'Über mich',
    contact: 'Kontakt',
  },
  cta: {
    bookCall: 'Termin vereinbaren',
    nextStep: 'Nächster Schritt',
  },
  cookie: {
    title: 'Cookies, ja oder nein?',
    bannerText: 'Besuche zähle ich ohne Cookies. Mit ihnen zeigen mir Google Analytics und PostHog, wer wiederkommt. Keine Werbung.',
    privacyPolicy: 'Datenschutz',
    accept: 'Ja, zählen',
    reject: 'Nein, danke',
    settings: 'Cookie-Einstellungen',
    label: 'Einwilligung zur Analyse',
  },
  footer: {
    getInTouch: 'Kontakt aufnehmen →',
    allWriting: 'Alle Beiträge →',
    brandTagline: 'AI-native Revenue Operator. Revenue-Systeme für B2B SaaS.',
    bottomTagline: 'AI-native Revenue Operator',
  },
};

const dk: UiStrings = {
  operatedAt: 'Arbejdet hos',
  nav: {
    work: 'Arbejde',
    aiSystems: 'AI-systemer',
    insights: 'Insights',
    allInsights: 'Alle indlæg',
    compare: 'Modelsammenligninger',
    tools: 'Værktøjer',
    stack: 'Stack',
    about: 'Om mig',
    contact: 'Kontakt',
  },
  cta: {
    bookCall: 'Book et møde',
    nextStep: 'Næste skridt',
  },
  cookie: {
    title: 'Cookies, ja eller nej?',
    bannerText: 'Besøg tæller jeg uden cookies. Med dem viser Google Analytics og PostHog mig, hvem der kommer igen. Ingen annoncer.',
    privacyPolicy: 'Privatlivspolitik',
    accept: 'Ja, tæl med',
    reject: 'Nej tak',
    settings: 'Cookieindstillinger',
    label: 'Samtykke til statistik',
  },
  footer: {
    getInTouch: 'Tag kontakt →',
    allWriting: 'Alle artikler →',
    brandTagline: 'AI-native revenue operator. Revenue-systemer til B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const no: UiStrings = {
  operatedAt: 'Jobbet hos',
  nav: {
    work: 'Arbeid',
    aiSystems: 'AI-systemer',
    insights: 'Insights',
    allInsights: 'Alle innlegg',
    compare: 'Modellsammenligninger',
    tools: 'Verktøy',
    stack: 'Stack',
    about: 'Om meg',
    contact: 'Kontakt',
  },
  cta: {
    bookCall: 'Book et møte',
    nextStep: 'Neste steg',
  },
  cookie: {
    title: 'Cookies, ja eller nei?',
    bannerText: 'Besøk teller jeg uten cookies. Med dem viser Google Analytics og PostHog meg hvem som kommer tilbake. Ingen annonser.',
    privacyPolicy: 'Personvern',
    accept: 'Ja, tell med',
    reject: 'Nei takk',
    settings: 'Cookie-innstillinger',
    label: 'Samtykke til statistikk',
  },
  footer: {
    getInTouch: 'Ta kontakt →',
    allWriting: 'Alle artikler →',
    brandTagline: 'AI-native revenue operator. Revenue-systemer for B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const jp: UiStrings = {
  operatedAt: '携わった企業・ブランド',
  nav: {
    work: '実績',
    aiSystems: 'AIシステム',
    insights: 'インサイト',
    allInsights: 'すべての記事',
    compare: 'モデル比較',
    tools: 'ツール',
    stack: 'スタック',
    about: 'プロフィール',
    contact: 'お問い合わせ',
  },
  cta: {
    bookCall: '相談を予約',
    nextStep: '次のステップ',
  },
  cookie: {
    title: 'Cookie を使ってもいいですか？',
    bannerText: '訪問は Cookie なしで集計しています。Cookie があれば、Google Analytics と PostHog で再訪がわかります。広告はありません。',
    privacyPolicy: 'プライバシーポリシー',
    accept: '許可する',
    reject: '許可しない',
    settings: 'Cookie 設定',
    label: 'アクセス解析への同意',
  },
  footer: {
    getInTouch: 'お問い合わせ →',
    allWriting: 'すべての記事 →',
    brandTagline: 'GTM アーキテクト · AI-native ビルダー。B2B SaaS のための Revenue システム。',
    bottomTagline: 'GTM アーキテクト · AI-native ビルダー',
  },
};

const it: UiStrings = {
  operatedAt: 'Esperienza con',
  nav: {
    work: 'Lavoro',
    aiSystems: 'Sistemi AI',
    insights: 'Insights',
    allInsights: 'Tutti gli articoli',
    compare: 'Confronti tra modelli',
    tools: 'Strumenti',
    stack: 'Stack',
    about: 'Chi sono',
    contact: 'Contatti',
  },
  cta: {
    bookCall: 'Prenota una call',
    nextStep: 'Prossimo passo',
  },
  cookie: {
    title: 'Cookie, sì o no?',
    bannerText: 'Conto le visite senza cookie. Con i cookie, Google Analytics e PostHog mi mostrano chi torna. Niente pubblicità.',
    privacyPolicy: 'Privacy',
    accept: 'Sì, contala',
    reject: 'No, grazie',
    settings: 'Preferenze cookie',
    label: 'Consenso alle statistiche',
  },
  footer: {
    getInTouch: 'Scrivimi →',
    allWriting: 'Tutti gli articoli →',
    brandTagline: 'AI-native revenue operator. Sistemi revenue per B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const es: UiStrings = {
  operatedAt: 'Experiencia en',
  nav: {
    work: 'Trabajo',
    aiSystems: 'Sistemas IA',
    insights: 'Insights',
    allInsights: 'Todos los artículos',
    compare: 'Comparativas de modelos',
    tools: 'Herramientas',
    stack: 'Stack',
    about: 'Sobre mí',
    contact: 'Contacto',
  },
  cta: {
    bookCall: 'Reservar llamada',
    nextStep: 'Siguiente paso',
  },
  cookie: {
    title: 'Cookies, ¿sí o no?',
    bannerText: 'Cuento las visitas sin cookies. Con ellas, Google Analytics y PostHog me muestran quién vuelve. Sin publicidad.',
    privacyPolicy: 'Privacidad',
    accept: 'Sí, cuéntala',
    reject: 'No, gracias',
    settings: 'Configurar cookies',
    label: 'Consentimiento de analítica',
  },
  footer: {
    getInTouch: 'Escríbeme →',
    allWriting: 'Todos los artículos →',
    brandTagline: 'AI-native revenue operator. Sistemas de revenue para B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const ar: UiStrings = {
  operatedAt: 'عملتُ مع',
  nav: {
    work: 'الأعمال',
    aiSystems: 'أنظمة الذكاء الاصطناعي',
    insights: 'رؤى',
    allInsights: 'كل الرؤى',
    compare: 'مقارنات النماذج',
    tools: 'أدوات',
    stack: 'التقنية',
    about: 'عنّي',
    contact: 'تواصل',
  },
  cta: {
    bookCall: 'احجز مكالمة',
    nextStep: 'الخطوة التالية',
  },
  cookie: {
    title: 'ملفات تعريف الارتباط، نعم أم لا؟',
    bannerText: 'أحتسب الزيارات بلا ملفات تعريف ارتباط. وبها يُظهر لي Google Analytics و PostHog من يعود. بلا إعلانات.',
    privacyPolicy: 'سياسة الخصوصية',
    accept: 'نعم، احتسبها',
    reject: 'لا، شكرًا',
    settings: 'إعدادات ملفات تعريف الارتباط',
    label: 'الموافقة على التحليلات',
  },
  footer: {
    getInTouch: 'تواصل معي ←',
    allWriting: 'كل المقالات ←',
    brandTagline: 'AI-native revenue operator. أنظمة إيراد لشركات B2B SaaS.',
    bottomTagline: 'AI-native revenue operator',
  },
};

const STRINGS: Record<UiLocale, UiStrings> = { en, pl, de, dk, no, jp, it, es, ar };

/** Extract locale from a pathname like "/de/about/" → "de". Returns "en" for "/" or unknown locales. */
export function getLocaleFromPath(pathname: string): UiLocale {
  const segment = pathname.split('/').filter(Boolean)[0];
  if (!segment) return 'en';
  return (segment in STRINGS && segment !== 'en') ? (segment as UiLocale) : 'en';
}

/** Get the UiStrings bundle for a given locale. Falls back to English. */
export function getUiStrings(locale: UiLocale): UiStrings {
  return STRINGS[locale] ?? en;
}

/** Convenience: extract locale from pathname AND return strings in one call. */
export function getUiStringsForPath(pathname: string): UiStrings {
  return getUiStrings(getLocaleFromPath(pathname));
}

/** Pages that have a real Arabic version. Nav links to anything else stay on
 *  the English route so the Arabic chrome never points at a 404. Extend as
 *  more /ar/ pages ship. */
const AR_LOCALIZED_PATHS = new Set(['/work/', '/contact/', '/about/', '/ai-systems/', '/insights/', '/gtm/', '/marketing/', '/growth/', '/now/', '/stack/', '/resources/', '/privacy/', '/cv/']);

/** Prefix an internal path with the current locale segment when not EN. */
export function localizeHref(href: string, locale: UiLocale): string {
  if (locale === 'en') return href;
  // Only rewrite leading-slash relative URLs; leave absolute, hash, mailto alone.
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  // Avoid double-prefixing if the href already starts with /<locale>/.
  if (href.startsWith(`/${locale}/`) || href === `/${locale}` || href === `/${locale}/`) return href;
  // Arabic only has a subset of pages translated; link the rest to English.
  if (locale === 'ar' && !AR_LOCALIZED_PATHS.has(href)) return href;
  return `/${locale}${href}`;
}

/** Primary navigation links, with labels + hrefs already localized for the current path. */
export function getPrimaryNavLinks(pathname: string) {
  const locale = getLocaleFromPath(pathname);
  const t = getUiStrings(locale);
  const work     = { label: t.nav.work,     href: localizeHref('/work/', locale),                              minWidth: '4rem' };
  // Only EN, PL and AR have an insights index; every other locale falls back to
  // the English page (a localized /<locale>/insights/ would 404).
  const insightsHref = locale === 'pl' ? '/pl/insights/' : locale === 'ar' ? '/ar/insights/' : '/insights/';
  // The comparison hub is built for the locales that actually carry articles.
  // Everywhere else the submenu would point at a page that does not exist, so
  // Insights stays a plain link there.
  const COMPARE_LOCALES = new Set(['en', 'pl', 'de', 'es', 'it']);
  const compareHref = locale === 'en' ? '/compare/' : `/${locale}/compare/`;
  const insights = {
    label: t.nav.insights,
    href: insightsHref,
    minWidth: '4rem',
    children: COMPARE_LOCALES.has(locale)
      ? [
          { label: t.nav.allInsights, href: insightsHref },
          { label: t.nav.compare, href: compareHref },
        ]
      : undefined,
  };
  const about    = { label: t.nav.about,    href: localizeHref('/about/', locale),                             minWidth: '4rem' };
  const contact  = { label: t.nav.contact,  href: localizeHref('/contact/', locale),                           minWidth: '4rem' };

  // Arabic carries the three lenses too — native /ar/ pages exist. Labels are
  // Arabic (GTM stays an acronym); hrefs point at the localized pages.
  if (locale === 'ar') {
    return [
      work,
      { label: 'GTM',     href: '/ar/gtm/',       minWidth: '3rem' },
      { label: 'التسويق', href: '/ar/marketing/', minWidth: '5rem' },
      { label: 'النمو',   href: '/ar/growth/',    minWidth: '4rem' },
      insights,
      about,
      contact,
    ];
  }

  // The three lenses now exist for every locale (localized /<locale>/gtm|marketing|growth/),
  // so each localized bar carries them, pointing at its own pages. GTM stays an
  // acronym; JP gets native labels, the rest use the standard B2B loanwords.
  if (locale !== 'en') {
    const gtm       = { label: 'GTM',                                            href: localizeHref('/gtm/', locale),       minWidth: '3rem' };
    const marketing = { label: locale === 'jp' ? 'マーケティング' : 'Marketing', href: localizeHref('/marketing/', locale), minWidth: '5rem' };
    const growth    = { label: locale === 'jp' ? 'グロース' : 'Growth',          href: localizeHref('/growth/', locale),    minWidth: '4rem' };
    return [work, gtm, marketing, growth, insights, about, contact];
  }

  return [
    work,
    { label: 'GTM',       href: '/gtm/',       minWidth: '3rem' },
    { label: 'Marketing', href: '/marketing/', minWidth: '5rem' },
    { label: 'Growth',    href: '/growth/',    minWidth: '4rem' },
    insights,
    about,
    contact,
  ];
}
