/**
 * The tools under "What I run on" (About) and on the Stack page.
 * `d`: what I use it for. `x`: what anyone can use it for, a general job the tool does, never a claim about a client.
 * `c`: the brand's colour, the fill of the plate behind the mark. `dk`: the mark on that fill is black, not white.
 * No `c`: the brand is black and white, so the plate takes the ink of the theme.
 * `go`: a place on this site where the same job is shown. About lists the names in TOOLKIT, in this order.
 */
export interface Use { d: string; x: string; c?: string; dk?: boolean; mk?: string; go?: [string, string] }

export const USES: Record<string, Use> = {
  HubSpot: { c: '#FF5C35', d: 'CRM, marketing automation and reporting.', x: 'Keep the score, the owner and the last reply on one contact card.', go: ['Clean up a CRM', 'solutions/crm-is-a-mess.html'] },
  Salesforce: { c: '#00A1E0', d: 'The CRM for larger sales teams.', x: 'Hold sales and marketing to one definition of a qualified lead.', go: ['Agree on one number', 'solutions/nobody-trusts-the-number.html'] },
  Pipedrive: { c: '#017737', d: 'The sales pipeline when a team wants it simple.', x: 'See which deals have gone quiet and who should call today.', go: ['Stop leads going cold', 'solutions/leads-go-cold.html'] },
  Apollo: { c: '#EBF212', dk: true, d: 'Company and contact data for outbound lists.', x: 'Build a list of accounts that fit before anyone writes an email.', go: ['How I work on GTM', 'gtm.html'] },
  Smartlead: { c: '#6E58F1', d: 'Cold email sending for outbound.', x: 'Send in small batches and stop the moment someone replies.', go: ['How I work on GTM', 'gtm.html'] },
  LinkedIn: { c: '#0A66C2', d: 'Research on people and companies before the first message.', x: 'Reach one job title at the companies you picked.', go: ['My profile', 'https://www.linkedin.com/in/wojciech-luszczynski'] },
  BigQuery: { c: '#4285F4', d: 'The warehouse where raw marketing and CRM data meet.', x: 'Join ad spend to closed deals when no single tool holds both.', go: ['Agree on one number', 'solutions/nobody-trusts-the-number.html'] },
  GA4: { c: '#E37400', d: 'Web analytics, wired to the CRM so a visit can become revenue.', x: 'See what people read before they asked for a call.', go: ['Find where a funnel leaks', 'solutions/funnel-drops.html'] },
  PostHog: { c: '#F54E00', d: 'Product analytics and CTA tracking on this site.', x: 'Find the step where people stop, then watch what they did there.', go: ['What it records here', 'privacy.html'] },
  Looker: { c: '#4285F4', d: 'Reports the whole team can open from one link.', x: 'Put the numbers for the weekly meeting on one page.', go: ['Try a reporting demo', 'apps/marketing-performance-hub.html'] },
  Mixpanel: { c: '#7856FF', d: 'Product analytics: activation, retention and cohorts.', x: 'Compare the people who stayed with the people who left early.', go: ['Read about cohorts', 'insights/measure-mature-cohorts.html'] },
  'Tag Manager': { c: '#246FDB', d: 'One place for tracking tags, behind cookie consent.', x: 'Change what a form reports without waiting for a release.', go: ['Find wasted ad budget', 'solutions/ad-budget-leaks.html'] },
  Claude: { c: '#D97757', d: 'The model I write, review and reason with every day.', x: 'Turn a pile of call notes into the objections you keep hearing.', go: ['Model comparisons', 'insights.html'] },
  'Claude Code': { c: '#D97757', d: 'The CLI that builds these pages, the apps and the GTM agents.', x: 'Let an agent draft the CRM update and wait for your yes.', go: ['Why the yes matters', 'insights/ai-review-before-crm-write.html'] },
  OpenAI: { d: 'GPT models, tested head to head in Insights.', x: 'Run the same task on a second model and compare the cost.', go: ['Model comparisons', 'insights.html'] },
  n8n: { c: '#EA4B71', d: 'Automations with AI steps, and code where they need it.', x: 'Send a form to the right person with a reply already drafted.', go: ['Try the lead review demo', 'apps/inbound-lead-review-agent.html'] },
  Make: { c: '#8A1FE0', d: 'Visual automations between the tools a team already has.', x: 'Copy a signed contract into the CRM without retyping it.', go: ['From form to CRM', 'work/form-to-crm-handoff.html'] },
  Zapier: { c: '#FF4F00', d: 'A quick link between two apps.', x: 'Test an idea this afternoon, before it deserves real code.', go: ['When to build your own tool', 'solutions/internal-tool.html'] },
  Cloudflare: { c: '#F38020', d: 'Pages and Workers: every site under wojciech.io runs here.', x: 'Host a site and small services with no server to look after.', go: ['The full stack', 'stack.html'] },
  Astro: { c: '#BC52EE', d: 'The framework behind wojciech.io and its subdomains.', x: 'Publish one page in many languages and keep it fast.', go: ['See a website migration', 'work/website-migration.html'] },
  Supabase: { c: '#3FCF8E', dk: true, d: 'The default database and auth for my apps.', x: 'Give an internal tool accounts, roles and a database.', go: ['Try the task board demo', 'apps/team-task-board.html'] },
  GitHub: { d: 'Repos, pull requests and the CI that gates every deploy.', x: 'Let nothing go live until the tests pass and someone approves.', go: ['My code on GitHub', 'https://github.com/wojciechluszczynski'] },
  Sentry: { c: '#6A5FC1', d: 'Errors from the apps, before a user reports them.', x: 'Hear about a broken form before a customer tells you.', go: ['The full stack', 'stack.html'] },
  Notion: { d: 'Where I write notes, briefs and plans.', x: 'Keep decisions and their owners on a page everyone can find.', go: ['Read about handoffs', 'insights/keep-ownership-through-handoffs.html'] },
  /* only on the Stack page */
  Codex: { mk: 'OpenAI', d: 'The second coding agent, for a second opinion on the same task.', x: 'Have one agent write the change and another one review it.' },
  Gemini: { c: '#4C7DF0', d: 'Google models, scored on the same work.', x: 'Read a very long document or a recording in one go.' },
  Grok: { d: 'xAI models, in the same comparisons.', x: 'See how another model handles your task before you commit.' },
  MCP: { d: 'The protocol that lets agents reach the CRM, docs and data.', x: 'Ask the CRM a question in plain words instead of building a report.' },
  'Next.js': { d: 'For the newer apps, Relora among them.', x: 'Build an app with accounts and payments, not only pages.' },
  React: { c: '#61DAFB', dk: true, d: 'The interface layer of every app and demo.', x: 'Build a form or a chart once and use it everywhere.' },
  Stripe: { c: '#635BFF', d: 'Payments, where an app takes money.', x: 'Take payments and subscriptions without storing card numbers.' },
  Clay: { d: 'Enrichment and account research before outreach.', x: 'Find companies that look like your best customers.' },
};

export const TOOLKIT = ['HubSpot', 'Salesforce', 'Pipedrive', 'Apollo', 'Smartlead', 'LinkedIn', 'BigQuery', 'GA4', 'PostHog', 'Looker', 'Mixpanel', 'Tag Manager', 'Claude', 'Claude Code', 'OpenAI', 'n8n', 'Make', 'Zapier', 'Cloudflare', 'Astro', 'Supabase', 'GitHub', 'Sentry', 'Notion'];
