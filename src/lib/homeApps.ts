/**
 * The apps section of the Home, for a page of the Astro half.
 *
 * The section is a React component (apps/revolution-home/src/apps.tsx). Its finished English markup is committed in the
 * prerendered Home, and its words are in the string tables of the React pages. A page here takes the markup from there,
 * so the two can never show different apps. The stylesheet is apps.css, imported as it is; homeAppsClient.ts
 * makes the tabs and the approve buttons work without React.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AiSystemsLang } from '../data/aiSystemsPage';
import { translateSegments, type Table } from './revolutionI18n';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

/** The first element that opens with `open`, up to its own closing tag. */
export function elementAt(html: string, open: string): string {
  const start = html.indexOf(open);
  if (start < 0) throw new Error(`homeApps: ${open} is not in the page`);
  const tag = /<(\/?)div\b[^>]*>/g;
  tag.lastIndex = start;
  let depth = 0;
  for (let m = tag.exec(html); m; m = tag.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(start, tag.lastIndex);
  }
  throw new Error(`homeApps: ${open} is never closed`);
}

export function homeApps(lang: AiSystemsLang): string {
  const own = elementAt(read('public/revolution/index.html'), '<div class="ax');
  // The Home links its pages by file name; on the main domain the page about an app is /app/?app=<name>.
  const linked = own.replaceAll('href="app.html?app=', `href="${lang === 'en' ? '' : `/${lang}`}/app/?app=`);
  if (lang === 'en') return linked;
  const table = JSON.parse(read(`src/data/revolution-i18n/${lang}.json`)) as Table;
  const invariant = new Set(JSON.parse(read('src/data/revolution-i18n/_invariant.json')) as string[]);
  const { html, missing } = translateSegments(linked, table, invariant, lang);
  if (missing.length) throw new Error(`homeApps: no ${lang} text for ${missing.join(' | ')}`);
  return html;
}
