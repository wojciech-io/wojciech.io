/* The three service pages of the preview (GTM, Marketing, Growth). Copy taken over from the previous
   public/revolution/{gtm,marketing,growth}.html; nothing here is new claim or new number. */

import type { ObjName } from './objects';
/** `pic`: the object on the card (data/objects.ts). */
export type Build = { t: string; pic: ObjName; d: string; pts: string[]; tools: string[]; link?: [string, string] };
export type Lens = {
  key: 'gtm' | 'marketing' | 'growth';
  title: string;
  description: string;
  kick: string;
  h1: [string, string];
  lede: string;
  rail: { k: string; steps: [string, string][]; note: string };
  builds: { h: [string, string]; items: Build[] };
  proof: 'cost' | 'pov' | 'cohort';
  case: {
    h: string; d: string;
    bar?: { label: string; before: [string, number]; after: [string, number]; max: string };
    stats: [string, string][];
    notes: string[];
    system: { h: string; steps: [string, string][]; foot: string };
    problem: { d: string; pts: string[] };
    handed: { pts: string[]; d?: string };
  };
  faq: [string, string][];
  cta: string;
  related: [string, string, string][];
};

export const LENSES: Record<Lens['key'], Lens> = {
  gtm: {
    key: 'gtm',
    title: 'GTM',
    description: 'I wire CRM, outbound and paid into one pipeline for B2B SaaS past 2M ARR. One owner, one number for the Monday review.',
    kick: 'For B2B SaaS past 2M ARR',
    h1: ['GTM in', 'one pipeline'],
    lede: 'I wire CRM, outbound and paid into one pipeline. One owner, one number for the Monday review.',
    rail: {
      k: 'The pipeline',
      steps: [
        ['Accounts', 'A cold list goes in'],
        ['Enrich', 'LinkedIn, Apollo, HubSpot, Clearbit'],
        ['Score', 'ICP classification and account scoring'],
        ['Draft', 'Sequences written from account signals'],
        ['Human check', 'Nothing is sent until a person approves it'],
        ['Review queue', 'Scored accounts and drafts, ready'],
      ],
      note: 'CRM, outbound and paid usually run as three separate projects. I turn them into one pipeline with one owner.',
    },
    builds: {
      h: ['What I build', 'for GTM'],
      items: [
        { t: 'Pipeline architecture', pic: 'layers', d: 'CRM, outbound, and paid connected into one operating model.', pts: ['Shared lifecycle stages in the CRM', 'Outbound and paid writing to the same records', 'One pipeline view for the Monday review'], tools: ['HubSpot', 'Pipedrive', 'Make'], link: ['Case: form to CRM handoff', 'work/form-to-crm-handoff.html'] },
        { t: 'RevOps and attribution', pic: 'gauge', d: 'Stage definitions and reports that show where deals stall.', pts: ['Stage definitions sales agrees to', 'Routing with an owner per segment', 'Attribution from first touch to won'], tools: ['GA4', 'PostHog', 'HubSpot'], link: ['See the performance hub', 'apps/marketing-performance-hub.html'] },
        { t: 'Outbound', pic: 'chat', d: 'Account lists scored on buying signals, with AI drafts a person approves.', pts: ['ICP score from real buying signals', 'A drafted first line per account', 'A human check before anything is sent'], tools: ['Apollo', 'LinkedIn', 'Claude'], link: ['See Relora', 'app.html?app=relora'] },
        { t: 'Paid decisions', pic: 'receipt', d: 'AdsAI puts today’s decisions above the charts. About $5 per optimisation run.', pts: ['A decision queue with the data inline', 'One row per campaign: ICP fit, ROAS, state', 'Budget and pacing alerts in the morning'], tools: ['Google Ads'], link: ['See AdsAI', 'app.html?app=adsai'] },
      ],
    },
    proof: 'cost',
    case: {
      h: 'Outbound intelligence system',
      d: 'Replaced a broken spreadsheet-and-gut-feel outbound motion with a structured AI agent stack: enrichment, scoring, and sequence drafting in a single operator loop.',
      bar: { label: 'List to sent sequence', before: ['2–3 weeks', 100], after: ['Under a day', 5], max: '3 weeks' },
      stats: [['< 1 hour', 'time to sequence'], ['50+', 'accounts per run']],
      notes: ['Sequences reference actual account-specific signals rather than generic personalization tokens.', 'The system compounds: by month three the operator context is dense enough that a new account run starts significantly ahead of where a first run would.'],
      system: { h: 'One operator loop', steps: [['Account scoring', 'Four MCP integrations: LinkedIn, Apollo, HubSpot, Clearbit'], ['ICP classification', ''], ['Signal extraction', ''], ['Sequence drafting', ''], ['Human review', 'Scored accounts with drafted sequences, not a bulk send']], foot: 'Claude Code with a client-specific CLAUDE.md operator brief and named skills for each stage.' },
      problem: { d: 'A B2B SaaS team was running outbound from a mix of manually-enriched spreadsheets, Apollo exports, and instinct.', pts: ['Coverage was inconsistent', 'Personalization was template-based', 'The cycle from list to sent sequence was two to three weeks'] },
      handed: { pts: ['CLAUDE.md brief', 'Four MCP connections', 'Five named skills'], d: 'A 50-account cold CSV goes to scored accounts with personalized sequence drafts in under an hour. Output reviewed and approved before any contact is made.' },
    },
    faq: [
      ['What does a GTM audit actually cover?', 'The CRM data model, lifecycle stages, routing, attribution and the outbound stack. I trace one real deal end to end and show you the exact point where the signal drops.'],
      ['How fast do I see something?', 'You get the diagnosis within two weeks. Fixes ship as they are ready, not in one release at the end.'],
      ['Do you work with companies under 2M ARR?', 'Rarely. Below that the bottleneck is usually the offer, not the plumbing, and rebuilding GTM systems is the wrong place to spend.'],
      ['Do you hand it over or run it?', 'Both work. I build it, run it until the numbers hold, then hand it over with the documentation.'],
    ],
    cta: 'Show me where your pipeline leaks',
    related: [['Case', 'Form-to-CRM handoff', 'work/form-to-crm-handoff.html'], ['App', 'Lead review agent', 'apps/inbound-lead-review-agent.html'], ['Note', 'Put a review step before an AI-driven CRM update', 'insights/ai-review-before-crm-write.html']],
  },

  marketing: {
    key: 'marketing',
    title: 'Marketing',
    description: 'Every channel I run shows its deals in the CRM. If it can’t, I fix the tracking or cut it. Marketing for B2B SaaS past 2M ARR.',
    kick: 'For B2B SaaS past 2M ARR',
    h1: ['Marketing traced', 'to pipeline'],
    lede: 'Every channel I run shows its deals in the CRM. If it can’t, I fix the tracking or cut it.',
    rail: {
      k: 'The point of view',
      steps: [
        ['Source is in the CRM', 'Keep it, review it monthly'],
        ['No source', 'Fix the tracking: source rules shared by the CRM and analytics'],
        ['Still no trace', 'Cut the channel: spend moves to one that can show its pipeline'],
      ],
      note: 'If a channel cannot be traced to pipeline, I fix the tracking or cut the channel.',
    },
    builds: {
      h: ['Marketing', 'I build'],
      items: [
        { t: 'Positioning', pic: 'keys', d: 'One sentence on who you are for and why you win. The site, the deck and outbound all use it.', pts: ['One positioning sentence', 'A message house for site and sales', 'A homepage rewritten to it'], tools: ['Claude', 'Notion'], link: ['See Woody', 'app.html?app=woody'] },
        { t: 'Traceable demand', pic: 'funnel', d: 'Channels and content tagged so every lead shows its source in the CRM.', pts: ['Source rules shared by the CRM and analytics', 'Content mapped to pipeline stages', 'A monthly channel review'], tools: ['Google Ads', 'GA4'], link: ['See the performance hub', 'apps/marketing-performance-hub.html'] },
        { t: 'Point of view', pic: 'chat', d: 'I publish one opinion a week on LinkedIn and the blog. Sales picks the topics with me.', pts: ['Content pillars agreed with sales', 'A weekly publishing rhythm', 'A voice check before anything is published'], tools: ['Canva', 'Figma'], link: ['Read the notes', 'insights.html'] },
      ],
    },
    proof: 'pov',
    case: {
      h: 'Full-stack growth system, mid-market B2B SaaS',
      d: 'Built a unified revenue operating model from scratch for a growing B2B SaaS product: five layers, designed and shipped as one integrated system, not a collection of disconnected tools.',
      /* no figures here: Wojciech, 15.12.2026 (the +30% was Symfonia's); the result is said in words */
      stats: [['5 in 1', 'systems unified'], ['Winback', 'a written-off segment buying again'], ['Full view', 'of the pipeline, for the first time']],
      notes: ['Winback reactivated a dormant segment that had been written off.', 'Full pipeline visibility for the first time.'],
      system: { h: 'Five layers, one model', steps: [['CRM', 'Lifecycle stages and lead scoring'], ['SEO', 'Architecture with content and technical foundations'], ['CRO', 'A/B testing and conversion tracking'], ['Winback', 'Automation for churned and inactive segments'], ['Analytics', 'One layer tying all of it to revenue outcomes']], foot: 'Five interconnected layers as a single operating model.' },
      problem: { d: 'Marketing was a series of one-off campaigns with no operating model underneath.', pts: ['CRM held contact data but no lifecycle logic', 'SEO was ad hoc', 'Winback didn’t exist', 'There was no single place that showed where revenue came from and what to do next'] },
      handed: { pts: ['Dashboards', 'Playbooks', 'Automation workflows', 'CRM configuration', 'A handoff operating manual'], d: 'The system ran without me: that was the acceptance criterion.' },
    },
    faq: [
      ['Do you do content or paid?', 'Both, when they feed the same pipeline. I will not run paid into a funnel that cannot convert, and I will not write content that no one has a reason to find.'],
      ['What if we already have an agency?', 'Then I work on the layer above them: positioning, the offer, and the measurement that tells you whether their work pays. Agencies execute better when the brief is right.'],
      ['How do you measure marketing that has no direct attribution?', 'By what moves pipeline, not what moves impressions. I set the model up front so we agree on what counts before the spend starts.'],
    ],
    cta: 'Show me which channel pays',
    related: [['App', 'Marketing performance hub', 'apps/marketing-performance-hub.html'], ['Case', 'Industry landing pages', 'work/industry-landing-pages.html'], ['Case', 'Multichannel data engine', 'work/multichannel-data-engine.html']],
  },

  growth: {
    key: 'growth',
    title: 'Growth',
    description: 'One test a week on the step that leaks the most, read in revenue. Growth for B2B SaaS past 2M ARR: activation, retention and paid conversion.',
    kick: 'For B2B SaaS past 2M ARR',
    h1: ['Growth measured', 'in revenue'],
    lede: 'One test a week on the step that leaks the most. I read the result in revenue.',
    rail: {
      k: 'One test a week',
      steps: [
        ['Rank', 'By size of the leak, not by ease of the test'],
        ['Test', 'One test a week, on the step that leaks the most'],
        ['Read', 'I read it in revenue, not sign-ups'],
        ['Back to the list', 'The ranked backlog is reordered'],
      ],
      note: 'I measure growth in activation, retention and paid conversion.',
    },
    builds: {
      h: ['How it', 'runs'],
      items: [
        { t: 'Weekly experiments', pic: 'toggle', d: 'A ranked backlog, one test a week, results read in revenue.', pts: ['A backlog ranked by impact, confidence and ease', 'One test a week', 'Results read in revenue'], tools: ['PostHog', 'GA4'], link: ['See growth analytics', 'apps/service-growth-analytics.html'] },
        { t: 'Activation and retention', pic: 'bars', d: 'I define the activation event, track it in PostHog and fix the step where users drop.', pts: ['The activation event, defined and tracked', 'Weekly cohorts in PostHog', 'Fixes for the step where users drop'], tools: ['Supabase', 'PostHog'], link: ['See Growth B2C', 'app.html?app=growth'] },
        { t: 'Lifecycle messaging', pic: 'letter', d: 'Emails and in-app messages triggered by what users do, set up once in the CRM.', pts: ['Triggers set by what users do', 'Messages set up once in the CRM', 'Every branch reported in the CRM'], tools: ['Slack', 'Notion', 'Make'], link: ['Case: lifecycle interventions', 'work/lifecycle-intervention-design.html'] },
      ],
    },
    proof: 'cohort',
    case: {
      h: 'Revenue architecture, Series A vertical SaaS',
      d: 'Rebuilt the commercial model for a vertical SaaS company approaching Series A: ICP definition, pipeline architecture, and a conversion system that reduced founder dependency.',
      bar: { label: 'Deals closed without the founder', before: ['15%', 15], after: ['60%', 60], max: '100%' },
      stats: [['+35%', 'ICP-to-SQL over the following two quarters'], ['< 45 days', 'deal velocity, primary ICP segment']],
      notes: [],
      system: { h: 'Four changes', steps: [['ICP redefinition', 'Scoped to the three highest-converting customer profiles'], ['Pipeline stages', 'Rebuilt around buying signals rather than time-in-stage'], ['Qualification framework', 'Lets AEs triage and advance deals independently'], ['Conversion metrics', 'Instrumented for the first time to make improvement legible']], foot: '' },
      problem: { d: 'The company had strong product-market fit in a tight vertical but a commercial model built for the founder’s network, not for scale.', pts: ['Pipeline was unpredictable', 'ICP was broadly defined', 'Every deal above a threshold required founder involvement to close'] },
      handed: { pts: ['ICP playbook', 'Stage-gate qualification framework', 'Deal velocity benchmarks by segment', 'A handoff protocol that moved the founder from primary closer to deal sponsor on strategic accounts only'] },
    },
    faq: [
      ['Is this growth hacking?', 'No. Growth hacking looks for tricks. I look for the step in the funnel that leaks the most and fix that, which is usually activation, not acquisition.'],
      ['What do you need from us to start?', 'Access to the analytics, the CRM, and one hour with whoever knows why the numbers look the way they do.'],
      ['How do you decide what to test first?', 'By size of the leak, not by ease of the test. The cheapest experiment on the smallest step is a waste of a sprint.'],
    ],
    cta: 'Show me the step that leaks',
    related: [['Note', 'Measure activation with a mature denominator', 'insights/measure-mature-cohorts.html'], ['App', 'Service growth analytics', 'apps/service-growth-analytics.html'], ['Case', 'Ecommerce funnel diagnosis', 'work/ecommerce-funnel-diagnosis.html']],
  },
};
