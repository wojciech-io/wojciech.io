/**
 * The company pages under work/: one per role on About. No imports, so scripts/company-shells.mjs can read it too.
 *
 * Every sentence restates something already published: a bullet in cv.ts, the sector line on the live About page, or
 * a live Insights article about that company (codilime: lead-scoring-that-survives-sales, tekhuset:
 * nordic-market-entry-unknown-brand, sentione: cee-b2b-saas-international-gtm). Title and period come from `roles`.
 *
 * `stats` (16.12.2026, his request): `mine` are results and scope already public on wojciech.io/cv and /about, in his
 * words; the others describe the company, not him, each read on the company's own page that day. Never mix the two.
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
  /** the shorter line under the title when a film fills the first screen (the page has no lede then) */
  line?: string;
  did: [string, string][];
  /** whose the numbers are, the numbers (a result also says what brought it, from the same cv.ts bullet), their source;
      `covers`: points of `did` the results already tell, left out beside them */
  stats?: { of: 'results' | 'scope' | 'promoted' | 'company'; items: [string, string, string?, [string, string]?][]; src?: [string, string]; covers?: string[] };
  /** the brands that belonged to the company; `h` evens out the logos: a wordmark in capitals and one with a round badge */
  brands?: { src: string; site: string; alt: string; h: number }[];
  /** names in `references` (about.ts), people who worked with me there */
  refs?: string[];
  /** label, title, address: at most two */
  read?: [string, string, string][];
}

const LIVE = 'https://wojciech.io/insights/';

export const COMPANIES: Company[] = [
  {
    slug: 'codilime', key: 'codilime', name: 'CodiLime', title: 'CodiLime: lead scoring and enterprise GTM',
    description: 'A lead score, a funnel dashboard and pages for technical buyers at CodiLime, a B2B technology services company.',
    sector: 'B2B technology services',
    h1: 'Which account to call first',
    lede: 'CodiLime sells cloud and network security work to technical buyers. I built the lead score, and the funnel dashboard that went out with it.',
    line: 'I built their lead score and the funnel dashboard.',
    stats: { of: 'company', items: [['250', 'engineers'], ['>90%', 'of clients are based in Silicon Valley']], src: ['codilime.com', 'https://codilime.com/about/'] },
    did: [
      ['Lead scoring', 'The score sets account priority. The dashboard shows whether that account got worked, and how fast.'],
      ['One enterprise plan', 'Content, SEO, paid tests, lifecycle emails and sales follow-up, planned together.'],
      ['Pages for technical buyers', 'Materials, landing pages, and conversion paths for cloud and security offers.'],
      ['Weekly pipeline review', 'Campaign data went into a weekly review, and revenue decisions came out of it.'],
    ],
    read: [['Article', 'Lead scoring that survives contact with sales', 'insight.html'], ['Article', 'Put a review step before an AI-driven CRM update', 'insights/ai-review-before-crm-write.html']],
  },
  {
    slug: 'webwave', key: 'webwave', name: 'WebWave', title: 'WebWave: from first visit to paid plan',
    description: 'Positioning, acquisition sprints and growth reporting for WebWave, an AI website builder.',
    sector: 'AI website builder',
    h1: 'From first visit to paid plan',
    lede: 'Six months of growth and GTM advisory for an AI website builder. I worked on positioning, plus the trial and post-signup messaging.',
    line: 'I advised an AI website builder on growth and GTM for six months.',
    stats: { of: 'company', items: [['550k+', 'users'], ['94', 'countries with customers'], ['2023', 'joined the WeNet group', '', ['antyweb.pl', 'https://antyweb.pl/webwave-dolacza-do-grupy-wenet']]], src: ['webwave.me', 'https://webwave.me/about-us'] },
    did: [
      ['Positioning', 'I rewrote the AI messaging around three things: using the builder, starting a trial, and bringing in partners.'],
      ['Acquisition sprints', 'Paid acquisition, SEO, activation emails, and in-product onboarding.'],
      ['Growth reporting', 'One report covers visitor quality, trial starts, paid plans and campaign ROI.'],
      ['One message after sign-up', 'Website funnels, CRM follow-up and onboarding messages follow one path to conversion.'],
    ],
    read: [['Article', 'Measure activation with a mature denominator', 'insights/measure-mature-cohorts.html']],
  },
  {
    slug: 'tekhuset', key: 'tekhuset', name: 'Tekhuset', title: 'Tekhuset: Nordic growth for IVISKIN and Neatsvor',
    description: 'Reporting on margin, checkout, product pages and search for two brands new to Nordic buyers.',
    sector: 'Nordic ecommerce',
    h1: 'An unknown brand loses at checkout',
    lede: 'At Tekhuset I was responsible for two brands new to Nordic buyers: IVISKIN and Neatsvor.',
    stats: { of: 'results', items: [['+25%', 'conversion in the Nordic stores', 'Checkout, product pages, and tracking came first, then store tests.'], ['Top 3', 'in Nordic search results', 'IVISKIN and Neatsvor climbed into the top 3 and top 5.', ['LinkedIn', 'https://www.linkedin.com/in/wojciech-luszczynski/']]], src: ['wojciech.io/cv', 'https://wojciech.io/cv/'], covers: ['Checkout first', 'Search results'] },
    did: [
      ['Reporting on margin', 'I rebuilt the analytics so trading decisions start from ad spend, conversion and margin together.'],
      ['Checkout first', 'I worked on checkout, product pages and tracking, then kept running experiments in the store.'],
      ['Search results', 'Top search positions grew across the Nordic stores.'],
      ['Two brands, one owner', 'I owned SEO, PPC, conversion, and merchandising for both brands.'],
    ],
    brands: [{ src: '/revolution/h/img/iviskin.svg', site: 'https://iviskin.no', alt: 'IVISKIN', h: 21 }, { src: '/revolution/h/img/neatsvor.svg', site: 'https://neatsvor.no', alt: 'Neatsvor', h: 28 }],
    refs: ['Johanna Elise Adolfsen', 'Ida Sofie Fritzø Visnes'],
    read: [['Article', 'Selling into the Nordics when nobody there has heard of you', `${LIVE}nordic-market-entry-unknown-brand/`], ['Article', 'Find the ecommerce step worth testing', 'insights/find-ecommerce-friction.html']],
  },
  {
    slug: 'sentione', key: 'sentione', name: 'SentiOne', title: 'SentiOne: five markets, one weekly rhythm',
    description: 'International growth at SentiOne across the EU, UK, US, LATAM and the UAE, run as one operation.',
    sector: 'B2B SaaS, social listening and conversational AI',
    h1: 'Five markets, one weekly rhythm',
    lede: 'A buyer in Chicago has no reference point for a software company from Central Europe. I ran growth in the EU, UK, US, LATAM and the UAE as one operation.',
    line: 'I ran growth in all five markets as one operation.',
    stats: { of: 'results', items: [['+80%', 'new customers', 'Launch messages tied to the product roadmap, and tests across the customer lifecycle.'], ['+50%', 'website traffic', 'SEO, articles that explain the category, and work with analysts.'], ['+20%', 'sales', 'Tests of landing pages and offers.']], src: ['wojciech.io/cv', 'https://wojciech.io/cv/'], covers: ['Category content', 'Experiments'] },
    did: [
      ['One rhythm', 'The same weekly routine, the same pipeline definitions and one log of experiments in every market.'],
      ['Local in three places', 'We adapted the proof, problem framing, and buying process, while keeping the rest shared.'],
      ['Category content', 'SEO, category content, and analyst education matched SentiOne to the language each market already used.'],
      ['Experiments', 'Messaging followed the product roadmap. Lifecycle, landing page, and offer tests ran alongside.'],
      ['Named accounts in the UAE', 'Buyers in the Gulf reward depth over reach, so the work there was account-based. In 2022 e& enterprise became a partner and offered SentiOne Automate to its own customers.'],
    ],
    refs: ['Daniel Kajak', 'Martyna Knitter', 'Felix Ostrowicki'],
    read: [['Article', 'Running GTM for a CEE B2B SaaS across five markets at once', `${LIVE}cee-b2b-saas-international-gtm/`]],
  },
  {
    slug: 'gi-group', key: 'gigroup', name: 'Gi Group Holding', title: 'Gi Group Holding: AI for HR operations',
    description: 'AI initiatives, HR process mapping and adoption programs across country units at Gi Group Holding.',
    sector: 'HR tech and enterprise AI',
    h1: 'AI for HR teams, country by country',
    lede: 'A one-year contract in Milan, partly remote. I built the AI roadmap for HR and recruitment operations.',
    line: 'I built the AI roadmap for HR and recruitment operations.',
    stats: { of: 'company', items: [['34', 'countries'], ['8k+', 'people'], ['20k+', 'client companies']], src: ['gigroupholding.com, 2022', 'https://web.archive.org/web/20250119072613/https://www.gigroupholding.com/fy2022-performance-results-gi-group-holding-2'] },
    did: [
      ['Process map', 'I mapped HR processes across country units, shared services, recruiting and delivery.'],
      ['From idea to pilot', 'AI use cases became recruiting pilots and service workflows.'],
      ['Plans with risk controls', 'Each use case got a project plan, risk controls and a rollout roadmap, agreed with suppliers and local market owners.'],
      ['Adoption', 'I ran programs and prepared the materials for executives, operations teams, change leads, and local markets.'],
    ],
    read: [['Article', 'Put a review step before an AI-driven CRM update', 'insights/ai-review-before-crm-write.html']],
  },
  {
    slug: 'getresponse', key: 'getresponse', name: 'GetResponse', title: 'GetResponse: lifecycle marketing after sign-up',
    description: 'Segmentation, retention programs and CRM rules for lifecycle marketing at GetResponse.',
    sector: 'Email and marketing automation',
    h1: 'What a customer hears after signing up',
    lede: 'GetResponse is a global email and marketing automation company. I ran its lifecycle marketing, from onboarding to expansion.',
    line: 'I ran lifecycle marketing there, from onboarding to expansion.',
    stats: { of: 'company', items: [['350k+', 'customers worldwide'], ['183', 'countries'], ['27', 'languages in the platform', '', ['destinationcrm.com, 2018', 'https://www.destinationcrm.com/Articles/CRM-News/CRM-Across-the-Wire/GetResponse-Enhances-Its-Marketing-Platform-128020.aspx']]], src: ['getresponse.com', 'https://www.getresponse.com/about'] },
    did: [
      ['Segments and tests', 'CRM segmentation, A/B tests and one way to measure campaigns globally.'],
      ['Keeping customers', 'Programs by region, language, cohort and funnel stage.'],
      ['Tied to a step', 'Every journey had a job: onboarding, activation, trial to paid or expansion.'],
      ['Rules for the CRM', 'Segments, send cadence, campaign QA and reporting followed the same routine.'],
    ],
    refs: ['Sławomir Sulikowski', 'Rob Sikorski', 'Piotr Sobczyk'],
    read: [['Article', 'Build email segments a reviewer can audit', 'insights/overlap-safe-email-audiences.html']],
  },
  {
    slug: 'marquard-media', key: 'marquard', name: 'Marquard Media Group', title: 'Marquard Media Group: nine portals, one strategy',
    description: 'One digital strategy, rebuilt SEO and shared attribution reporting for nine portals at Marquard Media Group.',
    sector: 'Media group',
    h1: 'Nine portals, one strategy',
    lede: 'I was responsible for the digital strategy of all nine portals: Playboy, Cosmopolitan, Harper’s Bazaar, Joy, Esquire, CKM, Kozaczek, Papilot and Zeberka.',
    line: 'I was responsible for the digital strategy of all nine portals.',
    stats: { of: 'scope', items: [['9', 'portals'], ['21', 'people in five teams, sales included'], ['1.18M', 'users of Kozaczek.pl in September 2019', '', ['wirtualnemedia.pl', 'https://www.wirtualnemedia.pl/artykul/koniec-playboy-ckm-cosmopolitan-esquire-harper-s-bazaar-joy-marquard-media-polska-rezygnuje-z-tytulow-prasowych-prace-straci-ok-50-osob']]], src: ['LinkedIn', 'https://www.linkedin.com/in/wojciech-luszczynski/'] },
    did: [
      ['Strategy', 'SEO, UX, PPC, audience growth and monetization, planned together.'],
      ['SEO rebuilt', 'I changed how the portals handled search: visibility, technical upkeep, and publishing pace.'],
      ['ShoppieGo', 'An app for finding discount coupons in augmented reality. I took it to market, from requirements to launch, for shoppers and for brands.'],
      ['One attribution report', 'Editorial, product and sales made decisions from the same numbers.'],
      ['Many owners', 'I coordinated digital teams, vendors, editors and brand owners.'],
    ],
    read: [['Article', 'Measure AI search visibility with repeatable questions', 'insights/evaluate-ai-search-visibility.html']],
  },
  {
    slug: 'lilla-house', key: 'lilla', name: 'Lilla House Digital', title: 'Lilla House Digital: leads for local property',
    description: 'SEO, paid campaigns and offer pages for local property at Lilla House Digital.',
    sector: 'SEO, paid, social and content',
    h1: 'Leads for local property',
    lede: 'Lilla House Digital is a Polish marketing agency. As Head of Marketing, I ran campaigns for local real estate and service offers.',
    line: 'I ran campaigns for local real estate and service offers.',
    did: [
      ['Search and paid', 'I built lead generation from SEO and paid ads, down to the sales page.'],
      ['Offer pages', 'I improved the pages, tracking, and local content to raise lead quality.'],
      ['Spend by results', 'I measured campaigns against ROI, moved spend to what worked and managed the agencies and vendors.'],
    ],
  },
  {
    slug: 'moliera2', key: 'moliera2', name: 'Moliera2', title: 'Moliera2: campaigns for designer fashion',
    description: 'E-commerce campaigns and a marketing and PR strategy for Moliera2, an online store with designer fashion.',
    sector: 'Fashion e-commerce',
    h1: 'Campaigns for designer fashion',
    lede: 'Moliera2 is an online store with designer clothes for women and men. I ran a project for it in 2018.',
    line: 'I ran a project for this store in 2018.',
    did: [
      ['E-commerce campaigns', 'I ran the campaigns for the online store.'],
      ['Marketing and PR strategy', 'I built the marketing and PR strategy behind those campaigns.'],
    ],
  },
  {
    slug: 'city-of-lodz', key: 'lodz', name: 'City of Łódź Office', title: 'City of Łódź: eight years of city communication',
    description: 'City brand, PR campaigns, media relations and crisis communication at the City of Łódź Office.',
    sector: 'Public sector, brand and PR',
    h1: 'Eight years of speaking for a city',
    lede: 'I led marketing communications and PR at the City of Łódź Office.',
    stats: { of: 'promoted', items: [
      ['104', 'city buildings in the Mia100 Kamienic renewal', 'I promoted the program that renovated the city’s old tenement houses.', ['dzieje.pl, 2014', 'https://dzieje.pl/dziedzictwo-kulturowe/ruszyla-rewitalizacja-zabytkowej-xix-wiecznej-famuly-w-lodzi']],
      ['345', 'couples applied for city IVF support', 'I helped let residents know the program existed in its first year.', ['mp.pl, 2017', 'https://www.mp.pl/pacjent/ciaza/aktualnosci/170750,lodz-po-roku-dzialania-miejskiego-programu-in-vitro-88-ciaz-i-22-dzieci']],
    ] },
    did: [
      ['lodz.pl and social media', 'The rollout of the lodz.pl portal, the social media strategy and new channels to reach residents.'],
      ['Residents and districts', 'Everyday communication with residents and support for the districts of the city.'],
      ['The team', 'I put together and led the communications and social media team, and managed the communications budget.'],
      ['Press and crisis', 'Media relations, crisis communication, and public messaging across city projects.'],
      ['City brand', 'Brand communication, PR campaigns, and messaging for the city’s stakeholders.'],
    ],
  },
  {
    slug: 'mbank', key: 'mbank', name: 'mBank', title: 'mBank: retail banking launches',
    description: 'Product launches, branch campaigns and sales materials in retail banking at mBank.',
    sector: 'Retail banking',
    h1: 'Retail banking launches',
    lede: 'I was a Retail Marketing Specialist at mBank, early in my career.',
    stats: { of: 'company', items: [['5.7M', 'retail customers']], src: ['mbank.pl, 2024', 'https://www.mbank.pl/pdf/relacje-inwestorskie/raport-roczny/2024/management-board-report.pdf'] },
    did: [
      ['Launches', 'I coordinated retail launches, branch campaigns and product communication.'],
      ['Sales materials', 'I supported acquisition and sales materials, and the rollout of customer offers.'],
    ],
    refs: ['Dariusz Gołębiewski'],
  },
  {
    slug: 'lcdnikp', key: 'lcdnikp', name: 'LCDNiKP', title: 'LCDNiKP: teaching IT to adults',
    description: 'Practical IT, CMS and web design classes for adult learners and public courses at LCDNiKP.',
    sector: 'Adult education',
    h1: 'Teaching adults to build a website',
    lede: 'I taught practical IT, CMS, and web design to adult learners in public courses.',
    did: [
      ['Classes', 'Practical IT, CMS and web design.'],
      ['Course materials', 'I prepared materials on office tools, internet services and publishing.'],
    ],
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
