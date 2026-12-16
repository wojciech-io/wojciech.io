/**
 * Which studio scene stands on a share card. The scenes are our own 3D renders (src/assets/og-art/scene-*.webp,
 * 1800 x 630, the subject in the middle), so the card can cut them for a title on the left or on the right.
 */
export const PAGE_SCENES: Record<string, string> = {
  'cases.html': 'folders', 'gtm.html': 'lead-scoring-that-survives-sales', 'growth.html': 'enterprise-growth-quarters-not-sprints',
  'marketing.html': 'ai-cmo-claude-skills-marketing-system', 'library.html': 'books', 'stack.html': 'ai-production-stack',
  'newsletter.html': 'espresso', 'app.html': 'apps', 'insights.html': 'paper', 'insight.html': 'paper',
  'privacy.html': 'lock', 'cookies.html': 'cookie', '404.html': 'lost', 'maintenance.html': 'toolbox',
  'solutions.html': 'toolbox', 'solutions/leads-go-cold.html': 'frozen', 'solutions/ad-budget-leaks.html': 'bucket',
  'solutions/crm-is-a-mess.html': 'mess', 'solutions/nobody-trusts-the-number.html': 'numbers',
  'solutions/internal-tool.html': 'claude-code-client-gtm', 'solutions/funnel-drops.html': 'funnel',
  'work/codilime.html': 'codilime', 'work/webwave.html': 'webwave', 'work/tekhuset.html': 'tekhuset', 'work/sentione.html': 'sentione',
  'work/gi-group.html': 'gigroup', 'work/getresponse.html': 'getresponse', 'work/city-of-lodz.html': 'lodz', 'work/mbank.html': 'mbank',
  'work/marquard-media.html': 'marquard', 'work/lilla-house.html': 'lilla', 'work/moliera2.html': 'moliera2', 'work/lcdnikp.html': 'lcdnikp',
  'work/form-to-crm-handoff.html': 'handoff', 'work/ecommerce-funnel-diagnosis.html': 'funnel', 'work/multichannel-data-engine.html': 'merge',
  'work/industry-landing-pages.html': 'landing', 'work/website-migration.html': 'movebox', 'work/lifecycle-intervention-design.html': 'getresponse',
  'apps/inbound-lead-review-agent.html': 'agent', 'apps/marketing-performance-hub.html': 'dash',
  'apps/service-growth-analytics.html': 'hourglass', 'apps/team-task-board.html': 'board',
  'insights/evaluate-ai-search-visibility.html': 'magnifier', 'insights/dashboard-with-late-data.html': 'clock',
  'insights/measure-mature-cohorts.html': 'hourglass', 'insights/ai-review-before-crm-write.html': 'ai-content-studio-approval-workflow',
  'insights/keep-ownership-through-handoffs.html': 'handoff', 'insights/overlap-safe-email-audiences.html': 'getresponse',
  'insights/find-ecommerce-friction.html': 'agentic-visibility-ai-agents-as-customers',
};

/** Pages Astro builds, by path without the language. An article whose own cover exists as a scene needs no line here. */
const ASTRO_SCENES: Record<string, string> = {
  insights: 'paper', compare: 'claude-fable-5-2-vs-gpt-6-astra', now: 'calendar', resources: 'books', terms: 'lock', 'ai-systems': 'autonomous-ai-agents-compared',
  subscribe: 'espresso', cv: 'folders', 'apps/academy': 'lcdnikp', search: 'magnifier',
  'ai-adoption-framework-b2b-saas-growth-teams': 'handoff', 'astro-cloudflare-pages-portfolio-ai-workflow': 'landing',
  'b2b-crm-revenue-operations-system-guide': 'mess', 'b2b-revenue-system-design-operator-framework': 'merge',
  'b2b-saas-growth-system-icp-acquisition-retention': 'funnel', 'claude-code-vs-clay': 'toolbox',
  'cloudflare-migration-zero-trust-free-tier': 'codilime', 'crm-first-ai-adoption': 'folders',
  'enterprise-website-replatform-without-losing-pipeline': 'movebox', 'framer-to-astro-build-vs-buy-website-rebuild': 'webwave',
  'google-ads-ai-management-dashboard-guide': 'dash', 'gtm-ai-agent-four-layer-architecture-guide': 'layers',
  'gtm-tools-build-vs-buy-decision-framework': 'buildbuy', 'how-to-build-booking-engine-product-architecture': 'calendar',
  'how-to-build-gtm-ai-agent-outbound-crm': 'agent', 'how-to-build-micro-saas-with-ai-tools': 'board', 'macos-teleprompter-macbook-notch-native-app': 'apps', 'kade-local-first-link-vault': 'lock',
  'artificial-analysis-intelligence-index-v4-3': 'artificial-analysis-intelligence-index',
  'claude-haiku-5-5-vs-grok-4-7': 'claude-haiku-5-5--grok-4-7', 'claude-sonnet-5-5-vs-claude-sonnet-5': 'claude-sonnet-5-5--claude-sonnet-5',
  'gemini-4-carbon-vs-claude-opus-5-5': 'gemini-4-carbon--claude-opus-5-5', 'gpt-6-1-sol-vs-claude-opus-5-5': 'gpt-6-1-sol--claude-opus-5-5',
  'grok-4-7-vs-gpt-6-1-sol': 'grok-4-7--gpt-6-1-sol',
};

const MAKERS: [RegExp, string][] = [[/gemini/, 'gemini'], [/grok/, 'grok'], [/claude|fable|opus|sonnet|haiku|mythos/, 'claude'], [/gpt|chatgpt|openai/, 'openai']];

/** A comparison without its own cover: the two makers on one scale. */
function pairScene(slug: string): string | undefined {
  const [left, right] = slug.split('-vs-');
  if (!right) return /claude|fable|opus|sonnet|haiku/.test(slug) ? 'pair-claude-claude' : undefined;
  const maker = (s: string) => MAKERS.find(([re]) => re.test(s))?.[1] ?? 'other';
  const order = ['gemini', 'grok', 'claude', 'openai', 'other'];
  const pair = [maker(left), maker(right)].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  if (pair.includes('other')) return 'pair-other-openai';
  return pair[0] === 'grok' && pair[1] === 'claude' ? 'claude-haiku-5-5--grok-4-7' : `pair-${pair.join('-')}`;
}

/** Scene names to try for an Astro page, best first. */
export function astroScenes(path: string): string[] {
  const key = path.replace(/\/$/, '');
  const slug = key.replace(/^(insights|compare)\//, '');
  return [ASTRO_SCENES[key], ASTRO_SCENES[slug], slug, pairScene(slug), 'paper'].filter((s): s is string => Boolean(s));
}
