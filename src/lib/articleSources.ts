// The list of sources under an article, from its `sources:` frontmatter. scripts/check-sources.mjs reads the same
// field to see whether a page still says what we quote; this is the half a reader sees. `claim` and `quote` are notes
// for that check, in whatever language they were written in, so the page shows who published the source and where.
import { MAKER_MARK } from '../data/model-marks';
import { PUBLISHER_MARK } from '../data/publisher-marks';
import type { InsightPost } from './insights';

export interface ArticleSource {
  who: string;
  /** The page's name as a reader would say it: "Pricing", "Claude Opus 5.6". Always English, like the pages. */
  what: string;
  /** `what` was written for this article, in its language. */
  own?: true;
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
  'mbank.pl': 'mBank', 'bik.pl': 'BIK', 'cbos.pl': 'CBOS', 'uke.gov.pl': 'UKE', 'idc.com': 'IDC',
  'ec.europa.eu': 'European Commission', 'spidersweb.pl': 'Spider\u2019s Web', 'biometricupdate.com': 'Biometric Update',
  'newsroom-deezer.com': 'Deezer', 'zrsa.pl': 'ZRSA',
  'microsoft.com': 'Microsoft', 'ramp.com': 'Ramp', 'vertice.one': 'Vertice', 'zylo.com': 'Zylo', 'ciodive.com': 'CIO Dive',
  'ibtimes.co.uk': 'International Business Times', 'gramwzielone.pl': 'Gramwzielone', 'globenergia.pl': 'GLOBEnergia',
  'x.com': 'X', 'substack.com': 'Substack', 'pacjent.gov.pl': 'Pacjent.gov.pl', 'tabletowo.pl': 'Tabletowo', 'macrumors.com': 'MacRumors',
  'ppc.land': 'PPC Land', 'telepolis.pl': 'Telepolis', 'xyz.pl': 'XYZ', 'just-food.com': 'Just Food', 'otodom.pl': 'Otodom',
  'bezprawnik.pl': 'Bezprawnik', 'brusselssignal.eu': 'Brussels Signal', 'stat.gov.pl': 'GUS', 'fm-magazine.com': 'FM magazine',
  'computing.co.uk': 'Computing', 'digiday.com': 'Digiday', 'imagazine.pl': 'iMagazine', 'acea.auto': 'ACEA',
  'autocentrum.pl': 'AutoCentrum', 'blik.com': 'BLIK', 'instalki.pl': 'Instalki.pl', 'ecb.europa.eu': 'ECB',
  'github.com': 'GitHub', 'linkedin.com': 'LinkedIn', 'youtube.com': 'YouTube',
};

const publisher = (host: string) =>
  Object.entries(PUBLISHERS).find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] ?? host;

/** Names the address does not give away. Without the ending slash; the longest key that the address ends with wins. */
const PAGE_NAMES: Record<string, string> = {
  'about-claude/models/overview': 'Models overview',
  'release-notes/overview': 'Release notes', 'docs/release-notes': 'Release notes',
  'fable-5-2/overview': 'Claude Fable 5.2', 'opus-5-5/overview': 'Claude Opus 5.5', 'sonnet-5-5/overview': 'Claude Sonnet 5.5',
  'anthropic.com/glasswing': 'Project Glasswing',
  'anthropic.com/claude-fable-and-mythos-5-2': 'Claude Fable and Mythos 5.2',
  'claude.com/blog/claude-duet': 'Claude Duet announcement',
  'claude.com/resources/articles/claude-duet-safety-privacy-and-security': 'Claude Duet: safety and privacy',
  'claude.com/resources/articles/claude-duet-waitlist-lifted': 'Claude Duet: waitlist lifted',
  'code.claude.com/docs/en/mcp': 'MCP in Claude Code', 'code.claude.com/docs/en/memory': 'Memory in Claude Code',
  'code.claude.com/docs/en/skills': 'Skills in Claude Code',
  'articles/artificial-analysis-intelligence-index-v4-3': 'Intelligence Index v4.3',
  'leaderboards/models': 'Model leaderboard', 'methodology/coding-agents-benchmarking': 'How coding agents are tested',
  'methodology/intelligence-benchmarking': 'How intelligence is tested',
  'coding-agents/comparisons/claude-code-vs-codex': 'Claude Code vs Codex',
  'arcprize.org/results/anthropic-claude-fable-5-2': 'Results: Claude Fable 5.2', 'arcprize.org/results/openai-gpt-6-astra': 'Results: GPT-6 Astra',
  'blog.cloudflare.com/monetization-gateway-beta': 'Monetization Gateway', 'blog.cloudflare.com/wallets': 'Wallets',
  'waf/managed-rules': 'WAF managed rules', 'cloudflare.com/plans/zero-trust-services': 'Zero Trust plans',
  'oauth/multi-user-authentication': 'Google Ads API sign-in', 'openid-connect/openid-connect': 'OpenID Connect',
  'crawling-indexing/site-move-with-url-changes': 'Moving a site', 'international/localized-versions': 'Localized versions of a page',
  'support.google.com/analytics/answer/11198161': 'Analytics Help', 'support.google.com/google-ads/answer/2544985': 'Google Ads Help',
  'developers.hubspot.com/ai-tools/mcp': 'HubSpot MCP server',
  'managing-protected-branches/about-protected-branches': 'Protected branches',
  'payments/mobilepay': 'MobilePay', 'key-terms/dsn-explainer': 'What a DSN is',
  'docs.x.ai/grok-bot/faq': 'Grok Bot FAQ', 'docs.x.ai/developers/tools/x-search': 'X Search tool',
  'openai.com/index/gpt-6-astra': 'GPT-6 Astra announcement', 'x.ai/news/grok-4-7': 'Grok 4.7 announcement',
  'x.ai/news/introducing-grok-bot': 'Introducing Grok Bot', 'x.ai/news/grok-bot-sales': 'Grok Bot for sales',
  'github.com/paperclipai/paperclip': 'paperclip', 'github.com/wojciechluszczynski/operator-cmo': 'operator-cmo',
  'articles/11487775-connectors-in-chatgpt': 'Connectors in ChatGPT', 'enterprise/chatgpt-slack-and-teams': 'ChatGPT in Slack and Teams',
  'articles/17631495-get-started-with-claude-duet': 'Get started with Claude Duet',
  'modelcontextprotocol.io/registry/about': 'About the MCP Registry',
  'pricing-limits/free-plan-limits': 'Free plan limits',
  'venturebeat.com/technology/google-unveils-gemini-4-carbon-retaking-the-worlds-no-1-spot-on-updated-harder-benchmarks-but-access-is-limited': 'Google unveils Gemini 4 Carbon',
  'posts/ignacioprietom_i-could-not-afford-a-cmo-so-i-built-one-share-7497741014326009857-7mlJ': 'I could not afford a CMO, so I built one',
  'youtube.com/watch': 'Video',
  'connectors/cloudflare-tunnel': 'Cloudflare Tunnel', 'models/muse-spark': 'Muse Spark', 'x.ai/news/data-bot': 'Data Bot',
  'models/claude-4-5-haiku-reasoning': 'Claude Haiku 4.5', 'grok-bot/skills-routines-and-automations': 'Skills, routines and automations',
  'about-claude/pricing#long-context-pricing': 'Long context pricing',
};
/** The marks we have drawn. Everyone else gets the first letter of the name. */
const MARKS: Record<string, string> = { ...PUBLISHER_MARK, Anthropic: MAKER_MARK.anthropic, OpenAI: MAKER_MARK.openai, xAI: MAKER_MARK.xai, Meta: MAKER_MARK.meta, DeepSeek: MAKER_MARK.deepseek };

const NAMED = Object.entries(PAGE_NAMES).sort(([a], [b]) => b.length - a.length);
const CASE: Record<string, string> = { gpt: 'GPT', api: 'API', faq: 'FAQ', mcp: 'MCP', waf: 'WAF', ddos: 'DDoS', chatgpt: 'ChatGPT', x: 'X', claude: 'Claude', opus: 'Opus', sonnet: 'Sonnet', haiku: 'Haiku', fable: 'Fable', mythos: 'Mythos', duet: 'Duet', gemini: 'Gemini', grok: 'Grok', sol: 'Sol', luna: 'Luna', terra: 'Terra', astra: 'Astra', flash: 'Flash', carbon: 'Carbon', cloudflare: 'Cloudflare', whats: 'What\u2019s', new: 'new' };

/** "whats-new-opus-5-6" reads "What's new Opus 5.6"; a page with a name of its own above keeps that. */
function pageName(host: string, path: string): string {
  const address = `${host}${path}`;
  const named = NAMED.find(([end]) => address === end || address.endsWith(`/${end}`));
  if (named) return named[1];
  const last = path.split('/').filter(Boolean).at(-1);
  if (!last) return host;
  const words = last.replace(/[-_]+/g, ' ').replace(/\b(\d) (?=\d\b)/g, '$1.').split(' ').map((w) => CASE[w] ?? w).join(' ').replace(/^GPT (?=\d)|(?<= )GPT (?=\d)/g, 'GPT-').replace(/^(What\u2019s new) /, '$1 in ');
  return words[0].toUpperCase() + words.slice(1);
}

const ARCHIVED = /^https:\/\/web\.archive\.org\/web\/(\d{4})(\d{2})(\d{2})\d*(?:id_)?\/(.+)$/;

/** Each page once, in the order the article cites them, at the address meant for people. */
export function articleSources(post: Pick<InsightPost, 'data'>): ArticleSource[] {
  const out = new Map<string, ArticleSource>();
  for (const { url: cited, title } of post.data.sources ?? []) {
    const copy = ARCHIVED.exec(cited);
    // The checker reads the plain-text twin of a documentation page (`.md`) and the raw archive copy (`id_`).
    // An archived twin keeps its ending: nobody promised that the page itself was archived on the same day.
    const url = copy ? cited.replace(/^(https:\/\/web\.archive\.org\/web\/\d+)id_\//, '$1/') : cited.replace(/\.md(?:\.txt)?$/, '');
    const page = new URL(copy ? copy[4] : url);
    const host = page.hostname.replace(/^www\./, '');
    out.set(url, {
      who: publisher(host),
      what: title ?? pageName(host, page.pathname.replace(/\/$/, '').replace(/\.md$/, '') + page.hash),
      ...(title ? { own: true as const } : {}),
      url,
      ...(copy ? { copied: new Date(`${copy[1]}-${copy[2]}-${copy[3]}T00:00:00Z`) } : {}),
    });
  }
  return [...out.values()];
}

/** What stands on the key of a publisher without a mark: a short name as it is, else its first letter. */
export const initials = (who: string) => (/^[A-Z0-9]{2,4}$/.test(who) ? who : who === 'European Commission' ? 'EU' : who[0].toUpperCase());

/** One entry for each publisher, in the order they first appear, with all of its pages. */
export function sourcesByPublisher(post: Pick<InsightPost, 'data'>): { who: string; mark?: string; pages: ArticleSource[] }[] {
  const groups = new Map<string, ArticleSource[]>();
  for (const s of articleSources(post)) groups.set(s.who, [...(groups.get(s.who) ?? []), s]);
  return [...groups].map(([who, pages]) => ({ who, mark: MARKS[who], pages }));
}

/** The same list for the article's structured data. */
export const sourceCitations = (post: Pick<InsightPost, 'data'>) =>
  articleSources(post).map(({ who, what, url }) => ({ '@type': 'CreativeWork', name: `${who}: ${what}`, url }));
