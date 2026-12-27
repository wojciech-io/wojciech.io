// Lead magnets: checklists, schemas and sheets that sit under /resources/<slug>/.
// One data file feeds the page template (src/pages/resources/[slug].astro), the
// /resources/ index cards and the tests, so copy and file lists cannot drift.
//
// Rules (docs/10-tone-of-voice.md, plan of 2026-11-20):
// - Only fictional data. No client names, no results quoted as outcomes.
// - Exactly one call to action per page: the booking link. The sign-up form is
//   the gate for a download, not a second call to action.
// - `gated: true` shows the AI Espresso sign-up first and reveals the files after
//   it succeeds. This is a soft gate: the files are static and their URLs are
//   public. A hard gate needs the mailing app to deliver the file after the
//   double opt-in confirmation.

export interface MagnetFile {
  /** Path under /public, served as-is. */
  href: string;
  label: string;
  /** Short description of what is inside. */
  note: string;
}

export interface LeadMagnet {
  slug: string;
  title: string;
  /** One or two sentences. The answer comes before the description. */
  inShort: string;
  /** Four to six points on what the reader gets. */
  gets: string[];
  files: MagnetFile[];
  gated: boolean;
  /** Extra block above the call to action. Omitted on pages without an offer. */
  offer?: { heading: string; body: string };
  cta: { heading: string; button: string };
  meta: { title: string; description: string };
  /** Id of its picture, see `drawnCover`. */
  cover: string;
  /** First published, and the last day the page or a file changed (YYYY-MM-DD). Shown on the page and in its data. */
  published: string;
  updated: string;
  /** What the files are, for `learningResourceType`. */
  kind: string;
  /** Three points out of the files, word for word or shortened, so a visitor sees the quality before signing up. */
  sample: { heading: string; items: { t: string; d: string }[] };
  /** Pages on this site about the same problem. */
  related: { kind: 'Case' | 'Problem' | 'Article' | 'Service'; title: string; href: string }[];
  /** Short label for the /resources/ card. */
  card: { description: string; tags: string[]; label: string };
}

/** The words of one download in another language. */
export type MagnetWords = Omit<LeadMagnet, 'slug' | 'gated' | 'cover' | 'published' | 'updated' | 'card' | 'files'> & {
  /** Label and note, in the order of the English files. */
  files: [label: string, note: string][];
};

export const LEAD_MAGNETS: LeadMagnet[] = [
  {
    slug: 'form-to-crm-handoff-audit',
    title: 'Form-to-CRM handoff audit',
    inShort:
      'A 15-point checklist and a test-submission sheet that show whether a website enquiry reaches your CRM with its source, an owner and a response clock. Run it on one form in an afternoon.',
    gets: [
      'A 15-point checklist grouped into fields, source and UTM, owner, SLA, record and test, each with a pass condition and what a failure looks like.',
      'Four points marked as stop points, because a failure there means leads can go missing. You know what to fix first.',
      'A test-submission sheet with one row per test, including the fields most setups skip: first-touch UTM, consent, measured time to owner notice, event count.',
      'Test scenarios aimed at the weak spots: a repeat visitor with no UTM, a lead that no routing rule matches, a very long message.',
      'Example rows on fictional data, so you see what a filled sheet looks like before you start.',
    ],
    files: [
      {
        href: '/downloads/form-to-crm-handoff-audit/form-to-crm-handoff-audit-checklist.md',
        label: 'Checklist',
        note: '15 points, stop rule, scoring, sheet columns (Markdown)',
      },
      {
        href: '/downloads/form-to-crm-handoff-audit/test-submission-sheet.csv',
        label: 'Test-submission sheet',
        note: 'One row per test, with fictional example rows (CSV)',
      },
    ],
    gated: true,
    offer: {
      heading: 'Audit in a week',
      body: 'Want this done for you? In five working days I test every form on your site into your CRM, rank what breaks and write the routing rule down. Fixed scope, read-only.',
    },
    cta: {
      heading: 'Want me to run this on your stack in a week?',
      button: 'Book a call',
    },
    meta: {
      title: 'Form-to-CRM handoff audit: 15-point checklist',
      description:
        'A 15-point checklist and test-submission sheet to check that a website form reaches your CRM with its source, owner and response clock.',
    },
    cover: 'page-library',
    published: '2026-11-20',
    updated: '2026-12-22',
    kind: 'Checklist',
    sample: {
      heading: 'Three of the four stop points',
      items: [
        { t: '7. One written routing rule decides the owner.', d: 'Pass if you can state the rule in one sentence per form and the CRM follows it. Fail looks like owners assigned by whoever sees the lead first.' },
        { t: '8. A fallback owner catches the no-match case.', d: 'Pass if a submission that matches no rule goes to one person or a queue someone watches daily. Fail looks like an unassigned view nobody opens.' },
        { t: '12. A repeat submission links to the existing person or company.', d: 'Pass if the same email submitting twice updates or links to one contact. Fail looks like two contacts, or a second request that silently overwrote the first.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Form-to-CRM handoff', href: '/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leads go cold after the first call', href: '/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Your CRM is an expensive address book', href: '/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
    card: {
      description:
        'A 15-point checklist and a test-submission sheet that show whether a website enquiry reaches your CRM with its source, an owner and a response clock.',
      tags: ['RevOps', 'CRM', 'Forms', 'Checklist'],
      label: 'Get the audit',
    },
  },
  {
    slug: 'review-gate-for-ai-crm-writes',
    title: 'Review gate for AI that writes to your CRM',
    inShort:
      'Ten rules, a write-proposal schema and an evaluator prompt that keep an AI step from changing your CRM until a person has approved one specific version. Built for agents that draft lead and meeting updates.',
    gets: [
      'One page of ten rules. They cover the single write boundary, evidence for every field, approval tied to a revision and a write that is safe to repeat.',
      'A JSON Schema for the proposal. It rejects a field with a value and no evidence, and an "observed" claim that came from the seller.',
      'A valid example proposal on a fictional enquiry, including the gaps and the questions that fill them.',
      'An evaluator prompt that grades a proposal against its source and reports any instruction hidden in the source text.',
      'A table of the checks your write service should run in code, and a layered test plan that starts with scripted tests and ends with a reviewed pilot.',
    ],
    files: [
      {
        href: '/downloads/review-gate-for-ai-crm-writes/review-gate-rules.md',
        label: 'Rules and test plan',
        note: 'Ten rules, write-boundary checks, layered evaluation (Markdown)',
      },
      {
        href: '/downloads/review-gate-for-ai-crm-writes/write-proposal.schema.json',
        label: 'Write-proposal schema',
        note: 'JSON Schema, draft 2020-12',
      },
      {
        href: '/downloads/review-gate-for-ai-crm-writes/example-proposal.json',
        label: 'Example proposal',
        note: 'A valid proposal on a fictional enquiry',
      },
      {
        href: '/downloads/review-gate-for-ai-crm-writes/evaluator-prompt.md',
        label: 'Evaluator prompt',
        note: 'Grades a proposal against its source',
      },
    ],
    // Schema and prompt are public on purpose: models can cite them, and the
    // sign-up gate is kept for checklists and workbooks.
    gated: false,
    offer: {
      heading: 'Audit in a week',
      body: 'Have an AI step that drafts CRM updates? In five working days I test its write boundary, evidence handling and approvals against ambiguous inputs, and give you a ranked list of gaps. Fixed scope, read-only.',
    },
    cta: {
      heading: 'Want me to audit your AI step in a week?',
      button: 'Book a call',
    },
    meta: {
      title: 'Review gate for AI that writes to your CRM',
      description:
        'Ten rules, a write-proposal schema and an evaluator prompt that put a person between an AI draft and a CRM update.',
    },
    cover: 'claude-duet-consent-boundary',
    published: '2026-11-20',
    updated: '2026-12-22',
    kind: 'Schema and rules',
    sample: {
      heading: 'Three of the ten rules',
      items: [
        { t: '2. One write boundary.', d: 'Exactly one function writes to the CRM. It accepts an approved proposal and nothing else.' },
        { t: '4. Every value needs evidence.', d: 'Every populated field carries a verbatim excerpt from the source. If you cannot point to one, the field stays empty.' },
        { t: '8. Approval binds to a revision and an action.', d: 'The reviewer approves revision N going to one destination. Any edit creates revision N+1 that needs a new approval.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: the consent boundary is the real product', href: '/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Fix the CRM without starting over', href: '/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Why CRM-first beats prompt-first in AI adoption', href: '/insights/crm-first-ai-adoption/' },
    ],
    card: {
      description:
        'Ten rules, a write-proposal schema and an evaluator prompt that keep an AI step from changing your CRM until a person has approved one version.',
      tags: ['AI agents', 'CRM', 'Schema', 'Prompt'],
      label: 'Open the kit',
    },
  },
  {
    slug: 'ai-search-visibility-test-set',
    title: 'AI search visibility test set',
    inShort:
      'A sheet of 30 repeatable buyer questions and a counting method that tell you whether AI answers cite a correct page on your site, and whether that turns into visits. Run it monthly and change one thing at a time.',
    gets: [
      '30 question templates in six clusters (problem, category, how-to, evaluation, comparison, brand), so a gain in one intent cannot hide a loss in another.',
      'Definitions for a run, a mention, a usable link, a correct citation and a correct answer, so two people count the same way.',
      'A method that sets AI citations next to the visits and next steps your analytics already measures, without treating one as the other.',
      'A monthly run log and summary sheet with example rows on a fictional company.',
      'A table that maps what you see to the first thing to check. Causes covered include an unclear page, a fact buried too low, a missing comparison page and a public URL that cannot be fetched.',
    ],
    files: [
      {
        href: '/downloads/ai-search-visibility-test-set/ai-search-visibility-method.md',
        label: 'Method',
        note: 'Question clusters, definitions, counting, visits (Markdown)',
      },
      {
        href: '/downloads/ai-search-visibility-test-set/test-set-30-questions.csv',
        label: '30-question sheet',
        note: 'Templates with fictional filled examples (CSV)',
      },
      {
        href: '/downloads/ai-search-visibility-test-set/monthly-run-log-template.csv',
        label: 'Monthly run log',
        note: 'One row per run (CSV)',
      },
      {
        href: '/downloads/ai-search-visibility-test-set/monthly-summary-template.csv',
        label: 'Monthly summary',
        note: 'One row per engine per month (CSV)',
      },
    ],
    gated: true,
    cta: {
      heading: 'Want me to run this on your pages?',
      button: 'Book a call',
    },
    meta: {
      title: 'AI search visibility test set: 30 questions and a method',
      description:
        'A 30-question sheet, counting method and monthly log to check whether AI answers cite a correct page on your site.',
    },
    cover: 'agentic-visibility-ai-agents-as-customers',
    published: '2026-11-20',
    updated: '2026-12-22',
    kind: 'Test set',
    sample: {
      heading: 'How the kit counts an answer',
      items: [
        { t: 'Mention', d: 'The answer names your brand, product or domain in its text. A mention without a link is only a mention.' },
        { t: 'Correct citation', d: 'The answer links to a working page on your domain, and the claim it attributes to that page is on it.' },
        { t: 'Correct answer', d: 'The answer contains the facts you wrote down for that question and states nothing your page contradicts.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'AI agents are becoming your customers', href: '/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing traced to pipeline', href: '/marketing/' },
      { kind: 'Problem', title: 'Nobody trusts the number', href: '/solutions/nobody-trusts-the-number/' },
    ],
    card: {
      description:
        'A sheet of 30 repeatable buyer questions and a counting method for AI citations and the visits they bring.',
      tags: ['AI search', 'GEO', 'SEO', 'Workbook'],
      label: 'Get the test set',
    },
  },
  {
    slug: 'wordpress-migration-checklist',
    title: 'WordPress migration checklist',
    inShort:
      'A 20-point checklist and a redirect map template for moving a company site off WordPress without losing search traffic, content or consent. Start it weeks before the domain switch and check it again the day before.',
    gets: [
      'A 20-point checklist in six groups: inventory, redirect map, content, consent and tracking, release and rollback, domain switch. Each point has a pass condition and what a failure looks like.',
      'Five stop points. A failure on any of them means traffic, content or consent can be lost on the day, so the domain does not switch until they pass.',
      'A redirect map template with one row per old URL: its evidence, the decision, the target, the status code and two test columns.',
      'Example rows on a fictional site, including a pattern rule, an old plugin redirect folded into one hop and a merged page that failed its first test.',
      'Checks people skip: old file URLs linked from other sites, tracking that fires before consent, and editing tools left in the production build.',
    ],
    files: [
      {
        href: '/downloads/wordpress-migration-checklist/wordpress-migration-checklist.md',
        label: 'Checklist',
        note: '20 points, stop rule, redirect map columns (Markdown)',
      },
      {
        href: '/downloads/wordpress-migration-checklist/redirect-map-template.csv',
        label: 'Redirect map template',
        note: 'One row per old URL, with fictional example rows (CSV)',
      },
    ],
    gated: true,
    cta: {
      heading: 'Moving a site soon? Want me to check your redirect map?',
      button: 'Book a call',
    },
    meta: {
      title: 'WordPress migration checklist and redirect map template',
      description:
        'A 20-point checklist and redirect map template for moving a company site off WordPress without losing search traffic, content or consent.',
    },
    cover: 'enterprise-website-replatform-without-losing-pipeline',
    published: '2026-12-20',
    updated: '2026-12-22',
    kind: 'Checklist',
    sample: {
      heading: 'Three of the twenty points',
      items: [
        { t: '1. Every old URL is in one list.', d: 'Pass if one sheet holds every URL the old site answers. Fail looks like a list built from the sitemap only, which misses most attachment and tag URLs.' },
        { t: '3. Every URL has a decision.', d: 'Pass if each row says keep, move, merge or retire, with a reason. Fail looks like “we will redirect everything to the home page”.' },
        { t: '6. Every redirect reaches a live page in one hop.', d: 'Pass if a test follows every rule and fails on a chain, a loop or a target that does not answer 200. Fail looks like a map checked by clicking ten links.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Website migration', href: '/work/website-migration/' },
      { kind: 'Article', title: 'From WordPress to Astro with an editor the team can use', href: '/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Replatforming a B2B website without losing pipeline', href: '/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
    card: {
      description:
        'A 20-point checklist and a redirect map template for moving a company site off WordPress without losing search traffic, content or consent.',
      tags: ['Website', 'SEO', 'Migration', 'Checklist'],
      label: 'Get the checklist',
    },
  },
  {
    slug: 'saas-tool-cost-ledger',
    title: 'SaaS tool cost ledger',
    inShort:
      'A spreadsheet that turns every software tool you pay for into one monthly line and checks it against the books once a month. You see the monthly total, how much of it is a guess and which lines nobody can explain.',
    gets: [
      'A workbook with five sheets: how to use it, tools, areas, summary and settings. Formulas turn yearly, per-user and foreign-currency prices into one monthly figure.',
      'A match column that compares each line with what the books say and flags the ones that differ by more than your tolerance.',
      'A summary that shows the monthly and yearly cost, the share confirmed by an invoice, the lines to explain and the amounts nobody can price.',
      'A guide with seven rules, the columns explained and a monthly routine of six steps.',
      'Twelve fictional tools as example rows, including a duplicate, an estimate, an unknown amount and a free plan with a limit.',
    ],
    files: [
      {
        href: '/downloads/saas-tool-cost-ledger/saas-tool-cost-ledger.xlsx',
        label: 'Workbook',
        note: 'Five sheets with formulas, fictional rows (Excel, opens in Google Sheets and Numbers)',
      },
      {
        href: '/downloads/saas-tool-cost-ledger/tool-cost-ledger-guide.md',
        label: 'Guide',
        note: 'Seven rules, columns, monthly routine (Markdown)',
      },
      {
        href: '/downloads/saas-tool-cost-ledger/tool-cost-ledger-sample.csv',
        label: 'Sample rows',
        note: 'The same rows with the monthly cost worked out (CSV)',
      },
    ],
    gated: true,
    cta: {
      heading: 'Want to know what your tools cost and which ones to drop?',
      button: 'Book a call',
    },
    meta: {
      title: 'SaaS tool cost ledger: a monthly spreadsheet template',
      description:
        'A spreadsheet template that turns every software tool into one monthly line, checked against the books, with the guesses counted.',
    },
    cover: 'saas-tool-costs-ledger-growth-dashboard',
    published: '2026-12-20',
    updated: '2026-12-22',
    kind: 'Spreadsheet template',
    sample: {
      heading: 'Three of the seven rules',
      items: [
        { t: '1. One row per tool, free ones too.', d: 'A free plan with a usage limit is a cost waiting to happen. If it is not on the list, nobody notices when it starts to charge.' },
        { t: '3. Say how sure you are.', d: 'An unknown amount stays marked as unknown. Never type a zero to make the total look complete.' },
        { t: '4. The books never overwrite the ledger.', d: 'Change the ledger only after a person has looked at the difference and knows the reason: more seats, a price change, a late invoice.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Tool cost ledger and growth dashboard', href: '/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Know what your SaaS tools cost, and trust the growth numbers', href: '/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nobody trusts the number', href: '/solutions/nobody-trusts-the-number/' },
    ],
    card: {
      description:
        'A spreadsheet that turns every software tool you pay for into one monthly line and checks it against the books once a month.',
      tags: ['Finance', 'SaaS', 'Tools', 'Workbook'],
      label: 'Get the template',
    },
  },
];

export function getMagnet(slug: string): LeadMagnet | undefined {
  return LEAD_MAGNETS.find((m) => m.slug === slug);
}

/**
 * The downloads in one language: slugs, pictures and the gate from here, words from `words`, files from
 * public/downloads/<lang>/. `published` is the day those pages and files first went live.
 */
export function magnetsInLanguage(lang: string, published: string, words: Record<string, MagnetWords>): LeadMagnet[] {
  return LEAD_MAGNETS.map((en) => {
    const { files, ...rest } = words[en.slug];
    return {
      ...en,
      ...rest,
      published,
      updated: en.updated > published ? en.updated : published,
      files: files.map(([label, note], i) => ({ label, note, href: en.files[i].href.replace('/downloads/', `/downloads/${lang}/`) })),
    };
  });
}
