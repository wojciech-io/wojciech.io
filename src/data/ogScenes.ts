/**
 * Which picture stands on a share card: src/assets/og-art/scene-<name>.webp, 600 x 630, drawn in the language of the
 * article covers. An article uses the scene of its own slug, so only pages that are not articles need a line here.
 */
export const PAGE_SCENES: Record<string, string> = {
  'cases.html': 'cases', 'gtm.html': 'gtm', 'growth.html': 'growth', 'marketing.html': 'marketing', 'library.html': 'library', 'stack.html': 'tools',
  'newsletter.html': 'espresso', 'app.html': 'apps', 'insights.html': 'insights', 'insight.html': 'insights',
  'privacy.html': 'privacy', 'cookies.html': 'cookies', '404.html': 'lost', 'maintenance.html': 'maintenance',
  'solutions.html': 'solutions', 'solutions/leads-go-cold.html': 'leads-go-cold', 'solutions/ad-budget-leaks.html': 'ad-budget-leaks',
  'solutions/crm-is-a-mess.html': 'crm-is-a-mess', 'solutions/nobody-trusts-the-number.html': 'nobody-trusts-the-number',
  'solutions/internal-tool.html': 'task-board', 'solutions/funnel-drops.html': 'funnel-drops',
  'work/codilime.html': 'codilime', 'work/webwave.html': 'webwave', 'work/tekhuset.html': 'tekhuset', 'work/sentione.html': 'sentione',
  'work/gi-group.html': 'gigroup', 'work/getresponse.html': 'getresponse', 'work/city-of-lodz.html': 'lodz', 'work/mbank.html': 'mbank',
  'work/marquard-media.html': 'marquard', 'work/lilla-house.html': 'lilla', 'work/moliera2.html': 'moliera2', 'work/lcdnikp.html': 'lcdnikp',
  'work/form-to-crm-handoff.html': 'form-to-crm-handoff', 'work/ecommerce-funnel-diagnosis.html': 'friction', 'work/multichannel-data-engine.html': 'multichannel-data-engine',
  'work/industry-landing-pages.html': 'industry-landing-pages', 'work/website-migration.html': 'website-migration', 'work/saas-website-rebuild.html': 'saas-website-rebuild', 'work/tool-cost-ledger.html': 'tool-cost-ledger',
  'work/lifecycle-intervention-design.html': 'lifecycle',
  'apps/vetta.html': 'lead-review-agent', 'apps/unisono.html': 'performance-hub',
  'apps/eligo.html': 'growth-analytics', 'apps/tack.html': 'task-board',
  'insights/evaluate-ai-search-visibility.html': 'ai-search', 'insights/dashboard-with-late-data.html': 'late-data',
  'insights/measure-mature-cohorts.html': 'cohorts', 'insights/ai-review-before-crm-write.html': 'crm-write',
  'insights/keep-ownership-through-handoffs.html': 'handoff', 'insights/overlap-safe-email-audiences.html': 'audiences',
  'insights/find-ecommerce-friction.html': 'friction',
};

/** The words on the picture of AI Espresso. They are set per card, never baked into the picture (DESIGN.md, 22.12.2026). */
export const ESPRESSO_NOTE: Record<string, { big: string; small: string[] }> = Object.fromEntries(Object.entries({
  en: ['stories', 'a day'], pl: ['newsy', 'dziennie'], de: ['News', 'am Tag'], es: ['noticias', 'al día'], it: ['notizie', 'al giorno'],
  dk: ['nyheder', 'om dagen'], no: ['nyheter', 'om dagen'], jp: ['本のニュース', '毎朝'], ar: ['أخبار', 'كل يوم'],
}).map(([lang, small]) => [lang, { big: '3', small }]));

/** Pages Astro builds, by path without the language. */
const ASTRO_SCENES: Record<string, string> = {
  insights: 'insights', compare: 'compare', now: 'now', resources: 'library', terms: 'terms', 'ai-systems': 'autonomous-ai-agents-compared',
  cv: 'cv', 'apps/lekto': 'academy', search: 'search',
};

const MAKERS: [RegExp, string][] = [[/gemini/, 'gemini'], [/grok/, 'grok'], [/claude|fable|opus|sonnet|haiku|mythos/, 'claude'], [/gpt|chatgpt|openai/, 'openai']];

/** A comparison that is not an article: the marks of the two makers. */
function pairScene(slug: string): string | undefined {
  const [left, right] = slug.split('-vs-');
  if (!right) return /claude|fable|opus|sonnet|haiku/.test(slug) ? 'pair-claude-claude' : undefined;
  const maker = (s: string) => MAKERS.find(([re]) => re.test(s))?.[1] ?? 'other';
  const order = ['gemini', 'grok', 'claude', 'openai', 'other'];
  const pair = [maker(left), maker(right)].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return pair.includes('other') ? 'pair-other-openai' : `pair-${pair.join('-')}`;
}

/** Scene names to try for an Astro page, best first. */
export function astroScenes(path: string): string[] {
  // the card of /now/ has a name per language (pl-now), its picture is the same
  const key = path.replace(/\/$/, '').replace(/^[a-z]{2}-(?=now$)/, '');
  const slug = key.replace(/^(insights|compare)\//, '');
  return [ASTRO_SCENES[key], slug, pairScene(slug), 'insights'].filter((s): s is string => Boolean(s));
}
