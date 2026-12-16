import { existsSync, readFileSync } from 'node:fs';

/* Figures drawn for articles. The files carry the site tokens with a plain colour behind each one
 * (fill="var(--ink, #0a0a0a)"), so the same file works inside the page and opened on its own.
 * Returns the markup to place in the page, or null for every other image. */
const FIGURE = /^\/images\/insights\/figures\/([a-z0-9-]+)\.svg$/;

export function inlineFigure(src: string | undefined, alt: string): string | null {
  const name = src?.match(FIGURE)?.[1];
  if (!name) return null;
  const file = `${process.cwd()}/public/images/insights/figures/${name}.svg`;
  if (!existsSync(file)) return null;
  // Every file calls its title and description "title" and "detail": the alt text of the article names the figure
  // instead, so two figures on a page never share an id.
  const label = alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return readFileSync(file, 'utf8')
    .replace(/<title[^>]*>[\s\S]*?<\/title>\s*/, '')
    .replace(/<desc[^>]*>[\s\S]*?<\/desc>\s*/, '')
    .replace(/ aria-labelledby="[^"]*"/, ` aria-label="${label}"`);
}
