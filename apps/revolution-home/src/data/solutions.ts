/**
 * The six problem pages under /revolution/solutions/ and their index.
 *
 * Source: TRESC-HOME.md, section 2 (the offer logic, 15.12.2026). Questions, H1s, titles, descriptions, role lines
 * and FAQ are its final English copy. Where the spec still waits on a figure (a result, a duration, a price), the
 * element is left out: no figure here is a result, and every screen runs on sample data.
 *
 * Read by the page (src/solutions.tsx), by the shell writer (scripts/solution-shells.mjs, which puts the title,
 * description, canonical and JSON-LD in each <head>) and by src/__tests__/revolution-solutions.test.ts. Keep it
 * plain TypeScript with no imports, so Node can load it as it is.
 */

export type RoleId = 'founder' | 'sales' | 'marketing' | 'revops';

/** One URL parameter for the role across the site: ?role=founder|sales|marketing|revops. */
export const ROLES: { id: RoleId; label: string; prefix: string }[] = [
  { id: 'founder', label: 'Founder or CEO', prefix: 'For a founder' },
  { id: 'sales', label: 'Sales', prefix: 'For sales' },
  { id: 'marketing', label: 'Marketing', prefix: 'For marketing' },
  { id: 'revops', label: 'RevOps', prefix: 'For RevOps' },
];

/** A product screen, always on sample data: an app view from ui.tsx or a proof panel from data/proofs.ts. */
export type Screen = { app: string; view: string; cap: string } | { proof: string; cap: string };

export type ProofItem = { kind: 'Case' | 'App' | 'Note' | 'Checklist'; title: string; status: string; line: string; href: string };

export type Extra =
  | { t: 'paths'; audit: string; build: string }
  | { t: 'prose'; kick: string; h: string; x: string[]; link?: [string, string] }
  | { t: 'keep'; kick: string; h: string; items: string[] };

export type Solution = {
  n: string;
  slug: string;
  /** The tab label on the Home and in the menu. */
  label: string;
  /** The menu line under the label (TRESC-HOME.md 5.7). */
  menu: string;
  title: string;
  description: string;
  h1: string;
  /** The buyer's question, in the buyer's words. */
  question: string;
  /** What gets built, two sentences (5.2). */
  build: string;
  roles: Record<RoleId, string>;
  /** Section 1: where it breaks. Three named places, or a paragraph. */
  where: { h: string; items?: [string, string][]; x?: string };
  /** Section 2: what I build. */
  builds: { h: string; items: string[] };
  screen: Screen;
  proof: ProofItem[];
  extra?: Extra;
  faq: [string, string][];
};

export const SITE = 'https://wojciech.io';
export const BASE = '/revolution';
export const INDEX = {
  title: 'Revenue problems I fix for B2B teams · Wojciech Luszczynski',
  description: 'Six problems B2B revenue teams bring to me, from leads that go cold to a CRM nobody trusts. Each page says what I build and what proves it.',
  kick: 'Pick what is broken',
  h1: 'What is broken?',
  lede: 'Pick the problem that costs you the most. Each page shows what I build for it, a screen on sample data and the questions buyers ask before a call.',
  crumb: 'Solutions',
};

export const pathOf = (slug?: string): string => (slug ? `${BASE}/solutions/${slug}.html` : `${BASE}/solutions.html`);
export const urlOf = (slug?: string): string => `${SITE}${pathOf(slug)}`;

/** Book a call from a problem page. The problem travels with the booking, for the call notes. */
export const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';
export const bookHref = (slug: string): string => `${CAL}?metadata%5Bproblem%5D=${slug}`;

const CASE = {
  handoff: { kind: 'Case', title: 'Form-to-CRM handoff', status: 'In use', line: 'One submission ends as one CRM record with one owner.', href: 'work/form-to-crm-handoff.html' },
  funnel: { kind: 'Case', title: 'Ecommerce funnel diagnosis', status: 'Delivered', line: 'The first test goes on the step from product page to basket.', href: 'work/ecommerce-funnel-diagnosis.html' },
  engine: { kind: 'Case', title: 'Multichannel data engine', status: 'In use', line: 'Every report reads one mapping. A late feed stays in its own lane.', href: 'work/multichannel-data-engine.html' },
  landing: { kind: 'Case', title: 'Industry landing pages', status: 'Documented rollout', line: 'Each segment has its own page, measured the same way.', href: 'work/industry-landing-pages.html' },
  migration: { kind: 'Case', title: 'Website migration', status: 'Documented rollout', line: 'Every old URL has a live successor, released in batches.', href: 'work/website-migration.html' },
} satisfies Record<string, ProofItem>;
const APP = {
  relora: { kind: 'App', title: 'Relora', status: 'Live demo · sample data', line: 'Shows who is waiting for your reply and drafts the answer from your notes.', href: 'app.html?app=relora' },
  leadReview: { kind: 'App', title: 'Inbound lead review agent', status: 'Prototype · made-up enquiries', line: 'An agent drafts the reply. Nothing reaches the CRM until a person approves it.', href: 'apps/inbound-lead-review-agent.html' },
  adsai: { kind: 'App', title: 'AdsAI', status: 'Live demo · fictional data', line: 'See where the budget leaks and what to pause.', href: 'app.html?app=adsai' },
  growth: { kind: 'App', title: 'Growth B2C', status: 'Prototype · sample data', line: 'Why a return rate fell, by channel and mix.', href: 'app.html?app=growth' },
  woody: { kind: 'App', title: 'Woody', status: 'Prototype · sample data', line: 'Drafts in the brand voice, held until a person approves.', href: 'app.html?app=woody' },
  growthhub: { kind: 'App', title: 'GrowthHub', status: 'Live demo · synthetic data', line: 'The weekly growth review for a B2B SaaS team.', href: 'https://gh.wojciech.io/demo/' },
  hub: { kind: 'App', title: 'Marketing performance hub', status: 'In use · made-up data in the demo', line: 'Spend, leads and cost per lead on one snapshot.', href: 'apps/marketing-performance-hub.html' },
} satisfies Record<string, ProofItem>;

export const SOLUTIONS: Solution[] = [
  {
    n: '01',
    slug: 'leads-go-cold',
    label: 'Leads go cold',
    menu: 'Replies drafted before the lead cools',
    title: 'Leads go cold after the first call · Wojciech Luszczynski',
    description: 'Why B2B leads stop replying after the first call, and the system that gives every lead an owner and a drafted reply the same hour.',
    h1: 'Leads go cold after the first call',
    question: 'Why do leads stop replying after the first call?',
    build: 'An agent drafts each reply from your call notes the same hour. Nothing goes out until a person approves it.',
    roles: {
      founder: 'You see which deals stalled and who owned the next step.',
      sales: 'Every lead gets an owner and a drafted reply before it cools. You edit and send.',
      marketing: 'Leads you paid for get a reply the same day, and you see which ones became calls.',
      revops: 'Owner rules, reply deadlines and the approval step live in the CRM.',
    },
    where: {
      h: 'Where the lead stops replying',
      items: [
        ['A form with no owner', 'The request arrives in a shared inbox. Everyone sees it, so nobody answers it.'],
        ['Call notes outside the CRM', 'The next step lives in your notebook or your head. The record says nothing happened.'],
        ['A follow-up with no deadline', 'The reply waits for a free afternoon. By then the buyer has moved on.'],
      ],
    },
    builds: {
      h: 'What I build',
      items: [
        'An owner for every lead, set by a routing rule in the CRM',
        'A reply deadline on the record, visible to the owner',
        'A draft reply written by an agent from the call notes and the CRM record',
        'An approval step: the owner edits and sends, and the approval is logged',
      ],
    },
    screen: { app: 'relora', view: 'inbox', cap: 'Relora, the personal CRM I built, on made-up contacts.' },
    proof: [CASE.handoff, APP.relora, APP.leadReview, { kind: 'Note', title: 'Put a review step before an AI-driven CRM update', status: 'Note', line: 'How the approval step works, version by version.', href: 'insights/ai-review-before-crm-write.html' }],
    extra: { t: 'paths', audit: 'You know leads go cold, but not where.', build: 'You know where they go cold and want it fixed.' },
    faq: [
      ['Why do B2B leads go cold after the first call?', "Usually nobody owns the next step. Call notes stay in someone's head or inbox, the CRM has no reply deadline, and the follow-up waits for a free afternoon. Fix ownership and the deadline first. Faster drafting only helps once every lead has an owner."],
      ['Can AI write sales follow-ups without sending something wrong?', 'Yes, if it drafts and a person approves. The agent writes the reply from the call notes and the CRM record. Nothing is sent until the owner reads, edits and approves it, and the approval is logged on the record.'],
      ['What do I need before this can be built?', 'A CRM with deals and owners, call notes somewhere a tool can read them, and one person who approves replies. If forms still arrive in a shared inbox, route them to the CRM first.'],
    ],
  },
  {
    n: '02',
    slug: 'ad-budget-leaks',
    label: 'Ad budget leaks',
    menu: 'Ad spend traced to pipeline',
    title: 'Ad budget leaks: spend tied to pipeline · Wojciech Luszczynski',
    description: 'Tie ad spend to CRM pipeline per campaign, see which campaign to pause and how much it frees.',
    h1: 'Your ad budget leaks before it reaches pipeline',
    question: 'We spend more on ads every quarter. Which part of it brings pipeline?',
    build: 'Spend tied to CRM pipeline, campaign by campaign. A daily view names the campaign to pause and the money it frees.',
    roles: {
      founder: 'You see pipeline per euro spent, campaign by campaign.',
      sales: 'You see which campaigns send leads that book calls, and which send noise.',
      marketing: 'You report pipeline per campaign and defend the budget with the CRM next to it.',
      revops: 'Ad conversions and CRM stages share one ID, so the two totals match.',
    },
    where: {
      h: 'Why platform numbers disagree with the CRM',
      items: [
        ['A different window', 'The platform credits a conversion days after the click. The CRM counts the record on the day it was created.'],
        ['A different ID', 'The campaign name in the ad account and the source on the CRM record do not match, so nobody can join them.'],
        ['Leads with no source', 'A form that drops the UTM values sends the lead to the CRM as direct traffic.'],
      ],
    },
    builds: {
      h: 'What I build',
      items: [
        'One campaign ID carried from the click to every CRM stage',
        'A daily view of spend next to pipeline, per campaign',
        'A pause decision with its reason and the budget it frees',
      ],
    },
    screen: { app: 'adsai', view: 'today', cap: 'AdsAI on Fernwood, a fictional company.' },
    proof: [APP.adsai, CASE.engine],
    extra: { t: 'paths', audit: 'You do not know which campaigns bring pipeline.', build: 'You know the ad account and the CRM do not share an ID.' },
    faq: [
      ['How do I know which ad campaigns bring pipeline, not just clicks?', 'Give every lead the campaign ID at the form and keep it on the CRM record through every stage. Then pipeline per campaign is a standard CRM report. Without that ID, platform conversions and CRM deals will never match.'],
      ['Why does Google Ads report more conversions than my CRM?', 'The platform counts its own conversions in its own window, often including people who never became leads. The CRM counts records. Both can be correct and still disagree, so decide which one answers which question.'],
      ['Do I need a data warehouse for this?', 'Not at the start. A small reporting model over the ad platform and the CRM is enough for one team. A warehouse makes sense when several teams need the same data.'],
    ],
  },
  {
    n: '03',
    slug: 'funnel-drops',
    label: 'Funnel drops',
    menu: 'Find the step that loses people',
    title: 'Find the funnel step that loses people · Wojciech Luszczynski',
    description: 'A step-by-step funnel from first visit to booked call or order, and the one step worth testing first.',
    h1: 'Find the step where people stop',
    question: 'Traffic is fine. Demo requests are not. Where do people stop?',
    build: 'A step-by-step funnel from first visit to booked call, and the one step to test first.',
    roles: {
      founder: 'You get one step to fix first, with the size of the drop next to it.',
      sales: 'Fewer good prospects lost between the pricing page and your calendar.',
      marketing: 'You test the step that loses the most people, and leave the rest alone.',
      revops: 'Every step is one event with one definition, the same in analytics and the CRM.',
    },
    where: {
      h: 'Traffic is not the problem',
      x: 'When visits grow and demo requests do not, more traffic will not fix it. The loss usually sits in one step: the pricing page, the form or the calendar. Find that step before you buy more clicks.',
    },
    builds: {
      h: 'What I build',
      items: [
        'One event per step, each with one written definition',
        'A funnel from first visit to booked call or order, for one period',
        'The drops ranked by size',
        'One test on the step that loses the most people',
      ],
    },
    screen: { proof: 'insights/find-ecommerce-friction', cap: 'A fictional funnel for one period. Turn on the toggle to see where to test first.' },
    proof: [CASE.funnel, CASE.landing, APP.growth],
    extra: {
      t: 'prose',
      kick: 'During a migration',
      h: 'Keep the funnel through a new site',
      x: [
        'A redesign changes URLs, templates and forms at once. When tracking breaks with them, the funnel goes dark in the weeks you most need it.',
        'In the website migration case, every old URL got a live successor and pages went live in batches, each one checked before the next.',
      ],
      link: ['Read the migration case', 'work/website-migration.html'],
    },
    faq: [
      ['How do I find where B2B website visitors drop off?', 'Define one event per step, from landing to demo request, and count each step for the same period. The step with the largest relative drop is the first test. Fixing three steps at once hides which change worked.'],
      ['Should I test the landing page or the form first?', 'Test the step with the biggest drop in your own data. If most people leave before the form, the page is the problem. If they start the form and leave, the form is.'],
      ['How do I keep the funnel intact during a website migration?', 'Map every old URL to a successor and release pages in batches. Check forms and tracking on each batch before the next one goes live.'],
    ],
  },
  {
    n: '04',
    slug: 'nobody-trusts-the-number',
    label: 'Nobody trusts the number',
    menu: 'Every team reads the same pipeline',
    title: 'One pipeline number everyone trusts · Wojciech Luszczynski',
    description: 'One reporting model over ads, analytics and CRM, with dated snapshots, so every team brings the same number.',
    h1: 'Nobody trusts the number',
    question: "Marketing, sales and finance each bring a different number to Monday's meeting.",
    build: 'One reporting model over ads, analytics and CRM. A late feed is marked, never mixed in.',
    roles: {
      founder: 'One number per question, with its date. Monday starts at the decision.',
      sales: 'Pipeline in the review matches pipeline in the CRM.',
      marketing: "Your leads and the CRM's leads are counted the same way.",
      revops: 'One mapping, dated snapshots and a run state per source. A late export stays in its lane.',
    },
    where: {
      h: 'Why every team has its own number',
      items: [
        ['A lead, defined twice', 'Marketing counts form fills. Sales counts the records it accepted.'],
        ['Weeks that end on different days', 'One report closes the week on Sunday night, another on the last export.'],
        ['A late export', 'One feed arrives a day late and gets mixed with today’s numbers.'],
      ],
    },
    builds: {
      h: 'What I build',
      items: [
        'One mapping of names and IDs across ads, analytics and the CRM',
        'Dated snapshots, so every number says when it was true',
        'A run state per source, so a late feed shows as late',
      ],
    },
    screen: { proof: 'work/multichannel-data-engine', cap: 'Fictional feeds. Deliver the late export and watch the snapshot.' },
    proof: [CASE.engine, APP.growthhub, APP.hub, { kind: 'Note', title: 'Design dashboards for the day an input is late', status: 'Note', line: 'What a dashboard should show when one source is a day behind.', href: 'insights/dashboard-with-late-data.html' }],
    faq: [
      ['Why do marketing and sales report different lead numbers?', 'They count different things. Marketing counts form fills and sales counts the records it accepted. Write one definition per number, give it an owner and show the date it was last refreshed.'],
      ['What should a dashboard do when one data source is late?', "Keep the late source on its previous snapshot and mark every ratio that depends on it. A cost per lead built from today's spend and yesterday's leads looks precise and is wrong."],
      ['Do we need a new BI tool?', 'Usually not. The fix is the model under the dashboard: one mapping and dated snapshots. Most teams keep the tool they have.'],
    ],
  },
  {
    n: '05',
    slug: 'crm-is-a-mess',
    label: 'The CRM is a mess',
    menu: 'Duplicates, owners, stages',
    title: 'Fix a messy CRM without starting over · Wojciech Luszczynski',
    description: 'Merge duplicates, give every record an owner and make every form write to the CRM the same way.',
    h1: 'Fix the CRM without starting over',
    question: 'Duplicates, deals without owners, stages nobody uses. Can we fix the CRM without starting over?',
    build: 'Duplicates merged, one owner per record, stages that match how you sell. Every form writes to the CRM the same way.',
    roles: {
      founder: 'You can read the forecast, because every deal has an owner and a real stage.',
      sales: 'You open the CRM and see your accounts once, with their history.',
      marketing: 'UTM values and form fields are written to the record, so you see what brought each deal.',
      revops: 'A field map, routing rules and a weekly check for records that break them.',
    },
    where: {
      h: 'How a CRM gets messy',
      x: 'Every form, import and integration writes to the CRM in its own way. One sends the company name, another the domain, a third only an email. A year later the same company sits in the CRM three times, with three owners.',
    },
    builds: {
      h: 'What I build',
      items: [
        'A field map from every entry point to one CRM field',
        'Routing rules that give every record one owner',
        'Duplicates merged under one matching rule',
        'A weekly check that lists the records breaking the rules',
      ],
    },
    screen: { proof: 'work/form-to-crm-handoff', cap: 'A fictional submission. Send it through again.' },
    proof: [CASE.handoff, { kind: 'Checklist', title: 'Form-to-CRM handoff audit', status: 'Free checklist', line: 'Check one form in an afternoon: source, owner and response clock.', href: 'https://wojciech.io/resources/form-to-crm-handoff-audit/' }],
    faq: [
      ['Should we migrate to a new CRM or clean the one we have?', 'Clean the one you have unless it cannot model how you sell. Migration moves the mess to a new tool. Fix ownership, stages and the field map first, then decide.'],
      ['How do duplicates get into a CRM?', 'Each form, import and integration creates records its own way. Without one matching rule, the same company arrives three times. Fix the entry points, then merge what is already there.'],
      ['What is a form-to-CRM handoff check?', 'Send one test submission through each form and check that every field reaches the right CRM field. The record must get an owner and the tracking event must fire.'],
    ],
  },
  {
    n: '06',
    slug: 'internal-tool',
    label: 'We need an internal tool',
    menu: 'A small app your team runs',
    title: 'Internal tools for revenue teams · Wojciech Luszczynski',
    description: 'Small apps on your own CRM and ad data, with an approval step, handed over to your team with code and docs.',
    h1: 'An internal tool your team can run',
    question: 'We need a tool that fits how we work, and IT has no time for it this year.',
    build: 'A small app on your own data, with an approval step where it matters. Your team runs it after handover.',
    roles: {
      founder: 'One screen for the decision you make every week, run by your team.',
      sales: 'A queue of who to call and why, inside the tools you already use.',
      marketing: 'Briefs, drafts and approvals in one place, with nothing published before a yes.',
      revops: 'Code in your repository, with docs, tests and one owner on your side.',
    },
    where: {
      h: 'When a tool beats another SaaS seat',
      x: 'Build a tool when the same decision comes up every week and the data for it already sits in your CRM, ad account or inbox. Another seat adds a tab to check. A small tool puts the decision on one screen.',
    },
    builds: {
      h: 'What I build',
      items: [
        'A scope of one decision and one screen',
        'Data from the tools you already pay for',
        'An approval step before anything leaves the company',
        'A handover with code, docs and tests',
      ],
    },
    screen: { app: 'woody', view: 'review', cap: 'Woody, a content tool I built, holds every draft until a person approves it.' },
    proof: [APP.relora, APP.adsai, APP.growth, APP.woody, APP.growthhub],
    extra: {
      t: 'keep',
      kick: 'After handover',
      h: 'What you keep',
      items: ['The code, in your repository', 'Documentation and tests', 'One owner on your side', 'Fractional support, only if you want it'],
    },
    faq: [
      ['Should we build an internal tool or buy software?', 'Buy when a product already fits how you work. Build when the decision is specific to your team, runs weekly and needs data from two or three tools you already pay for.'],
      ['Who maintains the tool after it is built?', 'Your team. The code lives in your repository, with documentation and tests, and one person on your side owns it. Fractional support is optional.'],
      ['How do AI agents in internal tools stay safe?', 'Agents draft and people approve. Every action that leaves the company, such as an email or a CRM update, waits for a person on your team, and the approval is logged.'],
    ],
  },
];

/** The two paths a problem page offers (TRESC-HOME.md 5.3). Durations and prices wait for Wojciech, so they are not here. */
export const PATHS = {
  audit: { label: '01 · Audit', h: 'Find where revenue leaks', items: ['A map of your funnel, tools and owners', 'Your costliest leaks, ranked', 'A plan in the order to fix them'], keep: 'The audit and the plan', cta: 'Start with an audit' },
  build: { label: '02 · Build', h: 'Fix the leak with a working system', items: ['Built inside your CRM, ads and forms', 'Agents that draft, people who approve', 'Tested on your data, handed over with docs'], keep: 'The system and its code', cta: 'Book a call' },
};

/** schema.org data for a problem page (FAQPage, BreadcrumbList) or, without a slug, for the index. */
export function jsonLd(slug?: string): object[] {
  const crumbs = [
    { name: 'Home', item: `${SITE}${BASE}/` },
    { name: INDEX.crumb, item: urlOf() },
  ];
  const s = slug ? SOLUTIONS.find((x) => x.slug === slug) : undefined;
  if (slug && !s) throw new Error(`No solution ${slug}`);
  if (s) crumbs.push({ name: s.label, item: urlOf(s.slug) });
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
  };
  if (!s) {
    return [breadcrumb, {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: INDEX.h1,
      itemListElement: SOLUTIONS.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.h1, url: urlOf(x.slug) })),
    }];
  }
  return [{
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }, breadcrumb];
}
