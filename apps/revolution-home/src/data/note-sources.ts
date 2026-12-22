/** Where a reader can check the method of a short note: publisher, title of the page, address. Names stay in English in every language. */
export const NOTE_SOURCES: Record<string, readonly (readonly [publisher: string, title: string, url: string])[]> = {
  'insights/ai-review-before-crm-write': [
    ['OWASP', 'LLM06:2025 Excessive Agency', 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/'],
    ['Stripe', 'Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'],
  ],
  'insights/dashboard-with-late-data': [
    ['dbt', 'Source freshness', 'https://docs.getdbt.com/docs/deploy/source-freshness'],
    ['Google Analytics', 'Data freshness', 'https://support.google.com/analytics/answer/11198161'],
  ],
  'insights/evaluate-ai-search-visibility': [
    ['Google Search Central', 'Optimizing for generative AI features', 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide'],
    ['Google Search Central', 'General structured data guidelines', 'https://developers.google.com/search/docs/appearance/structured-data/sd-policies'],
  ],
  'insights/find-ecommerce-friction': [
    ['Google Analytics', 'Measure ecommerce', 'https://developers.google.com/analytics/devguides/collection/ga4/ecommerce'],
    ['Baymard Institute', 'Cart abandonment rate statistics', 'https://baymard.com/blog/cart-abandonment-rate'],
  ],
  'insights/keep-ownership-through-handoffs': [
    ['GitLab Handbook', 'Directly Responsible Individuals', 'https://handbook.gitlab.com/handbook/people-group/directly-responsible-individuals/'],
    ['Kanban Guides', 'The Kanban Guide', 'https://kanbanguides.org/the-kanban-guide/2025.5/'],
  ],
  'insights/measure-mature-cohorts': [
    ['Google Analytics', 'Cohort exploration', 'https://support.google.com/analytics/answer/9670133'],
    ['Evan Miller', 'How Not To Run an A/B Test', 'https://www.evanmiller.org/how-not-to-run-an-ab-test.html'],
  ],
  'insights/overlap-safe-email-audiences': [
    ['Gmail', 'Email sender guidelines', 'https://support.google.com/mail/answer/81126'],
    ['EUR-Lex', 'Regulation (EU) 2016/679 (GDPR)', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng'],
  ],
};
