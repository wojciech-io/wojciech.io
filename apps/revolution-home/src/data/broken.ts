/* The Home section What is broken reads from here. The numbers 01 to 06 are fixed: they are the order in every place a
   problem appears. Each problem is a tile: its object, one figure today and after the fix in the same measure, the name
   of that measure and the fix in one sentence. Every figure is an example and the section says so. */
export type Figure = [string, string];
export type Problem = {
  n: string; slug: string; t: string; fix: string;
  model: 'letter' | 'receipt' | 'funnel' | 'gauge' | 'layers' | 'keys';
  ask: string; today: Figure; fixed: Figure;
};

export const PROBLEMS: Problem[] = [
  {
    n: '01', slug: 'leads-go-cold', t: 'Leads go cold', fix: 'An agent drafts the reply, you approve it.', model: 'letter',
    ask: 'Average time to first reply', today: ['26', 'h'], fixed: ['1', 'h'],
  },
  {
    n: '02', slug: 'ad-budget-leaks', t: 'Ad budget leaks', fix: 'I pause the ads that bring no conversations.', model: 'receipt',
    ask: 'Cost per lead in active campaigns', today: ['190', 'EUR'], fixed: ['95', 'EUR'],
  },
  {
    n: '03', slug: 'funnel-drops', t: 'Funnel drops', fix: 'I fix the form where people give up.', model: 'funnel',
    ask: 'Share of abandoned forms', today: ['88', '%'], fixed: ['64', '%'],
  },
  {
    n: '04', slug: 'nobody-trusts-the-number', t: 'Nobody trusts the numbers', fix: 'I bring revenue to one way of counting.', model: 'gauge',
    ask: 'Gap between three reports', today: ['121 000', 'EUR'], fixed: ['0', 'EUR'],
  },
  {
    n: '05', slug: 'crm-is-a-mess', t: 'The CRM is a mess', fix: 'I merge duplicates and keep the conversation history.', model: 'layers',
    ask: 'Records of one company in the CRM', today: ['3', 'records'], fixed: ['1', 'record'],
  },
  {
    n: '06', slug: 'internal-tool', t: 'We need an internal tool', fix: 'I turn the quote spreadsheet into a small app.', model: 'keys',
    ask: 'Time to prepare a quote', today: ['30', 'min'], fixed: ['3', 'min'],
  },
];

/* the six /solutions pages are their own files; the build translates them like every other page */
export const SOLUTION = (slug: string) => `/revolution/solutions/${slug}.html`;
