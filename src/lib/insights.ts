import type { CollectionEntry } from 'astro:content';
import type { UiLocale } from '../data/uiStrings';

export type InsightPost = CollectionEntry<'insights'>;
export type InsightLocale = 'en' | 'pl' | 'de' | 'es' | 'it' | 'dk' | 'no' | 'jp' | 'ar';

export const localizedInsightLocales = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'] as const satisfies readonly UiLocale[];

export const insightLocaleLabels: Record<InsightLocale, {
  allInsights: string;
  article: string;
  articles: string;
  bylineRole: string;
  featured: string;
  newsletter: string;
  newsletterHeading: string;
  newsletterBody: string;
  readArticle: string;
  readTimeSuffix: string;
  tldrTitle: string;
  subscribe: string;
  moreFromInsights: string;
  previous: string;
  next: string;
  authorLabel: string;
  authorBio: string;
  share: string;
  shareArticle: string;
  copyLink: string;
  linkCopied: string;
  onThisPage: string;
  comparisonsHeading: string;
  comparisonsLead: string;
  comparisonsUnit: string;
  playbooksHeading: string;
  playbooksLead: string;
  playbooksUnit: string;
  agentsHeading: string;
  agentsLead: string;
  colPair: string;
  colVerdict: string;
  colDate: string;
  showMore: string;
}> = {
  en: {
    allInsights: 'All insights',
    article: 'Article',
    articles: 'articles',
    bylineRole: 'AI-native revenue operator',
    featured: 'Featured',
    newsletter: 'Newsletter',
    newsletterHeading: 'Get the next one first.',
    newsletterBody: "When I publish a new article on AI systems, GTM architecture, or growth operating models, you'll be the first to know.",
    readArticle: 'Read article',
    readTimeSuffix: 'min read',
    tldrTitle: 'TL;DR · Key insights',
    subscribe: 'Subscribe',
    moreFromInsights: 'More from insights',
    previous: 'Previous',
    next: 'Next',
    authorLabel: 'About the author',
    authorBio: 'AI-native revenue operator. I build revenue systems for B2B SaaS and technology companies, then run them: GTM, growth and the tools behind them. I work remotely and travel to clients across Europe.',
    share: 'Share',
    shareArticle: 'Share this article',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    onThisPage: 'On this page',
    comparisonsHeading: 'Every comparison I have run',
    comparisonsLead: 'Price, independent score, and which one I would put in the loop.',
    comparisonsUnit: 'comparisons',
    playbooksHeading: 'Playbooks',
    playbooksLead: 'Longer pieces about systems rather than models.',
    playbooksUnit: 'pieces',
    agentsHeading: 'Agents and coding tools',
    agentsLead: 'What runs unattended, what it costs and what stops it.',
    colPair: 'Pair',
    colVerdict: 'What it comes down to',
    colDate: 'Date',
    showMore: 'Show more',
  },
  pl: {
    allInsights: 'Wszystkie spostrzeżenia',
    article: 'Artykuł',
    articles: 'artykuły',
    bylineRole: 'AI-native revenue operator',
    featured: 'Polecane',
    newsletter: 'Newsletter',
    newsletterHeading: 'Najpierw zdobądź następny.',
    newsletterBody: 'Kiedy opublikuję nowy artykuł na temat systemów AI, architektury GTM lub modeli operacyjnych wzrostu, dowiesz się o tym jako pierwszy.',
    readArticle: 'Przeczytaj artykuł',
    readTimeSuffix: 'min czytania',
    tldrTitle: 'TL;DR · Najważniejsze wnioski',
    subscribe: 'Subskrybuj',
    moreFromInsights: 'Więcej informacji',
    previous: 'Poprzedni',
    next: 'Następny',
    authorLabel: 'O autorze',
    authorBio: 'AI-native revenue operator. Buduję systemy sprzedaży dla firm B2B SaaS i technologicznych, a potem sam na nich pracuję: GTM, growth i narzędzia, które są do tego potrzebne. Pracuję zdalnie i jeżdżę do klientów w całej Europie.',
    share: 'Udostępnij',
    shareArticle: 'Udostępnij artykuł',
    copyLink: 'Kopiuj link',
    linkCopied: 'Link skopiowany',
    onThisPage: 'W tym artykule',
    comparisonsHeading: 'Wszystkie porównania, które przeprowadziłem',
    comparisonsLead: 'Cena, niezależny wynik i to, który wziąłbym do pętli.',
    comparisonsUnit: 'porównań',
    playbooksHeading: 'Playbooki',
    playbooksLead: 'Dłuższe teksty o systemach, nie o modelach.',
    playbooksUnit: 'tekstów',
    agentsHeading: 'Agenci i narzędzia do kodowania',
    agentsLead: 'Co działa bez nadzoru, ile kosztuje i co to zatrzymuje.',
    colPair: 'Para',
    colVerdict: 'Do czego się to sprowadza',
    colDate: 'Data',
    showMore: 'Pokaż więcej',
  },
  de: {
    allInsights: 'Alle Beiträge',
    article: 'Beitrag',
    articles: 'Beiträge',
    bylineRole: 'AI-native revenue operator',
    featured: 'Empfohlen',
    newsletter: 'Newsletter',
    newsletterHeading: 'Den nächsten zuerst lesen.',
    newsletterBody: 'Wenn ich einen neuen Beitrag über KI-Systeme, GTM-Architektur oder operative Wachstumsmodelle veröffentliche, erfahren Sie es als Erstes.',
    readArticle: 'Beitrag lesen',
    readTimeSuffix: 'Min. Lesezeit',
    tldrTitle: 'Kurzfassung · Die wichtigsten Punkte',
    subscribe: 'Abonnieren',
    moreFromInsights: 'Mehr aus den Beiträgen',
    previous: 'Zurück',
    next: 'Weiter',
    authorLabel: 'Über den Autor',
    authorBio: 'Revenue Operator, der durchgehend mit AI arbeitet. Ich baue Vertriebssysteme für B2B-SaaS- und Technologieunternehmen und arbeite dann selbst damit: GTM, Growth und die Tools dahinter. Ich arbeite remote und reise zu Kunden in ganz Europa.',
    share: 'Teilen',
    shareArticle: 'Artikel teilen',
    copyLink: 'Link kopieren',
    linkCopied: 'Link kopiert',
    onThisPage: 'Auf dieser Seite',
    comparisonsHeading: 'Jeder Vergleich, den ich gefahren habe',
    comparisonsLead: 'Preis, unabhängiger Score und welches Modell ich einsetzen würde.',
    comparisonsUnit: 'Vergleiche',
    playbooksHeading: 'Playbooks',
    playbooksLead: 'Längere Texte über Systeme statt über Modelle.',
    playbooksUnit: 'Texte',
    agentsHeading: 'Agenten und Coding-Tools',
    agentsLead: 'Was ohne Aufsicht läuft, was es kostet und was es stoppt.',
    colPair: 'Paar',
    colVerdict: 'Worauf es hinausläuft',
    colDate: 'Datum',
    showMore: 'Mehr anzeigen',
  },
  es: {
    allInsights: 'Todos los artículos',
    article: 'Artículo',
    articles: 'artículos',
    bylineRole: 'AI-native revenue operator',
    featured: 'Destacado',
    newsletter: 'Newsletter',
    newsletterHeading: 'Recibe el próximo antes que nadie.',
    newsletterBody: 'Cuando publique un artículo nuevo sobre sistemas de IA, arquitectura GTM o modelos operativos de crecimiento, serás el primero en saberlo.',
    readArticle: 'Leer artículo',
    readTimeSuffix: 'min de lectura',
    tldrTitle: 'Resumen · Lo esencial',
    subscribe: 'Suscribirse',
    moreFromInsights: 'Más artículos',
    previous: 'Anterior',
    next: 'Siguiente',
    authorLabel: 'Sobre el autor',
    authorBio: 'Revenue operator que trabaja con IA. Monto sistemas de ventas para empresas B2B SaaS y tecnológicas y luego los llevo yo mismo: GTM, growth y las herramientas que hay detrás. Trabajo en remoto y viajo a ver a clientes por toda Europa.',
    share: 'Compartir',
    shareArticle: 'Compartir artículo',
    copyLink: 'Copiar enlace',
    linkCopied: 'Enlace copiado',
    onThisPage: 'En esta página',
    comparisonsHeading: 'Todas las comparativas que he hecho',
    comparisonsLead: 'Precio, puntuación independiente y cuál pondría en el bucle.',
    comparisonsUnit: 'comparativas',
    playbooksHeading: 'Playbooks',
    playbooksLead: 'Piezas más largas sobre sistemas, no sobre modelos.',
    playbooksUnit: 'piezas',
    agentsHeading: 'Agentes y herramientas de código',
    agentsLead: 'Qué corre sin supervisión, cuánto cuesta y qué lo detiene.',
    colPair: 'Par',
    colVerdict: 'En qué se resume',
    colDate: 'Fecha',
    showMore: 'Ver más',
  },
  it: {
    allInsights: 'Tutti gli articoli',
    article: 'Articolo',
    articles: 'articoli',
    bylineRole: 'AI-native revenue operator',
    featured: 'In evidenza',
    newsletter: 'Newsletter',
    newsletterHeading: 'Ricevi il prossimo per primo.',
    newsletterBody: 'Quando pubblico un articolo nuovo su sistemi di AI, architettura GTM o modelli operativi di crescita, lo saprai per primo.',
    readArticle: 'Leggi l\'articolo',
    readTimeSuffix: 'min di lettura',
    tldrTitle: 'In breve · I punti chiave',
    subscribe: 'Iscriviti',
    moreFromInsights: 'Altri articoli',
    previous: 'Precedente',
    next: 'Successivo',
    authorLabel: 'Sull\'autore',
    authorBio: 'Revenue operator AI-native. Costruisco sistemi di vendita per aziende B2B SaaS e tecnologiche e poi ci lavoro in prima persona: GTM, growth e gli strumenti che servono. Lavoro da remoto e viaggio dai clienti in tutta Europa.',
    share: 'Condividi',
    shareArticle: 'Condividi l\'articolo',
    copyLink: 'Copia link',
    linkCopied: 'Link copiato',
    onThisPage: 'In questa pagina',
    comparisonsHeading: 'Tutti i confronti che ho fatto',
    comparisonsLead: 'Prezzo, punteggio indipendente e quale metterei nel ciclo.',
    comparisonsUnit: 'confronti',
    playbooksHeading: 'Playbook',
    playbooksLead: 'Testi più lunghi sui sistemi, non sui modelli.',
    playbooksUnit: 'testi',
    agentsHeading: 'Agenti e strumenti di coding',
    agentsLead: 'Cosa gira senza supervisione, quanto costa e cosa lo ferma.',
    colPair: 'Coppia',
    colVerdict: 'A cosa si riduce',
    colDate: 'Data',
    showMore: 'Mostra altri',
  },
  dk: {
    allInsights: 'Alle artikler',
    article: 'Artikel',
    articles: 'artikler',
    bylineRole: 'AI-native revenue operator',
    featured: 'Fremhævet',
    newsletter: 'Nyhedsbrev',
    newsletterHeading: 'Få den næste først.',
    newsletterBody: 'Når jeg udgiver en ny artikel om AI-systemer, GTM-arkitektur eller vækst i praksis, får du besked som en af de første.',
    readArticle: 'Læs artiklen',
    readTimeSuffix: 'min. læsning',
    tldrTitle: 'Kort fortalt · Det vigtigste',
    subscribe: 'Tilmeld dig',
    moreFromInsights: 'Flere artikler',
    previous: 'Forrige',
    next: 'Næste',
    authorLabel: 'Om forfatteren',
    authorBio: 'AI-native revenue operator. Jeg bygger salgssystemer for B2B SaaS- og teknologivirksomheder og arbejder derefter selv i dem: GTM, growth og værktøjerne bag. Jeg arbejder remote og rejser ud til kunder i hele Europa.',
    share: 'Del',
    shareArticle: 'Del artiklen',
    copyLink: 'Kopiér link',
    linkCopied: 'Linket er kopieret',
    onThisPage: 'På denne side',
    comparisonsHeading: 'Alle sammenligninger, jeg har lavet',
    comparisonsLead: 'Pris, uafhængig score, og hvilken model jeg selv ville bruge.',
    comparisonsUnit: 'sammenligninger',
    playbooksHeading: 'Playbooks',
    playbooksLead: 'Længere tekster om systemer, ikke om modeller.',
    playbooksUnit: 'tekster',
    agentsHeading: 'Agenter og kodeværktøjer',
    agentsLead: 'Hvad der kører uden opsyn, hvad det koster, og hvad der stopper det.',
    colPair: 'Par',
    colVerdict: 'Hvad det handler om',
    colDate: 'Dato',
    showMore: 'Vis flere',
  },
  no: {
    allInsights: 'Alle artikler',
    article: 'Artikkel',
    articles: 'artikler',
    bylineRole: 'AI-native revenue operator',
    featured: 'Fremhevet',
    newsletter: 'Nyhetsbrev',
    newsletterHeading: 'Få den neste først.',
    newsletterBody: 'Når jeg publiserer en ny artikkel om AI-systemer, GTM-arkitektur eller vekst i praksis, er du blant de første som får vite det.',
    readArticle: 'Les artikkelen',
    readTimeSuffix: 'min lesing',
    tldrTitle: 'Kort fortalt · Det viktigste',
    subscribe: 'Meld deg på',
    moreFromInsights: 'Flere artikler',
    previous: 'Forrige',
    next: 'Neste',
    authorLabel: 'Om forfatteren',
    authorBio: 'AI-native revenue operator. Jeg bygger salgssystemer for B2B SaaS- og teknologiselskaper og jobber deretter i dem selv: GTM, growth og verktøyene bak. Jeg jobber remote og reiser ut til kunder i hele Europa.',
    share: 'Del',
    shareArticle: 'Del artikkelen',
    copyLink: 'Kopier lenke',
    linkCopied: 'Lenken er kopiert',
    onThisPage: 'På denne siden',
    comparisonsHeading: 'Alle sammenligningene jeg har gjort',
    comparisonsLead: 'Pris, uavhengig score og hvilken modell jeg selv ville brukt.',
    comparisonsUnit: 'sammenligninger',
    playbooksHeading: 'Playbooks',
    playbooksLead: 'Lengre tekster om systemer, ikke om modeller.',
    playbooksUnit: 'tekster',
    agentsHeading: 'Agenter og kodeverktøy',
    agentsLead: 'Hva som kjører uten tilsyn, hva det koster og hva som stopper det.',
    colPair: 'Par',
    colVerdict: 'Hva det koker ned til',
    colDate: 'Dato',
    showMore: 'Vis flere',
  },
  jp: {
    allInsights: '記事をすべて見る',
    article: '記事',
    articles: '件の記事',
    bylineRole: 'AI-native revenue operator',
    featured: '注目',
    newsletter: 'ニュースレター',
    newsletterHeading: '次の記事をいち早く。',
    newsletterBody: 'AIシステム、GTMアーキテクチャ、グロースの運用について新しい記事を公開したら、いち早くお知らせします。',
    readArticle: '記事を読む',
    readTimeSuffix: '分で読めます',
    tldrTitle: '要点',
    subscribe: '登録する',
    moreFromInsights: 'ほかの記事',
    previous: '前へ',
    next: '次へ',
    authorLabel: '著者について',
    authorBio: 'AI-native revenue operator。B2B SaaS企業やテクノロジー企業のために売れる仕組みをつくり、運用も自分でやります。GTM、グロース、それを支えるツールまで担当します。リモートで働き、ヨーロッパ各地のお客様のもとへ伺います。',
    share: '共有',
    shareArticle: 'この記事を共有',
    copyLink: 'リンクをコピー',
    linkCopied: 'コピーしました',
    onThisPage: 'このページの内容',
    comparisonsHeading: 'これまでに行った比較',
    comparisonsLead: '価格、独立したスコア、そして自分ならどれを使うか。',
    comparisonsUnit: '件の比較',
    playbooksHeading: 'プレイブック',
    playbooksLead: 'モデルではなく、仕組みについての長めの記事です。',
    playbooksUnit: '件',
    agentsHeading: 'エージェントと開発ツール',
    agentsLead: '人が見ていなくても動くもの、その費用、止める仕組み。',
    colPair: '組み合わせ',
    colVerdict: '結論',
    colDate: '日付',
    showMore: 'もっと見る',
  },
  ar: {
    allInsights: 'كل المقالات',
    article: 'مقال',
    articles: 'مقالة',
    bylineRole: 'AI-native revenue operator',
    featured: 'مميّز',
    newsletter: 'النشرة البريدية',
    newsletterHeading: 'تريد أن تعرف أولًا؟',
    newsletterBody: 'مقالات جديدة عن أنظمة الذكاء الاصطناعي ومعمارية GTM ونماذج تشغيل النمو، تصل فور نشرها.',
    readArticle: 'اقرأ المقال',
    readTimeSuffix: 'دقيقة قراءة',
    tldrTitle: 'الخلاصة · أهم النقاط',
    subscribe: 'اشترك',
    moreFromInsights: 'مقالات أخرى',
    previous: 'السابق',
    next: 'التالي',
    authorLabel: 'عن الكاتب',
    authorBio: 'AI-native revenue operator. أبني أنظمة المبيعات لشركات B2B SaaS والشركات التقنية، ثم أديرها بنفسي: GTM والنمو والأدوات التي يقومان عليها. أعمل عن بُعد وأسافر إلى العملاء في أنحاء أوروبا.',
    share: 'مشاركة',
    shareArticle: 'شارك المقال',
    copyLink: 'انسخ الرابط',
    linkCopied: 'تم نسخ الرابط',
    onThisPage: 'في هذه الصفحة',
    comparisonsHeading: 'كل المقارنات التي أجريتها',
    comparisonsLead: 'السعر، والنتيجة المستقلة، وأيّهما أختاره للعمل.',
    comparisonsUnit: 'مقارنة',
    playbooksHeading: 'أدلة عملية',
    playbooksLead: 'مقالات أطول عن الأنظمة لا عن النماذج.',
    playbooksUnit: 'مقالة',
    agentsHeading: 'الوكلاء وأدوات البرمجة',
    agentsLead: 'ما الذي يعمل بلا إشراف، وكم يكلّف، وما الذي يوقفه.',
    colPair: 'النموذجان',
    colVerdict: 'الخلاصة',
    colDate: 'التاريخ',
    showMore: 'عرض المزيد',
  },
};

export function insightSlug(post: InsightPost) {
  return post.id.split('/').pop()?.replace(/\.mdx?$/, '') ?? post.id.replace(/\.mdx?$/, '');
}

/* The locales that have articles. An article in a locale missing here reads as
 * English, so add the locale before its first article. */
const INSIGHT_LOCALES: ReadonlySet<string> = new Set<InsightLocale>(['en', ...localizedInsightLocales]);

export function insightLocale(post: InsightPost): InsightLocale {
  const locale = post.data.locale;
  return locale && INSIGHT_LOCALES.has(locale) ? (locale as InsightLocale) : 'en';
}

export function isLocalePost(locale: InsightLocale) {
  return (post: InsightPost) => insightLocale(post) === locale && !post.data.draft;
}

export function sortInsights(a: InsightPost, b: InsightPost) {
  return Number(b.data.featured) - Number(a.data.featured)
    || b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
}

/**
 * Which localized versions of `baseSlug` actually exist. Hreflang must never
 * advertise a translation that is not published: a locale added to
 * `localizedInsightLocales` before its articles land would otherwise point
 * search engines straight at a 404.
 */
export function insightAlternateLocales(posts: InsightPost[], baseSlug: string): string[] {
  return localizedInsightLocales.filter((locale) =>
    posts.some(
      (post) =>
        post.data.locale === locale &&
        !post.data.draft &&
        (post.data.translationOf ?? insightSlug(post)) === baseSlug
    )
  );
}

/** Our codes that are not language codes, as hreflang spells them. The others go out as they are. */
const HREFLANG: Partial<Record<InsightLocale, string>> = { dk: 'da-DK', no: 'nb-NO', jp: 'ja-JP' };
const hreflang = (locale: string) => HREFLANG[locale as InsightLocale] ?? locale;

export function localizedInsightAlternates(slug: string, translatedLocales: readonly string[] = []) {
  return [
    { lang: 'x-default', href: `https://wojciech.io/insights/${slug}/` },
    { lang: 'en', href: `https://wojciech.io/insights/${slug}/` },
    ...translatedLocales.map((locale) => ({
      lang: hreflang(locale),
      href: `https://wojciech.io/${locale}/insights/${slug}/`,
    })),
  ];
}

export function localizedInsightIndexAlternates() {
  return [
    { lang: 'x-default', href: 'https://wojciech.io/insights/' },
    { lang: 'en', href: 'https://wojciech.io/insights/' },
    ...localizedInsightLocales.map((locale) => ({
      lang: hreflang(locale),
      href: `https://wojciech.io/${locale}/insights/`,
    })),
  ];
}

/** The model comparison hub, in all nine languages. In Danish, Norwegian, Japanese and Arabic it lists the English articles and says so. */
export function compareAlternates() {
  return [
    { lang: 'x-default', href: 'https://wojciech.io/compare/' },
    { lang: 'en', href: 'https://wojciech.io/compare/' },
    ...localizedInsightLocales.map((locale) => ({
      lang: hreflang(locale),
      href: `https://wojciech.io/${locale}/compare/`,
    })),
  ];
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/g;

/** Minutes to read a text. Japanese has no spaces between words, so its own characters are counted, and names, prices and code as words. */
export function readMinutes(body = '', locale: string = 'en') {
  const pace = locale === 'jp'
    ? (body.match(JAPANESE) ?? []).length / 600 + words(body.replace(JAPANESE, ' ')) / 220
    : words(body) / 220;
  return Math.max(4, Math.ceil(pace));
}

export function readTime(body = '', locale: InsightLocale = 'en') {
  return `${readMinutes(body, locale)} ${insightLocaleLabels[locale].readTimeSuffix}`;
}
