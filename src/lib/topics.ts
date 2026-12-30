import type { UiLocale } from '../data/uiStrings';
import { isAgentPiece } from './clusters';
import { comparisonOf } from './insightIndex';
import { insightSlug, type InsightPost } from './insights';

/**
 * What a reader comes to /insights/ for. The tabs, the line above a card and the breadcrumb of an article all use
 * these names. The frontmatter category stays as it is (analytics and old ?cat= links read it), but 46 of the 69
 * articles share one category, so it cannot sort them.
 */
export const TOPICS = ['comparisons', 'agents', 'sales', 'build'] as const;
export type Topic = (typeof TOPICS)[number];

const NAMES: Record<Topic, Record<UiLocale, string>> = {
  comparisons: { en: 'Model comparisons', pl: 'Porównania modeli', de: 'Modellvergleiche', es: 'Comparativas de modelos', it: 'Confronti tra modelli', dk: 'Modelsammenligninger', no: 'Modellsammenligninger', jp: 'モデル比較', ar: 'مقارنات النماذج' },
  agents: { en: 'AI agents', pl: 'Agenci AI', de: 'AI-Agenten', es: 'Agentes de IA', it: 'Agenti AI', dk: 'AI-agenter', no: 'AI-agenter', jp: 'AIエージェント', ar: 'وكلاء الذكاء الاصطناعي' },
  sales: { en: 'Sales and CRM', pl: 'Sprzedaż i CRM', de: 'Vertrieb und CRM', es: 'Ventas y CRM', it: 'Vendite e CRM', dk: 'Salg og CRM', no: 'Salg og CRM', jp: '営業とCRM', ar: 'المبيعات وCRM' },
  build: { en: 'Websites and apps', pl: 'Strony i aplikacje', de: 'Websites und Apps', es: 'Webs y apps', it: 'Siti e app', dk: 'Websites og apps', no: 'Nettsteder og apper', jp: 'サイトとアプリ', ar: 'المواقع والتطبيقات' },
};
export const topicName = (topic: Topic, locale: UiLocale): string => NAMES[topic][locale];

const BY_CATEGORY: Record<string, Topic> = { 'GTM Architecture': 'sales', 'AI Marketing': 'sales', Products: 'build' };

/** Articles whose category does not say what they are about. A misspelled slug fails in `topics.test.ts`. */
export const TOPIC_BY_SLUG: Readonly<Record<string, Topic>> = {
  'ai-models-october-2026-tldr': 'comparisons',
  'artificial-analysis-intelligence-index-v4-3': 'comparisons',
  'openai-272k-long-context-pricing-vs-claude': 'comparisons',
  'grok-bot-vs-chatgpt-work': 'agents',
  'claude-duet-consent-boundary': 'agents',
  '2027-predictions': 'agents',
  '2027-predictions-cars': 'agents',
  '2027-predictions-culture': 'agents',
  '2027-predictions-health': 'agents',
  '2027-predictions-home': 'agents',
  '2027-predictions-kids': 'agents',
  '2027-predictions-money': 'agents',
  '2027-predictions-defence': 'agents',
  '2027-predictions-politics': 'agents',
  '2027-predictions-shopping': 'agents',
  '2027-predictions-software': 'agents',
  '2027-predictions-work': 'agents',
  'ai-adoption-framework-b2b-saas-growth-teams': 'sales',
  'enterprise-website-replatform-without-losing-pipeline': 'sales',
  'gtm-tools-build-vs-buy-decision-framework': 'sales',
  'nordic-market-entry-unknown-brand': 'sales',
  'astro-cloudflare-pages-portfolio-ai-workflow': 'build',
  'cloudflare-migration-zero-trust-free-tier': 'build',
  'framer-to-astro-build-vs-buy-website-rebuild': 'build',
  'google-ads-ai-management-dashboard-guide': 'build',
  'saas-tool-costs-ledger-growth-dashboard': 'build',
  'wordpress-to-astro-workers-visual-editor': 'build',
};

/** Every topic an article belongs to, the main one first. */
export function topicsOf(post: InsightPost): Topic[] {
  const found = [
    isAgentPiece(post) && 'agents',
    comparisonOf(post) && 'comparisons',
    TOPIC_BY_SLUG[insightSlug(post)],
    BY_CATEGORY[post.data.category ?? ''],
  ].filter((t): t is Topic => Boolean(t));
  return [...new Set(found)];
}
