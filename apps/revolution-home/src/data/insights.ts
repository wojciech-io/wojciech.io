/**
 * Insights for the subpage prototype. Titles, categories, dates, reading times and summaries are
 * copied from wojciech.io/insights/ as it stood on 7.12.2026. No tile carries a big number
 * (Wojtek, 7.12: numbers everywhere read as slop); head-to-head pieces set the two names instead,
 * and the featured piece shows the two scores it states as one small chart. `photo` is set only where the article is about a
 * company from cv.ts and a photo of it is already on disk (public/foto); the rest open on graphite.
 */
import type { Hue } from '../ds/tokens';

export type Cat = 'AI Systems' | 'GTM Architecture' | 'Operator Playbooks' | 'Products' | 'AI Marketing' | 'Enterprise GTM' | 'AI Agents';
export interface Post {
  slug: string; title: string; cat: Cat; date: string; min: number; dek?: string; photo?: string;
  /** a head-to-head piece: the two names, set as the tile's picture */
  vs?: [string, string];
  /** the one chart on the index: two scores the article states */
  score?: { a: [string, number]; b: [string, number]; note: string };
}

export const catHue: Record<Cat, Hue> = {
  'AI Systems': 'violet', 'AI Agents': 'violet', 'GTM Architecture': 'blue', 'Enterprise GTM': 'blue',
  'Operator Playbooks': 'orange', 'AI Marketing': 'orange', Products: 'teal',
};

/** Counts as the live filter shows them. */
export const cats: { name: 'All' | Cat; n: number }[] = [
  { name: 'All', n: 65 }, { name: 'AI Systems', n: 44 }, { name: 'GTM Architecture', n: 7 },
  { name: 'Products', n: 5 }, { name: 'Operator Playbooks', n: 4 }, { name: 'AI Marketing', n: 2 },
];

export const featured: Post = {
  slug: 'claude-fable-5-2-vs-gpt-6-astra', title: 'Claude Fable 5.2 vs GPT-6 Astra by effort level', cat: 'AI Systems', date: '10 Nov 2026', min: 6,
  dek: 'Fable 5.2 leads GPT-6 Astra 65 to 57 at Max. At Medium it scores 56 for $3.80 per index task. Compare coding, PDF work and API pricing.',
  vs: ['Claude Fable 5.2', 'GPT-6 Astra'], score: { a: ['Fable 5.2', 65], b: ['GPT-6 Astra', 57], note: 'Intelligence index at Max effort' },
};

export const latest: Post[] = [
  { slug: 'agentic-visibility-ai-agents-as-customers', title: 'Agents are becoming customers. GEO only covers the first step', cat: 'AI Agents', date: '12 Nov 2026', min: 6 },
  { slug: 'cee-b2b-saas-international-gtm', title: 'Running GTM for a CEE B2B SaaS across five markets at once', cat: 'GTM Architecture', date: '12 Nov 2026', min: 5, photo: 'sentione' },
  { slug: 'enterprise-growth-quarters-not-sprints', title: 'Growth in a company that runs on ERP: quarters, not sprints', cat: 'Enterprise GTM', date: '12 Nov 2026', min: 5, photo: 'symfonia' },
];

export const pairs = [
  { a: 'GPT-6.1 Sol', b: 'Claude Opus 5.5', what: 'quality and cost', date: '10 Nov 2026', min: 5 },
  { a: 'Grok 4.7', b: 'GPT-6.1 Sol', what: 'token price and task cost', date: '10 Nov 2026', min: 4 },
  { a: 'Claude Haiku 5.5', b: 'Grok 4.7', what: 'one point up, 15x cheaper', date: '01 Nov 2026', min: 4 },
  { a: 'Gemini 4 Carbon', b: 'Claude Opus 5.5', what: 'first place, no API', date: '01 Nov 2026', min: 5 },
  { a: 'Claude Sonnet 5.5', b: 'Claude Sonnet 5', what: 'same price, 18 points', date: '01 Oct 2026', min: 7 },
];

export const agents: Post[] = [
  { slug: 'autonomous-ai-agents-compared', title: 'What stops your agent? Five agent products compared on the part the launch posts skip', cat: 'AI Systems', date: 'Nov 2026', min: 10 },
  { slug: 'ai-content-studio-approval-workflow', title: 'I built a custom AI content studio in 3 hours. Then I tried to break it', cat: 'Products', date: 'Nov 2026', min: 14 },
  { slug: 'claude-code-vs-codex', title: 'Claude Code and Codex tie at 62. Codex gets there for 40% less per task', cat: 'AI Systems', date: 'Nov 2026', min: 7, vs: ['Claude Code', 'Codex'] },
  { slug: 'ai-cmo-claude-skills-marketing-system', title: 'An AI CMO without a plan is just a very fast intern', cat: 'AI Marketing', date: 'Oct 2026', min: 11 },
  { slug: 'claude-code-client-gtm', title: 'How I use Claude Code in client GTM work', cat: 'AI Systems', date: 'Oct 2026', min: 6 },
  { slug: 'ai-production-stack', title: 'The AI stack I actually run in production', cat: 'AI Systems', date: 'Oct 2026', min: 7 },
];

export const playbooks: Post[] = [
  { slug: 'lead-scoring-that-survives-sales', title: 'Lead scoring that survives contact with sales', cat: 'GTM Architecture', date: 'Nov 2026', min: 5, photo: 'codilime' },
  { slug: 'nordic-market-entry-unknown-brand', title: 'Selling into the Nordics when nobody there has heard of you', cat: 'Operator Playbooks', date: 'Nov 2026', min: 5, photo: 'tekhuset' },
  { slug: 'grok-bot-vs-chatgpt-work', title: 'Grok Bot vs ChatGPT Work: who can see the pipeline brief?', cat: 'AI Systems', date: 'Nov 2026', min: 6, vs: ['Grok Bot', 'ChatGPT Work'] },
  { slug: 'ai-models-october-2026-tldr', title: 'October 2026 in AI models: Gemini 4 Carbon takes first', cat: 'AI Systems', date: 'Oct 2026', min: 7 },
  { slug: 'artificial-analysis-intelligence-index-v4-3', title: 'Fable 5 scored 60 in July and 49.7 today. The index changed', cat: 'AI Systems', date: 'Sep 2026', min: 6 },
  { slug: 'openai-272k-long-context-pricing-vs-claude', title: 'Add 50,000 tokens to a GPT-6 Astra prompt and the bill more than doubles', cat: 'AI Systems', date: 'Sep 2026', min: 6 },
];

/** The article the prototype renders in full (article.html). */
export const article = latest[1];
export const prevPost = latest[2];
export const nextPost = latest[0];
