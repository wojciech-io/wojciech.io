/* The Home section Pick what is broken and the Solutions menu read from here. Copy: TRESC-HOME.md, sections 2.1, 2.3, 5.2 and 5.7.
   The numbers 01 to 06 are fixed: they are the anchors and the order in every place a problem appears. */
export type RoleId = 'founder' | 'sales' | 'marketing' | 'revops';
export type Problem = { n: string; slug: string; t: string; d: string; q: string; build: string; lines: Record<RoleId, string> };

export const PROBLEMS: Problem[] = [
  { n: '01', slug: 'leads-go-cold', t: 'Leads go cold', d: 'Replies drafted before the lead cools',
    q: 'Why do leads stop replying after the first call?',
    build: 'An agent drafts each reply from your call notes the same hour. Nothing goes out until a person approves it.',
    lines: { founder: 'You see which deals stalled and who owned the next step.', sales: 'Every lead gets an owner and a drafted reply before it cools. You edit and send.', marketing: 'Leads you paid for get a reply the same day, and you see which ones became calls.', revops: 'Owner rules, reply deadlines and the approval step live in the CRM.' } },
  { n: '02', slug: 'ad-budget-leaks', t: 'Ad budget leaks', d: 'Ad spend traced to pipeline',
    q: 'We spend more on ads every quarter. Which part of it brings pipeline?',
    build: 'Spend tied to CRM pipeline, campaign by campaign. A daily view names the campaign to pause and the money it frees.',
    lines: { founder: 'You see pipeline per euro spent, campaign by campaign.', sales: 'You see which campaigns send leads that book calls, and which send noise.', marketing: 'You report pipeline per campaign and defend the budget with the CRM next to it.', revops: 'Ad conversions and CRM stages share one ID, so the two totals match.' } },
  { n: '03', slug: 'funnel-drops', t: 'Funnel drops', d: 'Find the step that loses people',
    q: 'Traffic is fine. Demo requests are not. Where do people stop?',
    build: 'A step-by-step funnel from first visit to booked call, and the one step to test first.',
    lines: { founder: 'You get one step to fix first, with the size of the drop next to it.', sales: 'Fewer good prospects lost between the pricing page and your calendar.', marketing: 'You test the step that loses the most people, and leave the rest alone.', revops: 'Every step is one event with one definition, the same in analytics and the CRM.' } },
  { n: '04', slug: 'nobody-trusts-the-number', t: 'Nobody trusts the number', d: 'Every team reads the same pipeline',
    q: 'Marketing, sales and finance each bring a different number to Monday’s meeting.',
    build: 'One reporting model over ads, analytics and CRM. A late feed is marked, never mixed in.',
    lines: { founder: 'One number per question, with its date. Monday starts at the decision.', sales: 'Pipeline in the review matches pipeline in the CRM.', marketing: 'Your leads and the CRM’s leads are counted the same way.', revops: 'One mapping, dated snapshots and a run state per source. A late export stays in its lane.' } },
  { n: '05', slug: 'crm-is-a-mess', t: 'The CRM is a mess', d: 'Duplicates, owners, stages',
    q: 'Duplicates, deals without owners, stages nobody uses. Can we fix it without starting over?',
    build: 'Duplicates merged, one owner per record, stages that match how you sell. Every form writes to the CRM the same way.',
    lines: { founder: 'You can read the forecast, because every deal has an owner and a real stage.', sales: 'You open the CRM and see your accounts once, with their history.', marketing: 'UTM values and form fields are written to the record, so you see what brought each deal.', revops: 'A field map, routing rules and a weekly check for records that break them.' } },
  { n: '06', slug: 'internal-tool', t: 'We need an internal tool', d: 'A small app your team runs',
    q: 'We need a tool that fits how we work, and IT has no time for it this year.',
    build: 'A small app on your own data, with an approval step where it matters. Your team runs it after handover.',
    lines: { founder: 'One screen for the decision you make every week, run by your team.', sales: 'A queue of who to call and why, inside the tools you already use.', marketing: 'Briefs, drafts and approvals in one place, with nothing published before a yes.', revops: 'Code in your repository, with docs, tests and one owner on your side.' } },
];

/* the six /solutions pages are their own files; English only for now */
export const SOLUTION = (slug: string) => `/revolution/solutions/${slug}.html`;

/* one role parameter across the site: ?role=founder|sales|marketing|revops. def is the problem a role opens on. */
export const ROLES: { id: RoleId; t: string; menu: string; d: string; g: string; pre: string; def: number }[] = [
  { id: 'founder', t: 'Founder or CEO', menu: 'Founder or CEO', d: 'Where revenue leaks and what to fix first', g: 'me', pre: 'For a founder', def: 3 },
  { id: 'sales', t: 'Sales', menu: 'Sales lead', d: 'Fewer manual steps between form and call', g: 'pipe', pre: 'For sales', def: 0 },
  { id: 'marketing', t: 'Marketing', menu: 'Marketing lead', d: 'Campaigns measured in pipeline', g: 'mega', pre: 'For marketing', def: 1 },
  { id: 'revops', t: 'RevOps', menu: 'RevOps', d: 'Data, routing and scoring that hold', g: 'stack', pre: 'For RevOps', def: 4 },
];
