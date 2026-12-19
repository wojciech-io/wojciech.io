/* The tool groups of the /decks/stack/ deck. They mirror STACK in
   apps/revolution-home/src/pages2.tsx, the list behind /stack/, so the deck and
   the page name the same tools in the same groups; a unit test keeps them equal.
   The deck says what each group does for a client and nothing about how this
   site is wired: no hosts, settings or security measures. */
export type DeckGroup = {
  group: string;
  title: string;
  line: string;
  note: string;
  tools: string[];
};

export const STACK_DECK: DeckGroup[] = [
  {
    group: 'AI models and agents',
    title: 'Models that write.<br/>Agents that wait for your yes.',
    line: 'I score models head to head on real work and keep the one that wins each job.',
    note: 'Claude is the daily model. Codex gives a second opinion on the same task. GPT, Gemini and Grok are scored on the same work. MCP lets agents reach the CRM, docs and data.',
    tools: ['Claude', 'Claude Code', 'Codex', 'OpenAI', 'Gemini', 'Grok', 'MCP'],
  },
  {
    group: 'Build and host',
    title: 'Fast pages, small apps,<br/>no server to look after.',
    line: 'Every site under wojciech.io runs on Cloudflare. An app gets accounts, a database and payments when it needs them.',
    note: 'Astro for sites, Next.js and React for apps, Supabase for data and sign-in, Stripe for payments, GitHub for code review and the tests that come before every release.',
    tools: ['Cloudflare', 'Astro', 'Next.js', 'React', 'Supabase', 'Stripe', 'GitHub'],
  },
  {
    group: 'GTM and CRM',
    title: 'One pipeline<br/>every team can read.',
    line: 'Research, outreach and the CRM work as one system, so no deal goes quiet without someone noticing.',
    note: 'Clay finds companies that look like the best customers. Smartlead sends in small batches and stops the moment someone replies. HubSpot or Pipedrive keeps the owner and the next step on one card.',
    tools: ['HubSpot', 'Pipedrive', 'Clay', 'Smartlead'],
  },
  {
    group: 'Data and analytics',
    title: 'From first visit<br/>to closed deal.',
    line: 'Visits are wired to the CRM, so a page someone read can become revenue. Analytics load only after consent.',
    note: 'GA4 shows what people read before they asked for a call. PostHog shows the step where they stop. Sentry reports a broken form before a customer does.',
    tools: ['GA4', 'PostHog', 'Sentry'],
  },
];

export const DECK_TOOL_COUNT = STACK_DECK.reduce((n, g) => n + g.tools.length, 0);
