#!/usr/bin/env node
/**
 * Copies the shared chrome of public/revolution/index.html (countdown bar, header with the
 * language pill, book-a-call dialog, modal menu, footer) onto every other static preview page.
 * The Home is the source. What stays per page: the footer headline (`.stm`), which link of the
 * menu is current, and the page's own file name in the language links.
 *
 *   node scripts/sync-preview-chrome.mjs           # rewrite the pages
 *   node scripts/sync-preview-chrome.mjs --check   # exit 1 when a page drifted
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'revolution');
export const PAGES = [
  '404', 'about', 'article', 'cookies', 'growth', 'gtm', 'insights', 'maintenance',
  'marketing', 'newsletter', 'privacy', 'work',
];

/** End index (after the closing tag) of the element that opens at `start`. */
function elementEnd(s, start, tag) {
  const open = `<${tag}`;
  const close = `</${tag}>`;
  // A tag name is followed by a space, `>` or `/`: that keeps `<nav` from matching `<navigation`.
  const isOpen = (i) => s.startsWith(open, i) && /[\s>/]/.test(s[i + open.length] ?? '');
  let depth = 0;
  let i = start;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    if (lt < 0) break;
    if (s.startsWith(close, lt)) {
      depth -= 1;
      if (depth === 0) return lt + close.length;
    } else if (isOpen(lt)) depth += 1;
    i = lt + 1;
  }
  throw new Error(`unbalanced <${tag}>`);
}

/** The five chrome blocks of a page as [start, end) ranges. `ft` is null on pages with their own footer. */
export function blocks(s) {
  const out = {};
  const cdb = s.indexOf('<aside class="cdb"');
  if (cdb >= 0) {
    const c = s.lastIndexOf('<!--', cdb);
    out.cdb = [cdb - c < 400 ? c : cdb, s.indexOf('</script>', cdb) + '</script>'.length];
  }
  const nav = s.indexOf('<nav class="nav" id="nav"');
  let navEnd = elementEnd(s, nav, 'nav');
  const tail = /^\s*<script>[^<]*getElementById\("nav"\)\.dataset\.t[^<]*<\/script>/.exec(s.slice(navEnd));
  if (tail) navEnd += tail[0].length;
  out.nav = [nav, navEnd];
  const bk = s.indexOf('<div class="bk" id="bk"');
  out.bk = [bk, elementEnd(s, bk, 'div')];
  const mn = s.indexOf('<div class="mn" id="mn"');
  out.mn = [mn, elementEnd(s, mn, 'div')];
  const ft = s.indexOf('<section class="s ft"');
  out.ft = ft >= 0 ? [ft, elementEnd(s, ft, 'section')] : null;
  return out;
}

const slice = (s, r) => s.slice(r[0], r[1]);
const STM = /<div class="stm">[\s\S]*?<\/div>/;

/** Home's block, with the three per-page bits swapped for the target's own. */
function adapt(ref, page, own) {
  const file = `${page}.html`;
  const lang = (x) => x.replaceAll('href="index.html" hreflang="en"', `href="${file}" hreflang="en"`);
  const nav = lang(ref.nav);
  const current = /<a href="([^"]+)" data-p="[^"]*" aria-current="page"/.exec(own.mn)?.[1];
  let mn = lang(ref.mn).replace(' aria-current="page"', '');
  if (current) {
    const open = `<a href="${current}" data-p="`;
    const at = mn.indexOf(open);
    if (at >= 0) {
      const close = mn.indexOf('"', at + open.length) + 1;
      mn = mn.slice(0, close) + ' aria-current="page"' + mn.slice(close);
    }
  }
  let ft = ref.ft;
  if (own.ft) {
    const mine = STM.exec(own.ft);
    if (mine) ft = ft.replace(STM, () => mine[0]);
  }
  return { nav, mn, ft, cdb: ref.cdb, bk: ref.bk };
}

export function sync({ check = false } = {}) {
  const homeSrc = readFileSync(join(root, 'index.html'), 'utf8');
  const hb = blocks(homeSrc);
  const ref = {
    cdb: slice(homeSrc, hb.cdb),
    nav: slice(homeSrc, hb.nav),
    bk: slice(homeSrc, hb.bk),
    mn: slice(homeSrc, hb.mn),
    ft: slice(homeSrc, hb.ft),
  };
  const drift = [];
  for (const page of PAGES) {
    const path = join(root, `${page}.html`);
    let s = readFileSync(path, 'utf8');
    const b = blocks(s);
    const own = {
      mn: slice(s, b.mn),
      ft: b.ft ? slice(s, b.ft) : null,
    };
    const next = adapt(ref, page, own);
    // Replace from the end of the file backwards so earlier offsets stay valid.
    const edits = [
      [b.mn, next.mn],
      ...(b.ft ? [[b.ft, next.ft]] : []),
      [b.bk, next.bk],
      [b.cdb ? [b.cdb[0], b.nav[1]] : b.nav, next.cdb + '\n' + next.nav],
    ].sort((x, y) => y[0][0] - x[0][0]);
    for (const [r, text] of edits) s = s.slice(0, r[0]) + text + s.slice(r[1]);
    const before = readFileSync(path, 'utf8');
    if (s !== before) {
      drift.push(page);
      if (!check) writeFileSync(path, s);
    }
  }
  return drift;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const drift = sync({ check });
  if (!drift.length) console.log('chrome in sync');
  else {
    console.log(`${check ? 'drifted' : 'updated'}: ${drift.join(', ')}`);
    if (check) process.exit(1);
  }
}
