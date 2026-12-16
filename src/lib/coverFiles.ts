import { existsSync } from 'node:fs';
import { coverFile } from '../../apps/revolution-home/src/data/cover-file';

/* The covers of the new site: one drawing per article in a light and a dark version, each at 1200 px and at 640 px
 * (`-s`). They live with the React pages in public/revolution/h/covers. An article without one keeps the cover
 * image of its frontmatter, so nothing on a list is ever without a picture. */
const DIR = '/revolution/h/covers';

/** Older articles, and the cards on Resources: a scene of the same studio, `studio-<scene>`. Ids are English slugs. */
export const STUDIO_COVERS: Record<string, string> = {
  'ai-adoption-framework-b2b-saas-growth-teams': 'handoff', 'astro-cloudflare-pages-portfolio-ai-workflow': 'landing',
  'b2b-crm-revenue-operations-system-guide': 'mess', 'b2b-revenue-system-design-operator-framework': 'merge',
  'b2b-saas-growth-system-icp-acquisition-retention': 'funnel', 'claude-code-vs-clay': 'toolbox',
  'cloudflare-migration-zero-trust-free-tier': 'codilime', 'crm-first-ai-adoption': 'folders',
  'enterprise-website-replatform-without-losing-pipeline': 'movebox', 'framer-to-astro-build-vs-buy-website-rebuild': 'webwave',
  'google-ads-ai-management-dashboard-guide': 'dash', 'gtm-ai-agent-four-layer-architecture-guide': 'layers',
  'gtm-tools-build-vs-buy-decision-framework': 'buildbuy', 'how-to-build-booking-engine-product-architecture': 'calendar',
  'how-to-build-gtm-ai-agent-outbound-crm': 'agent', 'how-to-build-micro-saas-with-ai-tools': 'board',
  'kade-local-first-link-vault': 'lock', 'macos-teleprompter-macbook-notch-native-app': 'apps',
  'resource-page-optimizer': 'webwave', 'resource-claude-md': 'books', 'resource-newsletter': 'paper',
};

export interface DrawnCover {
  light: { src: string; srcset: string };
  dark: { src: string; srcset: string };
}

const seen = new Map<string, DrawnCover | null>();

/** The drawn cover of an article, or null when there is none. `id` is the English slug. */
export function drawnCover(id: string): DrawnCover | null {
  const hit = seen.get(id);
  if (hit !== undefined) return hit;
  // A comparison is drawn as a pair: the file of "a-vs-b" may be called "a--b".
  const whole = (name: string) => ['', '-s', '-d', '-d-s'].every((v) => existsSync(`${process.cwd()}/public${DIR}/${name}${v}.webp`));
  const file = [coverFile(id), coverFile(id.replace('-vs-', '|')), ...(STUDIO_COVERS[id] ? [`studio-${STUDIO_COVERS[id]}`] : [])].find(whole);
  const art = (v: string) => ({
    src: `${DIR}/${file}${v}-s.webp`,
    srcset: `${DIR}/${file}${v}-s.webp 640w, ${DIR}/${file}${v}.webp 1200w`,
  });
  const out = file ? { light: art(''), dark: art('-d') } : null;
  seen.set(id, out);
  return out;
}
