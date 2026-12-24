/** Where the RSS feed of each language lives. No Astro imports: the React pages use this file in the browser. */
export const FEED_PATHS = { en: '/rss.xml', pl: '/pl/rss.xml', de: '/de/rss.xml', es: '/es/rss.xml', it: '/it/rss.xml', dk: '/dk/rss.xml', no: '/no/rss.xml', jp: '/jp/rss.xml', ar: '/ar/rss.xml' } as const;

/** The feed a page in this language points to. Languages without articles get the English one. */
export const feedPath = (locale?: string | null): string => (locale && Object.hasOwn(FEED_PATHS, locale) ? FEED_PATHS[locale as keyof typeof FEED_PATHS] : FEED_PATHS.en);
