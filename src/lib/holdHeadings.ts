import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { holdShortWords } from '../../apps/revolution-home/src/i18n';

/** Polish typography for the headings of the Astro pages; the Home bundle does the same for its own table of strings.
    Only the text between tags changes, so an attribute with a one-letter word in it stays as it is. */
export const holdHeadings = (html: string): string =>
  html.replace(/(<h([1-3])\b[^>]*>)([\s\S]*?)(<\/h\2>)/g, (_, open: string, _n: string, inner: string, close: string) =>
    open + inner.split(/(<[^>]*>)/).map((part) => (part.startsWith('<') ? part : holdShortWords(part))).join('') + close);

/** Every page under `dir`, in place. Returns the number of pages changed. */
export function holdTreeHeadings(dir: string): number {
  if (!existsSync(dir)) return 0;
  let changed = 0;
  for (const name of readdirSync(dir, { recursive: true }) as string[]) {
    if (!name.endsWith('.html')) continue;
    const file = join(dir, name);
    const before = readFileSync(file, 'utf8');
    const after = holdHeadings(before);
    if (after === before) continue;
    writeFileSync(file, after);
    changed += 1;
  }
  return changed;
}
