/**
 * The company pages under work/: one per role on About. No imports, so scripts/company-shells.mjs can read it too.
 *
 * Every sentence restates something already published: a bullet in cv.ts, the sector line on the live About page, or
 * a live Insights article about that company (codilime: lead-scoring-that-survives-sales, tekhuset:
 * nordic-market-entry-unknown-brand, sentione: cee-b2b-saas-international-gtm). Title and period come from `roles`.
 *
 * Percentages stay off these pages until each has a definition, a period and a source (the same rule as receipts.tsx).
 * These pages are roles with a name on them. The practice cases under work/ are anonymous, so neither links to the other.
 */
export interface Company {
  /** file name under work/ */
  slug: string;
  /** key in `roles` (about.ts) */
  key: string;
  name: string;
  /** the <title>, without the name of the site */
  title: string;
  description: string;
  sector: string;
  h1: string;
  lede: string;
  did: [string, string][];
  /** names in `references` (about.ts), people who worked with me there */
  refs?: string[];
  /** label, title, address: at most two */
  read?: [string, string, string][];
  /** file stem in public/revolution/h/foto, with a -720 and (unless small) a -1200 version */
  photo: string;
  small?: boolean;
}

const LIVE = 'https://wojciech.io/insights/';

export const COMPANIES: Company[] = [
  {
    slug: 'codilime', key: 'codilime', name: 'CodiLime', title: 'CodiLime: lead scoring and enterprise GTM',
    description: 'A lead score, a funnel dashboard and pages for technical buyers at CodiLime, a B2B technology services company.',
    sector: 'B2B technology services',
    h1: 'Which account to call first',
    lede: 'CodiLime sells cloud and network security work to technical buyers. I built the lead score, and the funnel dashboard that went out with it.',
    did: [
      ['Lead scoring', 'The score sets account priority. The dashboard shows whether that account got worked, and how fast.'],
      ['One enterprise plan', 'Content, SEO, paid tests, lifecycle emails and sales follow-up, planned together.'],
      ['Pages for technical buyers', 'Materials, landing pages and conversion paths for the cloud and security offers.'],
      ['Weekly pipeline review', 'Campaign data went into a weekly review, and revenue decisions came out of it.'],
    ],
    read: [['Article', 'Lead scoring that survives contact with sales', 'insight.html'], ['Article', 'Put a review step before an AI-driven CRM update', 'insights/ai-review-before-crm-write.html']],
    photo: 'codilime-2',
  },
  {
    slug: 'webwave', key: 'webwave', name: 'WebWave', title: 'WebWave: from first visit to paid plan',
    description: 'Positioning, acquisition sprints and growth reporting for WebWave, an AI website builder.',
    sector: 'AI website builder',
    h1: 'From first visit to paid plan',
    lede: 'WebWave is an AI website builder. I worked on how it presents itself, how people start a trial and what they hear after signing up.',
    did: [
      ['Positioning', 'I rewrote the AI message around three things: using the builder, starting a trial and bringing in partners.'],
      ['Acquisition sprints', 'Paid, SEO, activation emails and onboarding inside the product.'],
      ['Growth reporting', 'One report covers visitor quality, trial starts, paid plans and campaign ROI.'],
      ['One message after sign-up', 'Website funnels, CRM follow-up and onboarding messages follow one path to conversion.'],
    ],
    read: [['Article', 'Measure activation with a mature denominator', 'insights/measure-mature-cohorts.html']],
    photo: 'webwave-1',
  },
  {
    slug: 'tekhuset', key: 'tekhuset', name: 'Tekhuset', title: 'Tekhuset: Nordic growth for IVISKIN and Neatsvor',
    description: 'Reporting on margin, checkout, product pages and search for two brands new to Nordic buyers.',
    sector: 'Nordic ecommerce',
    h1: 'An unknown brand loses at checkout',
    lede: 'I ran Nordic growth for IVISKIN and Neatsvor. Both stores had to earn trust before more traffic was worth buying.',
    did: [
      ['Reporting on margin', 'I rebuilt the analytics so trading decisions start from ad spend, conversion and margin together.'],
      ['Checkout first', 'I worked on checkout, product pages and tracking, then kept running experiments in the store.'],
      ['Search results', 'Top search positions grew across the Nordic stores.'],
      ['Two brands, one owner', 'SEO, PPC, conversion and merchandising for both brands were my job.'],
    ],
    refs: ['Johanna Elise Adolfsen', 'Ida Sofie Fritzø Visnes'],
    read: [['Article', 'Selling into the Nordics when nobody there has heard of you', `${LIVE}nordic-market-entry-unknown-brand/`], ['Article', 'Find the ecommerce step worth testing', 'insights/find-ecommerce-friction.html']],
    photo: 'tekhuset-1',
  },
  {
    slug: 'sentione', key: 'sentione', name: 'SentiOne', title: 'SentiOne: five markets, one weekly rhythm',
    description: 'International growth at SentiOne across the EU, UK, US, LATAM and the UAE, run as one operation.',
    sector: 'B2B SaaS, social listening and conversational AI',
    h1: 'Five markets, one weekly rhythm',
    lede: 'A buyer in Chicago has no reference point for a software company from Central Europe. I ran growth in the EU, UK, US, LATAM and the UAE as one operation.',
    did: [
      ['One rhythm', 'The same weekly routine, the same pipeline definitions and one log of experiments in every market.'],
      ['Local in three places', 'We adapted the proof, the way the problem is described and the buying process. The rest stayed shared.'],
      ['Category content', 'SEO, category content and analyst education put SentiOne into the words each market already used.'],
      ['Experiments', 'Messages followed the product roadmap. Lifecycle, landing page and offer tests ran alongside.'],
      ['Named accounts in the UAE', 'Buyers in the Gulf reward depth over reach, so the work there was account-based.'],
    ],
    refs: ['Daniel Kajak', 'Martyna Knitter', 'Felix Ostrowicki'],
    read: [['Article', 'Running GTM for a CEE B2B SaaS across five markets at once', `${LIVE}cee-b2b-saas-international-gtm/`]],
    photo: 'sentione-1',
  },
  {
    slug: 'gi-group', key: 'gigroup', name: 'Gi Group Holding', title: 'Gi Group Holding: AI for HR operations',
    description: 'AI initiatives, HR process mapping and adoption programs across country units at Gi Group Holding.',
    sector: 'HR tech and enterprise AI',
    h1: 'AI for HR teams, country by country',
    lede: 'I led the AI initiatives and the internal innovation roadmap for HR operations at Gi Group Holding.',
    did: [
      ['Process map', 'I mapped HR processes across country units, shared services, recruiting and delivery.'],
      ['From idea to pilot', 'AI use cases became recruiting pilots and service workflows.'],
      ['Adoption', 'I ran programs for executives, operations teams, change leads and local markets, and prepared the materials.'],
    ],
    read: [['Article', 'Put a review step before an AI-driven CRM update', 'insights/ai-review-before-crm-write.html']],
    photo: 'gigroup-1', small: true,
  },
  {
    slug: 'getresponse', key: 'getresponse', name: 'GetResponse', title: 'GetResponse: lifecycle marketing after sign-up',
    description: 'Segmentation, retention programs and CRM rules for lifecycle marketing at GetResponse.',
    sector: 'Email and marketing automation',
    h1: 'What a customer hears after signing up',
    lede: 'GetResponse is a global email and marketing automation company. I ran its lifecycle marketing, from onboarding to expansion.',
    did: [
      ['Segments and tests', 'CRM segmentation, A/B tests and one way to measure campaigns globally.'],
      ['Keeping customers', 'Programs by region, language, cohort and funnel stage.'],
      ['Tied to a step', 'Every journey had a job: onboarding, activation, trial to paid or expansion.'],
      ['Rules for the CRM', 'Segments, send cadence, campaign QA and reporting followed the same routine.'],
    ],
    refs: ['Sławomir Sulikowski', 'Rob Sikorski', 'Piotr Sobczyk'],
    read: [['Article', 'Build email segments a reviewer can audit', 'insights/overlap-safe-email-audiences.html']],
    photo: 'getresponse-1',
  },
  {
    slug: 'marquard-media', key: 'marquard', name: 'Marquard Media Group', title: 'Marquard Media Group: nine portals, one strategy',
    description: 'One digital strategy, rebuilt SEO and shared attribution reporting for nine portals at Marquard Media Group.',
    sector: 'Media group',
    h1: 'Nine portals, one strategy',
    lede: 'Cosmopolitan, Esquire and Harper’s Bazaar were among the titles. I was responsible for the digital strategy of all nine portals.',
    did: [
      ['Strategy', 'SEO, UX, PPC, audience growth and monetization, planned together.'],
      ['SEO rebuilt', 'I changed how the portals worked on search: visibility, technical upkeep and the pace of publishing.'],
      ['One attribution report', 'Editorial, product and sales made decisions from the same numbers.'],
      ['Many owners', 'I coordinated digital teams, vendors, editors and brand owners.'],
    ],
    read: [['Article', 'Measure AI search visibility with repeatable questions', 'insights/evaluate-ai-search-visibility.html']],
    photo: 'marquard-1',
  },
  {
    slug: 'lilla-house', key: 'lilla', name: 'Lilla House Digital', title: 'Lilla House Digital: leads for local property',
    description: 'SEO, paid campaigns and offer pages for local property at Lilla House Digital.',
    sector: 'SEO, paid, social and content',
    h1: 'Leads for local property',
    lede: 'I was Head of Marketing at Lilla House Digital. The work was property offers, sold locally.',
    did: [
      ['Search and paid', 'I built lead generation from SEO and paid ads, down to the sales page.'],
      ['Offer pages', 'I improved the pages, the tracking and the local content, with lead quality in mind.'],
    ],
    photo: 'lilla-1',
  },
  {
    slug: 'city-of-lodz', key: 'lodz', name: 'City of Łódź Office', title: 'City of Łódź: eight years of city communication',
    description: 'City brand, PR campaigns, media relations and crisis communication at the City of Łódź Office.',
    sector: 'Public sector, brand and PR',
    h1: 'Eight years of speaking for a city',
    lede: 'I led marketing communication and PR at the City of Łódź Office.',
    did: [
      ['City brand', 'Brand communication, PR campaigns and the story told to the city’s stakeholders.'],
      ['Press and crisis', 'Media relations, crisis communication and public messages across city projects.'],
    ],
    photo: 'lodz-1',
  },
  {
    slug: 'mbank', key: 'mbank', name: 'mBank', title: 'mBank: retail banking launches',
    description: 'Product launches, branch campaigns and sales materials in retail banking at mBank.',
    sector: 'Retail banking',
    h1: 'Retail banking launches',
    lede: 'I was a Retail Marketing Specialist at mBank, early in my career.',
    did: [
      ['Launches', 'I coordinated retail launches, branch campaigns and product communication.'],
      ['Sales materials', 'I supported acquisition and sales materials, and the rollout of customer offers.'],
    ],
    refs: ['Dariusz Gołębiewski'],
    photo: 'mbank-3',
  },
  {
    slug: 'lcdnikp', key: 'lcdnikp', name: 'LCDNiKP', title: 'LCDNiKP: teaching IT to adults',
    description: 'Practical IT, CMS and web design classes for adult learners and public courses at LCDNiKP.',
    sector: 'Adult education',
    h1: 'Teaching adults to build a website',
    lede: 'I taught practical IT, CMS and web design to adult learners and on public courses.',
    did: [
      ['Classes', 'Practical IT, CMS and web design.'],
      ['Course materials', 'I prepared materials on office tools, internet services and publishing.'],
    ],
    photo: 'lcdnikp-2',
  },
];

export const BASE = 'https://wojciech.io/revolution/';
export const companyHref = (slug: string) => `work/${slug}.html`;
export const companyUrl = (slug: string) => `${BASE}${companyHref(slug)}`;
/** The page of a role, by its key in about.ts. */
export const hrefOfRole = (key: string) => {
  const c = COMPANIES.find((x) => x.key === key);
  if (!c) throw new Error(`companies.ts has no page for the role ${key}`);
  return companyHref(c.slug);
};

export const jsonLd = (c: Company) => [{
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', `${BASE}index.html`], ['Cases', `${BASE}cases.html`], [c.name, companyUrl(c.slug)]]
    .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
}];
