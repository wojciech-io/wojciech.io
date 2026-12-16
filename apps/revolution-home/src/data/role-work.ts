/**
 * What the role cards on About draw: the steps of the work, in order, and what it was done with. Company, title and
 * years come from `roles` (about.ts), the project line from the headline of the company page (companies.ts).
 *
 * Every step restates a bullet in cv.ts or a point in companies.ts. `with` names channels and kinds of work only:
 * no source in this repository says which products (HubSpot, GA4 ...) were used at which company, so none is named.
 */
export type Pic = 'bars' | 'ring' | 'call' | 'week' | 'visit' | 'play' | 'mail' | 'paid' | 'page' | 'cart' | 'margin' | 'markets' | 'loop' | 'quote' | 'log' | 'map' | 'idea' | 'people' | 'door' | 'spark' | 'turn' | 'grow';
export interface Work { key: string; steps: [string, Pic][]; /** the step that is lit, and one line about it */ at: number; note: string; with: string }

export const WORK: Work[] = [
  { key: 'codilime', steps: [['Campaigns', 'bars'], ['Lead score', 'ring'], ['Sales follow-up', 'call'], ['Weekly pipeline review', 'week']], at: 1, note: 'Sets which account goes first.', with: 'SEO, paid ads, email, landing pages' },
  { key: 'webwave', steps: [['First visit', 'visit'], ['Trial start', 'play'], ['Onboarding emails', 'mail'], ['Paid plan', 'paid']], at: 2, note: 'Site, emails and product say the same thing.', with: 'Paid ads, SEO, email, CRM' },
  { key: 'tekhuset', steps: [['Ads and search', 'bars'], ['Product page', 'page'], ['Checkout', 'cart'], ['Margin report', 'margin']], at: 2, note: 'Tested in the store, again and again.', with: 'SEO, PPC, tracking, merchandising' },
  { key: 'sentione', steps: [['EU, UK, US, LATAM, UAE', 'markets'], ['Weekly routine', 'loop'], ['Local proof', 'quote'], ['One log of experiments', 'log']], at: 1, note: 'The same definitions in every market.', with: 'SEO, content, landing pages, ABM' },
  { key: 'gigroup', steps: [['Process map', 'map'], ['AI use case', 'idea'], ['Recruiting pilot', 'spark'], ['Adoption in teams', 'people']], at: 2, note: 'The idea meets real recruiting work.', with: 'HR processes, AI pilots, training materials' },
  { key: 'getresponse', steps: [['Onboarding', 'door'], ['Activation', 'spark'], ['Trial to paid', 'turn'], ['Expansion', 'grow']], at: 2, note: 'Every journey has one job.', with: 'CRM, email, segments, A/B tests' },
];

/** The earlier roles: one line each. */
export const EARLIER: { key: string; steps: string }[] = [
  { key: 'marquard', steps: 'SEO, UX, PPC, one attribution report' },
  { key: 'lilla', steps: 'SEO, paid ads, offer pages' },
  { key: 'lodz', steps: 'City brand, press, crisis communication' },
  { key: 'mbank', steps: 'Branch campaigns, sales materials' },
  { key: 'lcdnikp', steps: 'IT, CMS and web design classes' },
];
