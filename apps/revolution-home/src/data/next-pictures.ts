/**
 * The picture on a "Next up", "Go deeper" or "Other problems" card, found by the address the card opens: a cover
 * (public/revolution/h/covers) or the screen of an app (public/revolution/h/library/tools). Both come in a light and a dark
 * version. A new page these cards open needs a line here; src/__tests__/next-pictures.test.ts fails without one.
 */
export type NextPicture = { kind: 'cover' | 'app'; id: string };

/** Cases by the cover they carry on the Home (cases.tsx). Lifecycle is not on the Home and has one of its own. */
export const CASE_COVERS: Record<string, string> = {
  'form-to-crm-handoff': 'b2b-crm-revenue-operations-system-guide', 'ecommerce-funnel-diagnosis': 'page-funnel-drops',
  'multichannel-data-engine': 'page-nobody-trusts-the-number', 'industry-landing-pages': 'resource-page-optimizer',
  'website-migration': 'enterprise-website-replatform-without-losing-pipeline', 'saas-website-rebuild': 'wordpress-to-astro-workers-visual-editor',
  'tool-cost-ledger': 'saas-tool-costs-ledger-growth-dashboard',
  'lifecycle-intervention-design': 'lifecycle-intervention-design',
};

/** Companies by the key of their role: the drawing of their Cases card as a cover, without the logo and the title. */
export const COMPANY_COVERS: Record<string, string> = Object.fromEntries(Object.entries({
  codilime: 'codilime', webwave: 'webwave', tekhuset: 'tekhuset', sentione: 'sentione', 'gi-group': 'gigroup', getresponse: 'getresponse',
  'city-of-lodz': 'lodz', mbank: 'mbank', 'marquard-media': 'marquard', 'lilla-house': 'lilla', moliera2: 'moliera2', lcdnikp: 'lcdnikp',
}).map(([slug, key]) => [slug, `work-${key}`]));

/** Apps by the file of their screen. */
export const APP_SCREENS: Record<string, string> = {
  vetta: 'inbound-lead-review-agent', unisono: 'marketing-performance-hub', eligo: 'service-growth-analytics', tack: 'team-task-board', spendra: 'adsai',
};

const cover = (id?: string): NextPicture | null => (id ? { kind: 'cover', id } : null);
const app = (slug: string): NextPicture | null => (APP_SCREENS[slug] ? { kind: 'app', id: APP_SCREENS[slug] } : null);

export function nextPicture(href: string): NextPicture | null {
  if (href === 'insight.html') return cover('lead-scoring-that-survives-sales'); // the one article whose page has no slug
  if (/^cases\.html/.test(href)) return cover('page-cases');
  if (/^solutions\.html/.test(href)) return cover('page-solutions');
  const demo = /^app\.html\?app=([a-z0-9-]+)/.exec(href);
  if (demo) return app(demo[1]);
  const [, part, slug] = /(insights|work|apps|solutions)\/([a-z0-9-]+)(?:\.html|\/)?(?:[?#].*)?$/.exec(href) ?? [];
  if (part === 'insights') return cover(slug);
  if (part === 'solutions') return cover(`page-${slug}`);
  if (part === 'apps') return app(slug);
  return part === 'work' ? cover(CASE_COVERS[slug] ?? COMPANY_COVERS[slug]) : null;
}
