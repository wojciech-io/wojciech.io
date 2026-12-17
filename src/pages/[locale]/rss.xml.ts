import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import { rssFeed } from '../../lib/feeds';
import { isLocalePost, localizedInsightLocales } from '../../lib/insights';

/** One feed per translated language that has articles. */
export const getStaticPaths: GetStaticPaths = () => localizedInsightLocales.map((locale) => ({ params: { locale } }));

export const GET: APIRoute = async ({ params, site }) => {
  const locale = params.locale as (typeof localizedInsightLocales)[number];
  return rssFeed(locale, await getCollection('insights', isLocalePost(locale)), site);
};
