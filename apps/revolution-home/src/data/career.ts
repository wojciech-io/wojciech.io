/**
 * The eleven jobs on About, told in three beats, and what each of them covered.
 * Company, title and years come from `roles` (about.ts); the headline, the projects and the link from companies.ts.
 *
 * `beats` and `DISCIPLINES` restate bullets of cv.ts and points of companies.ts. The first beat is the question the
 * job had to answer, not a claim about the state of the company. No numbers, and no tool is named: no source in this
 * repository says which products were used where.
 */
export interface Story {
  key: string;
  /** name on the rail when the role has no logo of its own */
  short?: string;
  beats: [string, string, string];
  /** object-position and scale of the photo behind the scene */
  at?: string; zoom?: number;
}

export const STORIES: Story[] = [
  { key: 'codilime', at: '100% 100%', zoom: 1.24, beats: ['Sales has a list. Who gets the first call?', 'A score that puts the accounts in order.', 'Sales calls from the top. Every week we check who got the call.'] },
  { key: 'webwave', beats: ['Website, emails, product. Do they tell one story?', 'One message, from the first visit to onboarding.', 'One report, from visitor to paid plan.'] },
  { key: 'tekhuset', short: 'Tekhuset', at: '0% 100%', zoom: 2, beats: ['Nobody knows the brand. Why would they pay?', 'Checkout and product pages, tested in the store.', 'Ad spend, conversion and margin in one view.'] },
  { key: 'sentione', at: '70% 20%', beats: ['Five markets. Does a good lead mean the same in each?', 'One definition, one weekly routine, one log of experiments.', 'Shared rules, with proof each market recognises.'] },
  { key: 'gigroup', at: '50% 60%', beats: ['Where should AI start in HR?', 'A map of HR work across countries, then a recruiting pilot.', 'Training for the people who would use it.'] },
  { key: 'getresponse', at: '50% 40%', beats: ['Someone signed up. What should they hear next?', 'Journeys by segment, language and stage.', 'Every journey has one job.'] },
  { key: 'marquard', short: 'Marquard', at: '50% 40%', beats: ['Nine portals. Whose numbers are right?', 'One plan for search, UX and ads. One attribution report.', 'Editors, product and sales decide from the same numbers.'] },
  { key: 'lilla', short: 'Lilla House', at: '30% 50%', beats: ['A flat for sale. Who nearby is looking?', 'Search and ads that lead to a clear offer page.', 'Tracking that shows which leads are worth a call.'] },
  { key: 'lodz', at: '50% 30%', beats: ['How does a city speak to everyone at once?', 'One city brand, from campaigns to press.', 'A calm public message when things go wrong.'] },
  { key: 'mbank', at: '60% 60%', beats: ['One new offer, many branches. How do they start together?', 'Branch campaigns, leaflets and sales materials.', 'The same offer at every counter.'] },
  { key: 'lcdnikp', short: 'LCDNiKP', at: '100% 50%', beats: ['Never built a website. Where do you start?', 'Practical classes in IT, CMS and web design.', 'Course materials to take home.'] },
];

/** What each job covered, only where a bullet in cv.ts says so. */
export const DISCIPLINES: [string, string[]][] = [
  ['Strategy', ['codilime', 'webwave', 'tekhuset', 'sentione', 'gigroup', 'marquard']],
  ['SEO and content', ['codilime', 'webwave', 'tekhuset', 'sentione', 'marquard', 'lilla']],
  ['Paid ads', ['codilime', 'webwave', 'tekhuset', 'marquard', 'lilla']],
  ['Pages and conversion', ['codilime', 'webwave', 'tekhuset', 'sentione', 'getresponse', 'marquard', 'lilla']],
  ['Email and lifecycle', ['codilime', 'webwave', 'sentione', 'getresponse']],
  ['Product onboarding', ['webwave', 'getresponse']],
  ['Data and reporting', ['codilime', 'webwave', 'tekhuset', 'getresponse', 'marquard', 'lilla']],
  ['Sales and CRM', ['codilime', 'webwave', 'sentione', 'getresponse', 'mbank']],
  ['AI', ['webwave', 'gigroup']],
  ['Brand, PR and launches', ['sentione', 'lodz', 'mbank']],
  ['Teams and training', ['gigroup', 'marquard', 'lcdnikp']],
];
