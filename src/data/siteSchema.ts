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
    jobTitle: 'GTM Architect & Growth Operator',
    description: 'GTM Architect and Growth Operator building revenue systems for B2B SaaS. Connects marketing strategy, SEO, content, paid acquisition, CRM, automation and AI workflows into one operating model. Creator of Relora, Ads Assistant, Akademia AI, and the GTM Agent Starter Pack.',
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
    // Education by level, as the About page lists it (cv.ts). The MBA school's current name is from the POL-on register (renamed 21.06.2024).
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'University of Łódź', alternateName: 'Uniwersytet Łódzki', url: 'https://www.uni.lodz.pl/' },
      { '@type': 'CollegeOrUniversity', name: 'Warsaw School of Economics', alternateName: 'Szkoła Główna Handlowa w Warszawie', url: 'https://www.sgh.waw.pl/' },
      { '@type': 'CollegeOrUniversity', name: 'Uczelnia Biznesu i Nauk Stosowanych „Varsovia”', url: 'https://varsovia.study/' },
    ],
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', name: 'Executive MBA', credentialCategory: 'degree', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Uczelnia Biznesu i Nauk Stosowanych „Varsovia”' } },
      { '@type': 'EducationalOccupationalCredential', name: "Master's degree, Journalism and Social Communication", credentialCategory: 'degree', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'University of Łódź' } },
      { '@type': 'EducationalOccupationalCredential', name: 'Postgraduate studies, Public Relations', credentialCategory: 'certificate', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Warsaw School of Economics' } },
      { '@type': 'EducationalOccupationalCredential', name: "Bachelor's degree, International Relations", credentialCategory: 'degree', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'University of Łódź' } },
    ],
    sameAs: [
      SITE.linkedin,
      SITE.twitter.replace('twitter.com', 'x.com'),
      SITE.github,
      SITE.substack,
      SITE.medium,
      SITE.spotify,
    ],
    workExample: [
      { '@type': 'SoftwareApplication', name: 'NotchCue', url: SITE.notchUrl, applicationCategory: 'Productivity', operatingSystem: 'macOS' },
      { '@type': 'SoftwareApplication', name: 'Relora', applicationCategory: 'BusinessApplication' },
      { '@type': 'SoftwareApplication', name: 'Ads Assistant', applicationCategory: 'BusinessApplication' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SITE.url + '/#website',
    name: authorName,
    url: SITE.url + '/',
    inLanguage: 'en',
    author: { '@type': 'Person', name: authorName, url: SITE.url + '/' },
  },
];
