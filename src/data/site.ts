export const SITE = {
  name:        'Wojciech Luszczynski',
  nameDisplay: 'Wojciech Łuszczyński',
  tagline:     'AI-native revenue operator · Revenue systems for B2B SaaS',
  bio:         'I build growth systems for B2B SaaS companies that have a real product but not yet a reliable revenue engine: connecting GTM, marketing, CRM, automation and AI into one operating model.',
  email:       'hello@wojciech.io',

  url:         'https://wojciech.io',
  subscribeUrl:'https://subscribe.wojciech.io',
  notchUrl:    'https://wojciech.io/apps/notchcue/',

  linkedin:    'https://www.linkedin.com/in/wojciech-luszczynski/',
  linkedinHandle: 'wojciech-luszczynski',
  github:      'https://github.com/wojciechluszczynski',
  githubHandle:'wojciechluszczynski',
  twitter:     'https://x.com/w_luszczynski',
  twitterHandle:'w_luszczynski',
  substack:    'https://substack.com/@wojciechluszczynski',
  medium:      'https://medium.com/@wluszczynski',
  /** The AI Espresso podcast, in Polish. */
  spotify:     'https://open.spotify.com/show/3zbzzBw7i1Q0dlDHgPeaKZ',
  /** Pins drawn from the articles, profile wojciechio. */
  pinterest:   'https://www.pinterest.com/wojciechio/',

  ogImage:     '/og-default.png',
  locale:      'en_US',
} as const;

/** Cal.com booking link ("user/event-slug"). Single source of truth for the
 *  inline calendar on /contact and every popup trigger across the site. */
/**
 * Pinterest's domain claim for wojciech.io (profile wojciechio, approved by Wojtek 17.12.2026). Pinterest reads
 * it from the head of https://wojciech.io/, so every page carries it: the Astro layout and the React pages that
 * src/lib/mountRoot.ts puts on the root addresses.
 */
export const PINTEREST_DOMAIN_VERIFY = '0ce53e0cc8549bc1f207313136a4ec4c';

export const CAL_BOOKING_LINK = 'wojciech-luszczynski/30-minutes';

/**
 * A page title with the site's name after it, when both fit the 60 characters a search result shows. A longer
 * title goes alone: the result names the site above the title anyway (WebSite in the structured data), and a cut
 * "· wojci…" says nothing. 205 of 550 titles ran past 60 only because of the name (audit of 17.12.2026).
 */
export const TITLE_LIMIT = 60;
const TITLE_SUFFIX = ' · wojciech.io';
export const titleWithSite = (title: string): string => (title.length + TITLE_SUFFIX.length <= TITLE_LIMIT ? `${title}${TITLE_SUFFIX}` : title);

/** The name as a visitor should read it: Polish diacritics on Polish pages
 *  only, the Latin spelling everywhere else (titles, nav, schema, captions). */
export function personName(locale?: string | null): string {
  return locale === 'pl' ? SITE.nameDisplay : SITE.name;
}
