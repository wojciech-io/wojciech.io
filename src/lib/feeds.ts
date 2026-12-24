import { escapeXml } from '../utils/xml';
import { FEED_PATHS } from './feedPaths';
import { insightSlug, type InsightLocale, type InsightPost } from './insights';

/**
 * One RSS feed per language that has articles: /rss.xml, /pl/rss.xml, /de/rss.xml, /es/rss.xml, /it/rss.xml, /dk/rss.xml, /no/rss.xml, /jp/rss.xml, /ar/rss.xml.
 *
 * Opened in a browser the feed is a readable page: /feed/view.css styles the XML and /feed/view.js turns it into
 * a list with links. Not XSLT, because browsers are removing it. Feed readers ignore both.
 */
export const FEEDS: Record<InsightLocale, { path: string; language: string; title: string; description: string; author: string }> = {
  en: {
    path: FEED_PATHS.en, language: 'en', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · Insights',
    description: 'GTM, CRM data and AI adoption in B2B companies. New articles as they are published.',
  },
  pl: {
    path: FEED_PATHS.pl, language: 'pl', author: 'Wojciech Łuszczyński',
    title: 'Wojciech Łuszczyński · Artykuły',
    description: 'GTM, dane w CRM i wdrażanie AI w firmach B2B. Nowe artykuły od razu po publikacji.',
  },
  de: {
    path: FEED_PATHS.de, language: 'de', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · Artikel',
    description: 'GTM, CRM-Daten und KI im Alltag von B2B-Unternehmen. Neue Artikel, sobald sie erscheinen.',
  },
  es: {
    path: FEED_PATHS.es, language: 'es', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · Artículos',
    description: 'GTM, datos del CRM e IA en empresas B2B. Los artículos nuevos, en cuanto se publican.',
  },
  it: {
    path: FEED_PATHS.it, language: 'it', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · Articoli',
    description: 'GTM, dati del CRM e AI nelle aziende B2B. I nuovi articoli, appena escono.',
  },
  dk: {
    path: FEED_PATHS.dk, language: 'da', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · Artikler',
    description: 'GTM, CRM-data og AI i B2B-virksomheder. Nye artikler, så snart de udkommer.',
  },
  no: {
    path: FEED_PATHS.no, language: 'nb', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · Artikler',
    description: 'GTM, CRM-data og AI i B2B-selskaper. Nye artikler så snart de er ute.',
  },
  jp: {
    path: FEED_PATHS.jp, language: 'ja', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · 記事',
    description: 'B2B企業のGTM、CRMデータ、AI活用について。新しい記事を公開後すぐにお届けします。',
  },
  ar: {
    path: FEED_PATHS.ar, language: 'ar', author: 'Wojciech Luszczynski',
    title: 'Wojciech Luszczynski · المقالات',
    description: 'GTM وبيانات CRM والذكاء الاصطناعي في شركات B2B. المقالات الجديدة فور نشرها.',
  },
};

/** Feeds are always newest first. The site's own lists put featured articles on top, a reader must not see that. */
export const newestFirst = (a: InsightPost, b: InsightPost) =>
  b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || a.id.localeCompare(b.id);

const MIME: Record<string, string> = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', avif: 'image/avif' };

export function rssFeed(locale: InsightLocale, posts: InsightPost[], site?: URL): Response {
  const origin = site ?? new URL('https://wojciech.io/');
  const abs = (path: string) => escapeXml(new URL(path, origin).href);
  const feed = FEEDS[locale];
  const base = locale === 'en' ? '/insights/' : `/${locale}/insights/`;
  const sorted = [...posts].sort(newestFirst);
  const built = Math.max(0, ...sorted.map((p) => (p.data.updatedAt ?? p.data.publishedAt).getTime()));

  const items = sorted.map((post) => {
    const url = abs(`${base}${insightSlug(post)}/`);
    const cover = post.data.coverImage ?? post.data.ogImage ?? `/og/${insightSlug(post)}.png`;
    const type = MIME[cover.split('.').pop()?.toLowerCase() ?? ''];
    const categories = [...new Set([...(post.data.category ? [post.data.category] : []), ...post.data.tags])];
    return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${post.data.publishedAt.toUTCString()}</pubDate>
      <dc:creator>${escapeXml(feed.author)}</dc:creator>
      <description>${escapeXml(post.data.description)}</description>
      <media:content url="${abs(cover)}" medium="image"${type ? ` type="${type}"` : ''} />
${categories.map((c) => `      <category>${escapeXml(c)}</category>`).join('\n')}
    </item>`;
  }).join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/css" href="/feed/view.css"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(feed.title)}</title>
    <link>${abs(base)}</link>
    <description>${escapeXml(feed.description)}</description>
    <language>${feed.language}</language>
    <atom:link href="${abs(feed.path)}" rel="self" type="application/rss+xml" />
    <image>
      <url>${abs('/favicon-192x192.png')}</url>
      <title>${escapeXml(feed.title)}</title>
      <link>${abs(base)}</link>
    </image>
    <lastBuildDate>${new Date(built).toUTCString()}</lastBuildDate>
    <ttl>720</ttl>
${items}
  </channel>
  <script xmlns="http://www.w3.org/1999/xhtml" src="/feed/view.js"></script>
</rss>
`,
    { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } },
  );
}
