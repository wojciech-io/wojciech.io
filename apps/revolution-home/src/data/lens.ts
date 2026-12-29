/* The three service pages of the preview (GTM, Marketing, Growth). Copy taken over from the previous
   public/revolution/{gtm,marketing,growth}.html; nothing here is new claim or new number. */

import type { AppScene } from './next-pictures';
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
  builds: { h: [string, string]; items: Build[] };
  proof: 'cost' | 'pov' | 'cohort';
  /** `cards`: the drawing (app-drawings.tsx), its title and one line. A drawing carries a number only when the case has it. */
  case: { h: string; d: string; cards: [AppScene, string, string][] };
  faq: [string, string][];
  cta: string;
  related: [string, string, string][];
};

export const LENSES: Record<Lens['key'], Lens> = {
  gtm: {
    key: 'gtm',
    title: 'GTM',
    description: 'I wire CRM, outbound, and paid into one pipeline for B2B SaaS teams past 2M ARR, with one owner and one number for Monday reviews.',
    kick: 'For B2B SaaS past 2M ARR',
    h1: ['GTM in', 'one pipeline'],
    lede: 'I wire CRM, outbound and paid into one pipeline. One owner, one number for the Monday review.',
    builds: {
      h: ['What I build', 'for GTM'],
      items: [
        { t: 'Pipeline architecture', pic: 'layers', d: 'CRM, outbound, and paid connected into one operating model.', pts: ['Shared lifecycle stages in the CRM', 'Outbound and paid writing to the same records', 'One pipeline view for the Monday review'], tools: ['HubSpot', 'Pipedrive', 'Make'], link: ['Case: form to CRM handoff', 'work/form-to-crm-handoff.html'] },
        { t: 'RevOps and attribution', pic: 'gauge', d: 'Stage definitions and reports that show where deals stall.', pts: ['Stage definitions sales agrees to', 'Routing with an owner per segment', 'Attribution from first touch to won'], tools: ['GA4', 'PostHog', 'HubSpot'], link: ['See Unisono', 'apps/unisono.html'] },
        { t: 'Outbound', pic: 'chat', d: 'Account lists scored on buying signals, with AI drafts a person approves.', pts: ['ICP score from real buying signals', 'A drafted first line per account', 'A human check before anything is sent'], tools: ['Apollo', 'LinkedIn', 'Claude'], link: ['See Relora', 'app.html?app=relora'] },
        { t: 'Paid decisions', pic: 'receipt', d: 'Spendra puts today’s decisions above the charts. About $5 per optimization run.', pts: ['A decision queue with the data inline', 'One row per campaign: ICP fit, ROAS, state', 'Budget and pacing alerts in the morning'], tools: ['Google Ads'], link: ['See Spendra', 'app.html?app=spendra'] },
      ],
    },
    proof: 'cost',
    case: {
      h: 'Outbound intelligence system',
      d: 'A B2B SaaS team ran outbound from spreadsheets, Apollo exports and instinct. An AI agent loop now scores the accounts and drafts the sequences.',
      cards: [
        ['gtm-1', 'Under a day', 'From list to sent sequence. It took two to three weeks.'],
        ['gtm-2', 'Scored on real signals', 'A cold list becomes scored accounts and drafts in under an hour.'],
        ['gtm-3', 'A person approves', 'Every draft refers to that account. Nothing goes out on its own.'],
      ],
    },
    faq: [
      ['What does a GTM audit actually cover?', 'The CRM data model, lifecycle stages, routing, attribution and the outbound stack. I trace one real deal end to end and show you the exact point where the signal drops.'],
      ['How fast do I see something?', 'You get the diagnosis within two weeks. Fixes ship as they are ready, not in one release at the end.'],
      ['Do you work with companies under 2M ARR?', 'Rarely. Below that mark, the offer usually holds growth back, so rebuilding GTM systems is the wrong place to spend.'],
      ['Do you hand it over or run it?', 'Both work. I build it, run it until the numbers hold, then hand it over with the documentation.'],
    ],
    cta: 'Show me where your pipeline leaks',
    related: [['Case', 'Form-to-CRM handoff', 'work/form-to-crm-handoff.html'], ['App', 'Vetta', 'apps/vetta.html'], ['Note', 'Put a review step before an AI-driven CRM update', 'insights/ai-review-before-crm-write.html']],
  },

  marketing: {
    key: 'marketing',
    title: 'Marketing',
    description: 'Every channel I run shows its deals in the CRM. If it can’t, I fix the tracking or cut it. Marketing for B2B SaaS past 2M ARR.',
    kick: 'For B2B SaaS past 2M ARR',
    h1: ['Marketing traced', 'to pipeline'],
    lede: 'Every channel I run shows its deals in the CRM. If it can’t, I fix the tracking or cut it.',
    builds: {
      h: ['Marketing', 'I build'],
      items: [
        { t: 'Positioning', pic: 'keys', d: 'One sentence on who you are for and why you win. The site, the deck and outbound all use it.', pts: ['One positioning sentence', 'A message house for site and sales', 'Homepage rewritten around it'], tools: ['Claude', 'Notion'], link: ['See Woody', 'app.html?app=woody'] },
        { t: 'Traceable demand', pic: 'funnel', d: 'Channels and content tagged so every lead shows its source in the CRM.', pts: ['Source rules shared by the CRM and analytics', 'Content mapped to pipeline stages', 'A monthly channel review'], tools: ['Google Ads', 'GA4'], link: ['See Unisono', 'apps/unisono.html'] },
        { t: 'Point of view', pic: 'chat', d: 'I publish one piece a week on LinkedIn and the blog. Sales picks the topics with me.', pts: ['Content pillars set with sales', 'A weekly publishing rhythm', 'A voice check before anything is published'], tools: ['LinkedIn', 'Figma'], link: ['Read the notes', 'insights.html'] },
      ],
    },
    proof: 'pov',
    case: {
      h: 'Full-stack growth system',
      d: 'A mid-market B2B SaaS ran one-off campaigns with no operating model underneath. I built five layers and shipped them together.',
      /* no figures here: Wojciech, 15.12.2026; the result is said in words */
      cards: [
        ['mkt-1', 'Five layers, one model', 'Analytics ties all of them to revenue.'],
        ['mkt-2', 'A written-off segment buys again', 'Winback brought back a dormant segment.'],
        ['mkt-3', 'The whole pipeline in view', 'For the first time.'],
      ],
    },
    faq: [
      ['Do you do content or paid?', 'Both, when they feed the same pipeline. I will not run paid into a funnel that cannot convert, and I will not write content that no one has a reason to find.'],
      ['What if we already have an agency?', 'Then I work on the layer above them: positioning, the offer, and the measurement that tells you whether their work pays. Agencies execute better when the brief is right.'],
      ['How do you measure marketing that has no direct attribution?', 'By what moves pipeline. I set the model up front so we agree on what counts before the spend starts.'],
    ],
    cta: 'Show me which channel pays',
    related: [['App', 'Unisono', 'apps/unisono.html'], ['Case', 'Industry landing pages', 'work/industry-landing-pages.html'], ['Case', 'Multichannel data engine', 'work/multichannel-data-engine.html']],
  },

  growth: {
    key: 'growth',
    title: 'Growth',
    description: 'One test a week on the step that leaks the most, measured in revenue. Growth for B2B SaaS past 2M ARR: activation, retention and paid conversion.',
    kick: 'For B2B SaaS past 2M ARR',
    h1: ['Growth measured', 'in revenue'],
    lede: 'One test a week on the step that leaks the most. I measure the result in revenue.',
    builds: {
      h: ['How it', 'runs'],
      items: [
        { t: 'Weekly experiments', pic: 'toggle', d: 'One weekly test from a ranked backlog, measured in revenue.', pts: ['A backlog ranked by impact, confidence and ease', 'One test a week', 'Results measured in revenue'], tools: ['PostHog', 'GA4'], link: ['See Eligo', 'apps/eligo.html'] },
        { t: 'Activation and retention', pic: 'bars', d: 'I define the activation event, track it in PostHog and fix the step where users drop.', pts: ['The activation event, defined and tracked', 'Weekly cohorts in PostHog', 'Fixes for the step where users drop'], tools: ['Supabase', 'PostHog'], link: ['See Dacapo', 'app.html?app=dacapo'] },
        { t: 'Lifecycle messaging', pic: 'letter', d: 'Emails and in-app messages triggered by what users do, set up once in the CRM.', pts: ['Triggers set by what users do', 'Messages set up once in the CRM', 'Every branch reported in the CRM'], tools: ['Slack', 'Notion', 'Make'], link: ['Case: lifecycle interventions', 'work/lifecycle-intervention-design.html'] },
      ],
    },
    proof: 'cohort',
    case: {
      h: 'Revenue architecture',
      d: 'A vertical SaaS near Series A needed its founder in every larger deal. I rebuilt the commercial model for scale.',
      cards: [
        ['gro-1', 'Deals close without the founder', 'The founder joins strategic accounts only.'],
        ['gro-2', 'More of the right leads', 'Three customer profiles instead of a broad one.'],
        ['gro-3', 'Faster to a signature', 'In the primary customer segment.'],
      ],
    },
    faq: [
      ['Is this growth hacking?', 'No. Growth hacking looks for tricks. I find the step in the funnel that leaks the most and fix it, usually activation.'],
      ['What do you need from us to start?', 'Access to the analytics, the CRM, and one hour with whoever knows why the numbers look the way they do.'],
      ['How do you decide what to test first?', 'By the size of the leak. The cheapest experiment on the smallest step is a waste of a sprint.'],
    ],
    cta: 'Show me the step that leaks',
    related: [['Note', 'Measure activation with a mature denominator', 'insights/measure-mature-cohorts.html'], ['App', 'Eligo', 'apps/eligo.html'], ['Case', 'Ecommerce funnel diagnosis', 'work/ecommerce-funnel-diagnosis.html']],
  },
};
