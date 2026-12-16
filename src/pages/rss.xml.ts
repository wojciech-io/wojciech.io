import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { rssFeed } from '../lib/feeds';
import { isLocalePost } from '../lib/insights';

/** The English feed. The other languages: [locale]/rss.xml.ts. */
export const GET: APIRoute = async ({ site }) => rssFeed('en', await getCollection('insights', isLocalePost('en')), site);
