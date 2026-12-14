import { cvData } from './cv';
import { roles, type Role } from './about';

/**
 * Skills first: the 18 skills in cv.ts, grouped into five focus areas, and for
 * every skill the roles that gave it. A link exists only where a CV bullet of
 * that role names the skill; the bullet is kept as the proof. No new facts.
 */
type Skill = (typeof cvData.skills.en)[number];

const has = (s: string): Skill => {
  if (!cvData.skills.en.includes(s)) throw new Error(`cv.ts skills: no "${s}"`);
  return s as Skill;
};

const proof = (company: string, start: string) => {
  const e = cvData.experience.find((x) => x.company === company);
  const b = e?.bullets.en.find((x) => x.startsWith(start));
  if (!b) throw new Error(`cv.ts: no bullet "${start}" at ${company}`);
  return b;
};

export interface Area { id: string; label: string; skills: Skill[] }

/** Left to right roughly in the order he picked them up: comms first, revenue systems last. */
export const areas: Area[] = [
  { id: 'brand', label: 'Brand & leadership', skills: [has('Brand management'), has('Media monitoring'), has('Crisis comms'), has('Leadership'), has('Project management')] },
  { id: 'acq', label: 'Acquisition', skills: [has('SEO'), has('PPC'), has('Outbound')] },
  { id: 'conv', label: 'Conversion & retention', skills: [has('UX / UI'), has('CRO'), has('CRM'), has('Lifecycle marketing')] },
  { id: 'data', label: 'Data & AI', skills: [has('Data analysis'), has('AI workflows')] },
  { id: 'gtm', label: 'Strategy & GTM', skills: [has('Growth strategy'), has('B2B SaaS'), has('GTM systems'), has('Revenue architecture')] },
];

export interface Source { role: Role; short: string; gave: { skill: Skill; proof: string }[] }

const role = (key: string) => {
  const r = roles.find((x) => x.key === key);
  if (!r) throw new Error(`about.ts: no role ${key}`);
  return r;
};

const src = (key: string, short: string, gave: [string, string][]): Source => {
  const r = role(key);
  return { role: r, short, gave: gave.map(([s, start]) => ({ skill: has(s), proof: proof(r.company, start) })) };
};

/** Oldest first. [skill, start of the CV bullet that shows it]. */
export const sources: Source[] = [
  src('mbank', 'mBank', [['Brand management', 'Coordinated retail banking'], ['Project management', 'Coordinated retail banking']]),
  src('lcdnikp', 'LCDNiKP', [['UX / UI', 'Taught practical IT']]),
  src('lodz', 'City of Łódź', [['Brand management', 'Led city brand'], ['Leadership', 'Led city brand'], ['Media monitoring', 'Managed media relations'], ['Crisis comms', 'Managed media relations']]),
  src('lilla', 'Lilla House', [['SEO', 'Built SEO and paid'], ['PPC', 'Built SEO and paid'], ['CRO', 'Optimised offer pages'], ['Data analysis', 'Optimised offer pages']]),
  src('marquard', 'Marquard', [['SEO', 'Owned nine portal'], ['PPC', 'Owned nine portal'], ['UX / UI', 'Owned nine portal'], ['Growth strategy', 'Owned nine portal'], ['Data analysis', 'Standardised attribution'], ['Leadership', 'Coordinated digital teams']]),
  src('getresponse', 'GetResponse', [['CRM', 'Owned lifecycle CRM'], ['Lifecycle marketing', 'Ran retention programs'], ['Data analysis', 'Owned lifecycle CRM'], ['B2B SaaS', 'Tied lifecycle']]),
  src('sentione', 'SentiOne', [['Growth strategy', 'Lifted new customers'], ['Lifecycle marketing', 'Lifted new customers'], ['SEO', 'Grew brand'], ['Brand management', 'Grew brand'], ['CRO', 'Delivered revenue'], ['GTM systems', 'Built international GTM'], ['Outbound', 'Built international GTM']]),
  src('gigroup', 'Gi Group', [['AI workflows', 'Led enterprise AI'], ['Project management', 'Mapped HR processes'], ['Leadership', 'Ran AI adoption']]),
  src('tekhuset', 'Tekhuset', [['CRO', 'Improved conversion'], ['SEO', 'Owned Nordic growth'], ['PPC', 'Owned Nordic growth'], ['Data analysis', 'Rebuilt performance analytics'], ['UX / UI', 'Improved checkout']]),
  src('symfonia', 'Symfonia', [['CRO', 'Lifted lead generation'], ['CRM', 'Lifted lead generation'], ['SEO', 'Improved organic visibility'], ['UX / UI', 'Led web strategy'], ['Project management', 'Ran a website migration']]),
  src('webwave', 'WebWave', [['AI workflows', 'Reframed AI GTM'], ['GTM systems', 'Reframed AI GTM'], ['PPC', 'Ran acquisition sprints'], ['Lifecycle marketing', 'Ran acquisition sprints'], ['Data analysis', 'Built growth reporting'], ['B2B SaaS', 'Aligned website funnels']]),
  src('codilime', 'CodiLime', [['GTM systems', 'Structured enterprise GTM'], ['Outbound', 'Structured enterprise GTM'], ['Lifecycle marketing', 'Structured enterprise GTM'], ['CRO', 'Shipped technical buyer'], ['Data analysis', 'Deployed a lead scoring'], ['Revenue architecture', 'Turned campaign data']]),
];

/** Which roles gave a skill, oldest first (indexes into sources). */
export const givers = (skill: Skill) => sources.map((s, i) => (s.gave.some((g) => g.skill === skill) ? i : -1)).filter((i) => i >= 0);

export const root = {
  title: 'Revenue systems',
  line: `${has('Revenue architecture')}, ${has('GTM systems')} and ${has('AI workflows')} for ${has('B2B SaaS')}.`,
};
