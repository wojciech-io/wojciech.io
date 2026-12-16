#!/usr/bin/env node
/**
 * Puts src/early-inline.js (clicks made before React has mounted) into the shells, right before #root.
 *
 *   node apps/revolution-home/scripts/early.mjs      after a change to early-inline.js: updates every shell
 *
 * prerender.mjs and solution-shells.mjs call withEarly() for the pages they write.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PAGES = fileURLToPath(new URL('../../../public/revolution/', import.meta.url));
const SOURCE = fileURLToPath(new URL('../src/early-inline.js', import.meta.url));
const ENTRY = '/revolution/assets/home/home.js';
const ROOT = '<div id="root">';
const OPEN = '<script data-early>', CLOSE = '</script>\n';

/** The script as it goes into a page: no comments, no indentation. */
export const EARLY = OPEN + readFileSync(SOURCE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n') + CLOSE;

/** The page with the current script in front of #root, once. */
export function withEarly(html) {
  const from = html.indexOf(OPEN);
  if (from >= 0) html = html.slice(0, from) + html.slice(html.indexOf(CLOSE, from) + CLOSE.length);
  const at = html.indexOf(ROOT);
  if (at < 0) throw new Error('early: no <div id="root">');
  return html.slice(0, at) + EARLY + html.slice(at);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let n = 0;
  for (const file of readdirSync(PAGES, { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const html = readFileSync(PAGES + file, 'utf8');
    if (!html.includes(`src="${ENTRY}"`)) continue;
    writeFileSync(PAGES + file, withEarly(html));
    n += 1;
  }
  console.log(`early: ${n} shells`);
}
