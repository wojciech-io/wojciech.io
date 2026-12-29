/**
 * The picture on a "Next up", "Go deeper" or "Other problems" card, found by the address the card opens: a cover
 * (public/revolution/h/covers) or the drawing of an app (app-cards.tsx, app-drawings.tsx). Both come in a light and a dark
 * version. A new page these cards open needs a line here; src/__tests__/next-pictures.test.ts fails without one.
 */
export type NextPicture = { kind: 'cover'; id: string } | { kind: 'app'; scene: AppScene };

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

/** The names of the drawings in app-cards.tsx and app-drawings.tsx. They live here, because the type check of the site does not
    read React files. The numbered ones are the three steps on the
    page of an app and the cases on GTM, Marketing and Growth (data/lens.ts). */
export type AppScene = 'relora' | 'adsai' | 'growth' | 'woody' | 'weft' | 'vetta' | 'unisono' | 'eligo' | 'tack' | 'footnote' | 'notchcue' | 'rolio' | 'chicane'
  | 'tack-1' | 'tack-2' | 'tack-3' | 'vetta-1' | 'vetta-2' | 'vetta-3' | 'unisono-1' | 'unisono-2' | 'eligo-1' | 'eligo-2' | 'eligo-3'
  | 'gtm-1' | 'gtm-2' | 'gtm-3' | 'mkt-1' | 'mkt-2' | 'mkt-3' | 'gro-1' | 'gro-2' | 'gro-3';

/** Apps by their drawing. */
export const APP_SCENES: Record<string, AppScene> = { vetta: 'vetta', unisono: 'unisono', eligo: 'eligo', tack: 'tack', spendra: 'adsai' };
/** The three steps on the page of an app, by the key of the page. */
export const STEP_SCENES: Record<string, AppScene[]> = {
  'apps/tack': ['tack-1', 'tack-2', 'tack-3'], 'apps/vetta': ['vetta-1', 'vetta-2', 'vetta-3'],
  'apps/unisono': ['unisono-1', 'unisono-2', 'unisono'], 'apps/eligo': ['eligo-1', 'eligo-2', 'eligo-3'],
};
/** The app shelf of the Library, by the slug of the item. */
export const LIBRARY_SCENES: Record<string, AppScene> = {
  relora: 'relora', adsai: 'adsai', 'inbound-lead-review-agent': 'vetta', 'marketing-performance-hub': 'unisono', 'service-growth-analytics': 'eligo',
  'team-task-board': 'tack', 'ai-search-visibility': 'footnote', growthhub: 'weft', notchcue: 'notchcue', recruitify: 'rolio', apex: 'chicane',
  'growth-analytics-b2c': 'growth', woody: 'woody',
};

const cover = (id?: string): NextPicture | null => (id ? { kind: 'cover', id } : null);
const app = (slug: string): NextPicture | null => (APP_SCENES[slug] ? { kind: 'app', scene: APP_SCENES[slug] } : null);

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
