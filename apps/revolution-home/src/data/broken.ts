/* The Home section What is broken reads from here. The numbers 01 to 06 are fixed: they are the order in every place a
   problem appears. `ob` is the object of the covers that stands for the problem, `wide` marks the two wide tiles. */
import type { ObjName } from './objects';

export type Problem = { n: string; slug: string; t: string; fix: string; ob: ObjName; wide?: true };

export const PROBLEMS: Problem[] = [
  { n: '01', slug: 'leads-go-cold', t: 'Leads go cold', fix: 'The reply goes out within the hour. An agent writes it, you approve it.', ob: 'letter', wide: true },
  { n: '02', slug: 'ad-budget-leaks', t: 'Ad budget leaks', fix: 'Each campaign shows its spend next to its deals in the CRM.', ob: 'receipt' },
  { n: '03', slug: 'funnel-drops', t: 'Funnel drops', fix: 'You see the step where people drop off. Testing starts there.', ob: 'funnel' },
  { n: '04', slug: 'nobody-trusts-the-number', t: 'Nobody trusts the numbers', fix: 'Ads, analytics and CRM in one report.', ob: 'gauge' },
  { n: '05', slug: 'crm-is-a-mess', t: 'The CRM is a mess', fix: 'Duplicates merged, one owner on every record.', ob: 'chain' },
  { n: '06', slug: 'internal-tool', t: 'We need an internal tool', fix: 'A small app on your own data. Your team runs it.', ob: 'keys', wide: true },
];

/* the six /solutions pages are their own files; the build translates them like every other page */
export const SOLUTION = (slug: string) => `/revolution/solutions/${slug}.html`;
