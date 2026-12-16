import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { isLocalePost } from '../lib/insights';
import { SITE } from '../data/site';

/** humansfile.org. Built with the site, so the links come from site.ts and the dates and counts cannot go stale. */
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL(SITE.url)).origin;
  const articles = (await getCollection('insights', isLocalePost('en'))).length;
  const row = (label: string, value: string) => `  ${`${label}:`.padEnd(12)}${value}`;

  const body = `/* HUMAN */

${[
    row('Name', SITE.nameDisplay),
    row('Does', 'builds revenue systems for B2B teams, then runs them'),
    row('Based in', 'Berlin, from Poland'),
    row('Speaks', 'Polish, English'),
    row('Since', '20 years in marketing, 10 of them in B2B SaaS'),
    row('Say hi', SITE.email),
  ].join('\n')}

/* ELSEWHERE */

${[
    row('LinkedIn', SITE.linkedin),
    row('GitHub', SITE.github),
    row('X', SITE.twitter.replace('twitter.com', 'x.com')),
    row('Substack', SITE.substack),
    row('Spotify', `${SITE.spotify} (in Polish)`),
  ].join('\n')}

/* READ AND LISTEN */

${[
    row('Articles', `${origin}/insights/ (${articles} and counting)`),
    row('RSS', `${origin}/rss.xml`),
    row('Newsletter', `${SITE.subscribeUrl}/`),
    row('Now', `${origin}/now/`),
  ].join('\n')}

/* SITE */

${[
    row('Updated', new Date().toISOString().slice(0, 10)),
    row('Languages', 'English, Polish, German, Spanish, Italian, Danish, Norwegian, Japanese, Arabic'),
    row('Built with', 'Astro, React, TypeScript, Tailwind CSS, MDX'),
    row('Runs on', 'Cloudflare'),
    row('Helped by', 'Claude Code'),
    row('Templates', 'none'),
  ].join('\n')}

/* ROBOTS */

${[
    row('Crawlers', `${origin}/robots.txt`),
    row('AI', `${origin}/llms.txt`),
  ].join('\n')}
`;

  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
