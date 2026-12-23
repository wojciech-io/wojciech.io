import { SITE } from './site';

/**
 * The Person and WebSite blocks every page carries, tied together by @id. Emitted by SEOHead for the Astro
 * pages and by src/lib/mountRoot.ts for the React ones, so both describe one entity.
 */
export const siteSchema = (authorName: string): Record<string, unknown>[] => [
  {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': SITE.url + '/#person',
    name: authorName,
    alternateName: 'Wojtek Luszczynski',
    url: SITE.url + '/',
    image: SITE.url + '/images/wojciech-avatar-2026-384.webp',
    // The role the Home states ("an AI-native revenue operator"), in every language and in llms.txt.
    jobTitle: 'AI-native revenue operator',
    description: 'AI-native revenue operator for B2B SaaS and technology companies: builds revenue systems, then runs them. Connects GTM architecture, growth, marketing, SEO, content, paid acquisition, CRM, automation and AI workflows into one operating model. Creator of Relora, Spendra, Lekto and the GTM Agent Starter Pack.',
    knowsAbout: [
      'Growth marketing',
      'GTM architecture',
      'Performance marketing',
      'Marketing automation',
      'AI-native revenue systems',
      'B2B SaaS growth',
      'Revenue operations',
      'CRM architecture',
      'Outbound automation',
      'Paid acquisition',
      'Analytics',
      'Brand communication',
      'AI agent workflows',
      'ICP scoring',
    ],
    // Education by level, as the About page lists it: no school names there, so none here either.
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', name: 'Executive MBA, Business Administration and Management', credentialCategory: 'degree' },
      { '@type': 'EducationalOccupationalCredential', name: 'Mini MBA, Business Administration and Management', credentialCategory: 'certificate' },
      { '@type': 'EducationalOccupationalCredential', name: "Master's degree, Journalism and Social Communication", credentialCategory: 'degree' },
      { '@type': 'EducationalOccupationalCredential', name: 'Postgraduate studies, Public Relations', credentialCategory: 'certificate' },
      { '@type': 'EducationalOccupationalCredential', name: "Bachelor's degree, International Relations", credentialCategory: 'degree' },
    ],
    sameAs: [
      SITE.linkedin,
      SITE.twitter,
      SITE.github,
      SITE.substack,
      SITE.medium,
      SITE.spotify,
      SITE.pinterest,
    ],
    workExample: [
      { '@type': 'SoftwareApplication', name: 'NotchCue', url: SITE.notchUrl, applicationCategory: 'Productivity', operatingSystem: 'macOS' },
      { '@type': 'SoftwareApplication', name: 'Relora', applicationCategory: 'BusinessApplication' },
      { '@type': 'SoftwareApplication', name: 'Spendra', applicationCategory: 'BusinessApplication' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SITE.url + '/#website',
    name: authorName,
    url: SITE.url + '/',
    // One site in nine languages, each under its own prefix.
    inLanguage: ['en', 'pl', 'de-DE', 'es-ES', 'it-IT', 'da-DK', 'nb-NO', 'ja-JP', 'ar'],
    author: { '@id': SITE.url + '/#person' },
  },
];

/** Where a page sits: the Home of its language first, the page last. The new pages name the Home "wojciech.io". */
export const breadcrumbSchema = (steps: ReadonlyArray<{ name: string; url: string }>): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: steps.map((step, i) => ({ '@type': 'ListItem', position: i + 1, name: step.name, item: step.url })),
});

/** What a case study is: an article by the person every page describes, about the company it names, if it names one. */
export const caseSchema = (c: { url: string; name: string; description: string; image: string; lang: string; author: string; company?: string }): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  '@id': `${c.url}#case`,
  url: c.url,
  headline: c.name,
  description: c.description,
  image: c.image,
  inLanguage: c.lang,
  articleSection: 'Case studies',
  author: { '@type': 'Person', '@id': `${SITE.url}/#person`, name: c.author, url: `${SITE.url}/` },
  publisher: { '@id': `${SITE.url}/#person` },
  mainEntityOfPage: { '@id': `${c.url}#webpage` },
  isPartOf: { '@id': `${SITE.url}/#website` },
  ...(c.company ? { about: { '@type': 'Organization', name: c.company } } : {}),
});

/** An app on its own page. `more` holds only what the page itself says: the system it runs on, the download, the demo. */
export const appSchema = (a: { type: 'SoftwareApplication' | 'WebApplication'; url: string; name: string; description: string; category: string; lang: string; more?: Record<string, unknown> }): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': a.type,
  '@id': `${a.url}#app`,
  url: a.url,
  name: a.name,
  description: a.description,
  applicationCategory: a.category,
  inLanguage: a.lang,
  creator: { '@id': `${SITE.url}/#person` },
  mainEntityOfPage: a.url,
  ...a.more,
});

/** Lekto lives under /apps/ but is a programme of lessons, so it is a course. */
export const courseSchema = (c: { url: string; name: string; description: string; lang: string }): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'Course',
  '@id': `${c.url}#course`,
  url: c.url,
  name: c.name,
  description: c.description,
  inLanguage: c.lang,
  provider: { '@id': `${SITE.url}/#person` },
  mainEntityOfPage: c.url,
});
