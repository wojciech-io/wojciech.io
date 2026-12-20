// Where the issue's news comes from: what the makers themselves publish, and a
// few people who test it. The list is short on purpose: one run on Cloudflare's
// free plan may make 50 requests, and the articles, the model and the mail
// need their share.

export interface SourceFeed {
  /** The name a reader sees under the story. */
  label: string;
  url: string;
  kind?: 'feed' | 'anthropic-news' | 'youtube';
  /** Hosts its articles may live on, besides the feed's own. */
  hosts?: string[];
}

const yt = (label: string, id: string): SourceFeed => ({ label, url: `https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, kind: 'youtube' });

export const SOURCES: SourceFeed[] = [
  { label: 'OpenAI', url: 'https://openai.com/news/rss.xml' },
  { label: 'Anthropic', url: 'https://www.anthropic.com/news', kind: 'anthropic-news' },
  { label: 'Claude', url: 'https://claude.com/blog/rss.xml' },
  { label: 'Google', url: 'https://blog.google/technology/ai/rss/' },
  { label: 'Mistral', url: 'https://mistral.ai/rss.xml' },
  { label: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml' },
  { label: 'GitHub', url: 'https://blog.github.com/changelog/feed/' },
  { label: 'Cursor', url: 'https://cursor.com/changelog/rss.xml' },
  { label: 'Vercel', url: 'https://vercel.com/atom' },
  { label: 'Cloudflare', url: 'https://blog.cloudflare.com/rss/' },
  { label: 'Microsoft', url: 'https://www.microsoft.com/en-us/microsoft-copilot/blog/copilot-studio/rss' },
  { label: 'Salesforce', url: 'https://www.salesforce.com/blog/feed/' },
  { label: 'HubSpot', url: 'https://blog.hubspot.com/marketing/rss.xml' },
  { label: 'Intercom', url: 'https://www.intercom.com/blog/feed/' },
  { label: 'Databricks', url: 'https://www.databricks.com/feed' },
  { label: 'n8n', url: 'https://blog.n8n.io/rss/' },
  { label: 'Zapier', url: 'https://zapier.com/blog/feeds/latest/' },
  { label: 'Clay', url: 'https://www.clay.com/blog/rss.xml' },
  { label: 'Simon Willison', url: 'https://simonwillison.net/atom/everything/' },
  { label: 'Latent Space', url: 'https://www.latent.space/feed' },
  { label: 'Pragmatic Engineer', url: 'https://blog.pragmaticengineer.com/feed/', hosts: ['newsletter.pragmaticengineer.com'] },
  yt('OpenAI', 'UCXZCJLdBC09xxGZ6gcdrc6A'),
  yt('Anthropic', 'UCrDwWp7EBBv4NwvScIpBDOA'),
  yt('Google for Developers', 'UC_x5XG1OV2P6uZZ5FSM9Ttw'),
  yt('Y Combinator', 'UCcefcZRL2oaA_uBNeo5UOWg'),
  yt('a16z', 'UC9cn0TuPq4dnbTY-CBsm8XA'),
];
