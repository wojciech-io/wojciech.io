/**
 * Certificates and honours for the About page.
 * - `li`: Wojtek's LinkedIn, Licenses & certifications and Honors & awards,
 *   read 7.12.2026 while he was signed in (names, issuers, issue dates and
 *   credential links as LinkedIn shows them).
 *   Every `href` was opened on 16.12.2026 and shows the certificate with his
 *   name. HubSpot's 2024 achievement page answers "nowhere to be found", so
 *   Inbound Marketing opens the certificate HubSpot issued to him in 2020.
 * - `cv`: src/data/cv.ts `certifications`, which carry no dates. HubSpot's
 *   "Inbound Marketing Academy" is the LinkedIn "HubSpot Inbound Marketing
 *   Certification", so it is listed once, from LinkedIn.
 */
import { cvData } from './cv';

export type Topic = 'AI' | 'Growth & product' | 'Marketing & ads' | 'Analytics';
export interface Cert { name: string; issuer: string; date?: string; year?: number; href?: string; topic: Topic; from: 'li' | 'cv' }

const li: Cert[] = [
  { name: 'AI Automation Explorer', issuer: 'Make', date: 'Nov 2025', year: 2025, href: 'https://www.credly.com/badges/ab18fd17-1457-4d4f-b5b4-70dd9e5c9ebd', topic: 'AI', from: 'li' },
  { name: 'Notion Advanced Badge', issuer: 'Notion', date: 'Oct 2025', year: 2025, href: 'https://verify.skilljar.com/c/bowqam3zp7a3', topic: 'Growth & product', from: 'li' },
  { name: 'AI in business development', issuer: 'Google', date: 'Sep 2025', year: 2025, href: 'https://cdn.umiejetnoscijutra.pl/certificates/9ce1975f-9676-45ab-9476-19876fd67c98', topic: 'AI', from: 'li' },
  { name: 'Artificial Intelligence Micro-Certification (AIC)', issuer: 'Product School', date: 'Jun 2024', year: 2024, topic: 'AI', from: 'li' },
  { name: 'Product-Led Growth Micro-Certification (PLGC)', issuer: 'Product School', date: 'Jun 2024', year: 2024, topic: 'Growth & product', from: 'li' },
  { name: 'Inbound Marketing Certification', issuer: 'HubSpot Academy', date: 'Jun 2024', year: 2024, href: 'https://hubspot-academy.s3.amazonaws.com/prod/tracks/user-certificates/d121d8249ddf46968a69a07b791d8119-1591535692915.png', topic: 'Marketing & ads', from: 'li' },
  { name: 'Apple Search Ads Certification', issuer: 'Apple', date: 'Sep 2023', year: 2023, href: 'https://certification-ads.apple.com/certificate/9bKJ5Chufb', topic: 'Marketing & ads', from: 'li' },
  { name: 'Introduction to Generative AI', issuer: 'Google Cloud Skills Boost', date: 'Jun 2023', year: 2023, href: 'https://www.skills.google/public_profiles/aed893fc-247c-4e71-823e-71db01d22702/badges/3829320', topic: 'AI', from: 'li' },
  { name: 'Introduction to Large Language Models', issuer: 'Google Cloud Skills Boost', date: 'Jun 2023', year: 2023, href: 'https://www.skills.google/public_profiles/aed893fc-247c-4e71-823e-71db01d22702/badges/3829398', topic: 'AI', from: 'li' },
  { name: 'Introduction to Responsible AI', issuer: 'Google Cloud Skills Boost', date: 'Jun 2023', year: 2023, href: 'https://www.skills.google/public_profiles/aed893fc-247c-4e71-823e-71db01d22702/badges/3829512', topic: 'AI', from: 'li' },
];

const topicOf: Record<string, Topic> = {
  'GA4 Advanced Academy': 'Analytics',
  'Fundamentals of Digital Marketing': 'Marketing & ads',
  'Growth-Driven Design Academy': 'Growth & product',
  'Bing Ads Accredited Professional': 'Marketing & ads',
  'Advanced Growth Series': 'Growth & product',
  'Content Marketing & SEO': 'Marketing & ads',
  'PPC Automation Academy': 'Marketing & ads',
  'Elements of AI Certificate': 'AI',
};

/** The same certificates on his LinkedIn, with the public address each one opens. */
const hrefOf: Record<string, string> = {
  'Elements of AI Certificate': 'https://certificates.mooc.fi/validate/07waksie3mja',
  'Growth-Driven Design Academy': 'https://hubspot-academy.s3.amazonaws.com/prod/tracks/user-certificates/10907575/66b111e1c03c49fcb69f4419ef9f551e-1610634250009.png',
  'Content Marketing & SEO': 'https://static.semrush.com/academy-prod/certificate/7523699/SEMrush-Academy-Certificate-5a8fc0b87b0acd760bf7e2a13191417900bf03349aa4b022b9ec34cb0fbfb675.png',
  'PPC Automation Academy': 'https://static.semrush.com/academy-prod/certificate/7523699/SEMrush-Academy-Certificate-c854e48d4aee709b5fdf5305f311b147458c0e773246b8295bb3934aad88c2b0.png',
};

const fromCv: Cert[] = cvData.certifications
  .filter((c) => c.name !== 'Inbound Marketing Academy')
  .map((c) => ({ name: c.name, issuer: c.issuer, href: hrefOf[c.name], topic: topicOf[c.name] ?? 'Marketing & ads', from: 'cv' as const }));

/** Dated ones newest first, then the undated ones from the CV. */
export const certs: Cert[] = [...li, ...fromCv];
export const topics: Topic[] = ['AI', 'Growth & product', 'Marketing & ads', 'Analytics'];

/** LinkedIn, Honors & awards. */
export const honours = [
  { name: 'Certyfikowany Menedżer Województwa Łódzkiego', en: 'Certified Manager of the Łódź Region', issuer: 'Faculty of Management and Production Engineering, Lodz University of Technology', date: 'Jan 2012', note: 'While at the City of Łódź Office' },
];
