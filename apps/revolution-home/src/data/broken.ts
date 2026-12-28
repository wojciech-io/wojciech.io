/* The Home section What is broken reads from here. The numbers 01 to 06 are fixed: they are the order in every place a
   problem appears. Each problem is a scene: one figure today and after the fix in the same measure, an object, a small
   chart and a card with one decision. Every figure is an example and the scene says so. */
export type Figure = [string, string];
export type Chart =
  | { k: 'line'; max: number; today: number[]; fixed?: number[]; limit?: number }
  | { k: 'dots'; today: number; fixed: number }
  | { k: 'bars'; rows: [string, number, string][]; lime?: true; fixed?: [number, string] }
  | { k: 'merge'; rows: string[]; into: string };
export type Problem = {
  n: string; slug: string; t: string; fix: string;
  model: 'letter' | 'receipt' | 'funnel' | 'gauge' | 'layers' | 'keys';
  ask: string; today: Figure; fixed: Figure;
  plot: string; note?: string; chart: Chart;
  card: string; meta: string; msg: string; act: string;
};

export const PROBLEMS: Problem[] = [
  {
    n: '01', slug: 'leads-go-cold', t: 'Leads go cold', fix: 'An agent drafts the reply, you approve it.', model: 'letter',
    ask: 'Average time to first reply', today: ['26', 'h'], fixed: ['1', 'h'],
    plot: 'Reply time', note: 'hours, 7 days', chart: { k: 'line', max: 32, today: [18, 25, 22, 32, 28, 31, 26], fixed: [0.6, 1.3, 1, 0.8, 1.6, 0.7, 1] },
    card: 'Reply draft', meta: '09:12', msg: 'Good morning, here is the quote for 12 seats. Can we go through it tomorrow at 10:00?', act: 'Approve and send',
  },
  {
    n: '02', slug: 'ad-budget-leaks', t: 'Ad budget leaks', fix: 'I pause the ads that bring no conversations.', model: 'receipt',
    ask: 'Cost per lead in active campaigns', today: ['190', 'EUR'], fixed: ['95', 'EUR'],
    plot: 'Cost per lead', note: 'EUR, 7 days', chart: { k: 'line', max: 200, today: [42, 60, 79, 120, 110, 158, 190], fixed: [88, 93, 97, 90, 96, 92, 95], limit: 100 },
    card: 'No conversations', meta: 'Google Ads', msg: 'This campaign costs 190 EUR per lead against a limit of 100 EUR. None of the last 10 inquiries led to a conversation.', act: 'Pause campaign',
  },
  {
    n: '03', slug: 'funnel-drops', t: 'Funnel drops', fix: 'I fix the form where people give up.', model: 'funnel',
    ask: 'Share of abandoned forms', today: ['88', '%'], fixed: ['64', '%'],
    plot: 'Forms sent', note: 'Per 100 people', chart: { k: 'dots', today: 12, fixed: 36 },
    card: 'Shorter form', meta: 'A/B test', msg: 'Most people leave at the phone number question. In the second version that field is optional.', act: 'Start test',
  },
  {
    n: '04', slug: 'nobody-trusts-the-number', t: 'Nobody trusts the numbers', fix: 'I bring revenue to one way of counting.', model: 'gauge',
    ask: 'Gap between three reports', today: ['121 000', 'EUR'], fixed: ['0', 'EUR'],
    plot: 'Revenue in reports', note: 'EUR', chart: { k: 'bars', rows: [['Marketing', 482, '482 000'], ['Sales', 406, '406 000'], ['Finance', 361, '361 000']], fixed: [361, '361 000'] },
    card: 'One rule for revenue', meta: 'Revenue', msg: 'Every report counts paid net invoices from the same month. All three show 361 000 EUR.', act: 'Apply to reports',
  },
  {
    n: '05', slug: 'crm-is-a-mess', t: 'The CRM is a mess', fix: 'I merge duplicates and keep the conversation history.', model: 'layers',
    ask: 'Records of one company in the CRM', today: ['3', 'records'], fixed: ['1', 'record'],
    plot: 'Where the entries come from', chart: { k: 'merge', rows: ['Form', 'Import', 'Email'], into: 'One profile' },
    card: 'The same company', meta: 'CRM', msg: 'Three entries share one tax ID and one domain. After the merge every contact and note stays.', act: 'Merge records',
  },
  {
    n: '06', slug: 'internal-tool', t: 'We need an internal tool', fix: 'I turn the quote spreadsheet into a small app.', model: 'keys',
    ask: 'Time to prepare a quote', today: ['30', 'min'], fixed: ['3', 'min'],
    plot: 'Time per quote', note: 'min', chart: { k: 'bars', rows: [['Spreadsheet', 30, '30'], ['App', 3, '3']], lime: true },
    card: 'Quote in the app', meta: '12 seats', msg: 'The app pulled the prices and applied the discount. The quote for 12 seats is ready to save.', act: 'Save quote',
  },
];

/* the six /solutions pages are their own files; the build translates them like every other page */
export const SOLUTION = (slug: string) => `/revolution/solutions/${slug}.html`;
