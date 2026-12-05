import { readFileSync } from 'node:fs';
import { join } from 'node:path';
// The same cutting and adapting that keeps the static pages in step with the Home.
import { adapt, blocks } from '../../scripts/sync-preview-chrome.mjs';

/**
 * The shared chrome of the /revolution/ preview for a page built by Astro. While pages move over one type
 * at a time, public/revolution/index.html stays the single source for both the static and the built pages.
 */
export function revolutionChrome(page: { path: string; dir: string }, footline: string) {
  const home = readFileSync(join(process.cwd(), 'public', 'revolution', 'index.html'), 'utf8');
  const found = blocks(home) as unknown as Record<'cdb' | 'nav' | 'bk' | 'mn' | 'ft', [number, number]>;
  const cut = (range: [number, number]) => home.slice(...range);
  const reference = { cdb: cut(found.cdb), nav: cut(found.nav), bk: cut(found.bk), mn: cut(found.mn), ft: cut(found.ft) };
  return adapt(reference, page, { mn: null, ft: footline }) as typeof reference;
}
