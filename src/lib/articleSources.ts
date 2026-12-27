// The list of sources under an article, from its `sources:` frontmatter. scripts/check-sources.mjs reads the same
// field to see whether a page still says what we quote; this is the half a reader sees. `claim` and `quote` are notes
// for that check, in whatever language they were written in, so the page shows who published the source and where.
import type { InsightPost } from './insights';

export interface ArticleSource {
  who: string;
  /** Address without the protocol, as a reader would recognise it. */
  what: string;
  url: string;
  /** Day of the archived copy, when the link goes to one. */
  copied?: Date;
}

const PUBLISHERS: Record<string, string> = {
  'openai.com': 'OpenAI', 'chatgpt.com': 'OpenAI',
  'claude.com': 'Anthropic', 'anthropic.com': 'Anthropic',
  'artificialanalysis.ai': 'Artificial Analysis',
  'google.dev': 'Google', 'google.com': 'Google',
  'x.ai': 'xAI', 'grok.com': 'xAI',
  'deepseek.com': 'DeepSeek', 'meta.com': 'Meta', 'cloudflare.com': 'Cloudflare',
  'venturebeat.com': 'VentureBeat', 'arcprize.org': 'ARC Prize', 'hercules.app': 'Hercules',
  'modelcontextprotocol.io': 'Model Context Protocol',
  'web.dev': 'Google', 'hubspot.com': 'HubSpot', 'stripe.com': 'Stripe', 'clay.com': 'Clay', 'apollo.io': 'Apollo',
  'ngrok.com': 'ngrok', 'sentry.io': 'Sentry',
  'github.com': 'GitHub', 'linkedin.com': 'LinkedIn', 'youtube.com': 'YouTube',
};

const publisher = (host: string) =>
  Object.entries(PUBLISHERS).find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] ?? host;

const ARCHIVED = /^https:\/\/web\.archive\.org\/web\/(\d{4})(\d{2})(\d{2})\d*(?:id_)?\/(.+)$/;

/** Each page once, in the order the article cites them, at the address meant for people. */
export function articleSources(post: Pick<InsightPost, 'data'>): ArticleSource[] {
  const out = new Map<string, ArticleSource>();
  for (const { url: cited } of post.data.sources ?? []) {
    const copy = ARCHIVED.exec(cited);
    // The checker reads the plain-text twin of a documentation page (`.md`) and the raw archive copy (`id_`).
    // An archived twin keeps its ending: nobody promised that the page itself was archived on the same day.
    const url = copy ? cited.replace(/^(https:\/\/web\.archive\.org\/web\/\d+)id_\//, '$1/') : cited.replace(/\.md(?:\.txt)?$/, '');
    const page = new URL(copy ? copy[4] : url);
    const host = page.hostname.replace(/^www\./, '');
    out.set(url, {
      who: publisher(host),
      what: `${host}${page.pathname.replace(/\/$/, '')}`,
      url,
      ...(copy ? { copied: new Date(`${copy[1]}-${copy[2]}-${copy[3]}T00:00:00Z`) } : {}),
    });
  }
  return [...out.values()];
}

/** The same list for the article's structured data. */
export const sourceCitations = (post: Pick<InsightPost, 'data'>) =>
  articleSources(post).map(({ who, what, url }) => ({ '@type': 'CreativeWork', name: `${who}: ${what}`, url }));
