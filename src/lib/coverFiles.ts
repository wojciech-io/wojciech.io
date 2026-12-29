import { existsSync } from 'node:fs';
import { coverFile } from '../../apps/revolution-home/src/data/cover-file';

/* The covers of the new site: one drawing per article in a light and a dark version, each at 1200 px and at 640 px
 * (`-s`). They live with the React pages in public/revolution/h/covers. An article without one keeps the cover
 * image of its frontmatter, so nothing on a list is ever without a picture. */
const DIR = '/revolution/h/covers';

/** Four cards on Resources carry a cover too, under these ids. */
export const RESOURCE_COVERS = ['resource-page-optimizer', 'resource-claude-md', 'resource-newsletter', 'resource-connect'];

/** Covers of the site's own pages: the problem list on Solutions and "Read more" on the Home. */
export const PAGE_COVERS = [
  ...['leads-go-cold', 'ad-budget-leaks', 'funnel-drops', 'nobody-trusts-the-number', 'crm-is-a-mess', 'internal-tool'],
  ...['insights', 'library', 'cases', 'solutions'],
].map((n) => `page-${n}`);

/** Covers only the cards at the end of a page use (data/next-pictures.ts): the short notes, one case and the companies. */
export const NEXT_COVERS = [
  ...['ai-review-before-crm-write', 'dashboard-with-late-data', 'evaluate-ai-search-visibility', 'find-ecommerce-friction'],
  ...['keep-ownership-through-handoffs', 'measure-mature-cohorts', 'overlap-safe-email-audiences', 'lifecycle-intervention-design'],
  ...['codilime', 'webwave', 'tekhuset', 'sentione', 'gigroup', 'getresponse', 'marquard', 'lilla', 'moliera2', 'lodz', 'mbank', 'lcdnikp'].map((n) => `work-${n}`),
];

export interface DrawnCover {
  light: { src: string; srcset: string };
  dark: { src: string; srcset: string };
}

const seen = new Map<string, DrawnCover | null>();

/** The drawn cover of an article, or null when there is none. `id` is the English slug. */
export function drawnCover(id: string): DrawnCover | null {
  const hit = seen.get(id);
  if (hit !== undefined) return hit;
  const name = coverFile(id);
  const file = ['', '-s', '-d', '-d-s'].every((v) => existsSync(`${process.cwd()}/public${DIR}/${name}${v}.webp`)) ? name : null;
  const art = (v: string) => ({
    src: `${DIR}/${file}${v}-s.webp`,
    srcset: `${DIR}/${file}${v}-s.webp 640w, ${DIR}/${file}${v}.webp 1200w`,
  });
  const out = file ? { light: art(''), dark: art('-d') } : null;
  seen.set(id, out);
  return out;
}
