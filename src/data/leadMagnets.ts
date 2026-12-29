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
  /** Three points out of the files, word for word or shortened. They stand on the picture of the file they come from. */
  points: string[];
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
      'A 15-point checklist and a test-submission sheet that show whether a website inquiry reaches your CRM with its source, an owner and a response clock. Run it on one form in an afternoon.',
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
    points: ['7. One written routing rule decides the owner.', '8. A fallback owner catches the no-match case.', '12. A repeat submission links to the existing person or company.'],
    related: [
      { kind: 'Case', title: 'Form-to-CRM handoff', href: '/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Leads go cold after the first call', href: '/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Your CRM is an expensive address book', href: '/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
    card: {
      description:
        'A 15-point checklist and a test-submission sheet that show whether a website inquiry reaches your CRM with its source, owner, and response clock.',
      tags: ['RevOps', 'CRM', 'Forms', 'Checklist'],
      label: 'Get the audit',
    },
  },
  {
    slug: 'review-gate-for-ai-crm-writes',
    title: 'Review gate for AI that writes to your CRM',
    inShort:
      'Ten rules, a write-proposal schema, and an evaluator prompt that stop an AI step from updating your CRM until a reviewer approves a specific version. Built for agents that draft lead and meeting updates.',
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
        note: 'A valid proposal for a fictional inquiry',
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
      body: 'Have an AI step that drafts CRM updates? In five business days, I test its write boundary, evidence handling, and approval flow against ambiguous inputs, then deliver a ranked list of gaps. Fixed scope, read-only.',
    },
    cta: {
      heading: 'Want me to audit your AI step in a week?',
      button: 'Book a call',
    },
    meta: {
      title: 'Review gate for AI that writes to your CRM',
      description:
        'Ten rules, a write-proposal schema, and an evaluator prompt that put a human reviewer between an AI draft and any CRM update.',
    },
    cover: 'claude-duet-consent-boundary',
    published: '2026-11-20',
    updated: '2026-12-22',
    kind: 'Schema and rules',
    points: ['2. One write boundary.', '4. Every value needs evidence.', '8. Approval binds to a revision and an action.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: the consent boundary is the real product', href: '/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Fix the CRM without starting over', href: '/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'Why CRM-first beats prompt-first in AI adoption', href: '/insights/crm-first-ai-adoption/' },
    ],
    card: {
      description:
        'Ten rules, a write-proposal schema, and an evaluator prompt that stop an AI step from updating your CRM until someone approves a specific version.',
      tags: ['AI agents', 'CRM', 'Schema', 'Prompt'],
      label: 'Open the kit',
    },
  },
  {
    slug: 'ai-search-visibility-test-set',
    title: 'AI search visibility test set',
    inShort:
      'A sheet of 30 repeatable buyer questions and a counting method to check whether AI answers cite the right page on your site and drive visits. Run it monthly, changing one thing at a time.',
    files: [
      {
        href: '/downloads/ai-search-visibility-test-set/ai-search-visibility-method.md',
        label: 'Method',
        note: 'Question clusters, definitions, counting, visits (Markdown)',
      },
      {
        href: '/downloads/ai-search-visibility-test-set/test-set-30-questions.csv',
        label: '30-question sheet',
        note: 'Templates with filled fictional examples (CSV)',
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
        'A 30-question sheet, counting method, and monthly log to check whether AI answers cite the right page on your site and drive visits.',
    },
    cover: 'agentic-visibility-ai-agents-as-customers',
    published: '2026-11-20',
    updated: '2026-12-22',
    kind: 'Test set',
    points: ['Mention', 'Correct citation', 'Correct answer'],
    related: [
      { kind: 'Article', title: 'AI agents are becoming your customers', href: '/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing traced to pipeline', href: '/marketing/' },
      { kind: 'Problem', title: 'Nobody trusts the numbers', href: '/solutions/nobody-trusts-the-number/' },
    ],
    card: {
      description:
        'A sheet of 30 repeatable buyer questions and a method to count AI citations and the visits they bring.',
      tags: ['AI search', 'GEO', 'SEO', 'Workbook'],
      label: 'Get the test set',
    },
  },
  {
    slug: 'wordpress-migration-checklist',
    title: 'WordPress migration checklist',
    inShort:
      'A 20-point checklist and a redirect map template for moving a company site off WordPress without losing search traffic, content, or consent. Start weeks before the domain switch and run a final pass the day before.',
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
    points: ['1. Every old URL is in one list.', '3. Every URL has a decision.', '6. Every redirect reaches a live page in one hop.'],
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
      'A spreadsheet that turns every paid software tool into one monthly line item and checks it against your books once a month. You see the monthly total, how much of it is estimated, and which charges nobody can explain.',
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
        note: 'The same sample rows with monthly costs calculated (CSV)',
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
        'A spreadsheet template that turns every software tool into one monthly line, reconciled against your books with estimates totaled separately.',
    },
    cover: 'saas-tool-costs-ledger-growth-dashboard',
    published: '2026-12-20',
    updated: '2026-12-22',
    kind: 'Spreadsheet template',
    points: ['1. One row per tool, free ones too.', '3. Say how sure you are.', '4. The books never overwrite the ledger.'],
    related: [
      { kind: 'Case', title: 'Tool cost ledger and growth dashboard', href: '/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Know what your SaaS tools cost, and trust the growth numbers', href: '/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nobody trusts the numbers', href: '/solutions/nobody-trusts-the-number/' },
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
