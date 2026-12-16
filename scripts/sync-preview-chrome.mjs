#!/usr/bin/env node
/**
 * Copies the shared chrome of the static preview pages (countdown bar, header with the language
 * pill, book-a-call dialog, modal menu, footer) onto every other static preview page: the top-level
 * pages in TOP and the detail pages in work/, apps/ and insights/.
 *
 * The Home used to be the source. It is a React page now (apps/revolution-home), so the source is the
 * first static page of SOURCE_ORDER, read as if it were the Home (see `chromeSource`). A page that has
 * moved to React (it loads /revolution/assets/home/home.js) has its own chrome and is skipped. When no
 * static page is left there is nothing to sync. What stays per page: the footer headline (`.stm`), which link of the
 * menu is current, and the page's own file name in the language links. On the detail pages
 * every relative link and asset path in the chrome gets the `../` that leads back to the root.
 * The copies also get smaller renditions of the footer portrait. The Home does not: its hero
 * already loads the full file, so a second rendition there would be an extra download.
 *
 * A detail page that still carries the old `<i data-nav></i>` / `<i data-ftr></i>` markers is
 * moved over once: the markers go, the chrome blocks come in, and its head gets chrome.css,
 * the phone viewport meta, the two theme-colour metas and the script that follows the mode.
 *
 *   node scripts/sync-preview-chrome.mjs           # rewrite the pages
 *   node scripts/sync-preview-chrome.mjs --check   # exit 1 when a page drifted
 */
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'revolution');
export const TOP = [
  '404', 'about', 'article', 'cookies', 'growth', 'gtm', 'insights', 'maintenance',
  'marketing', 'newsletter', 'privacy', 'work',
];
export const DETAIL_DIRS = ['work', 'apps', 'insights'];

/** The entry of the React pages: a page that loads it is not a static page any more. */
const REACT_BUNDLE = 'src="/revolution/assets/home/home.js';
const isReact = (path) => readFileSync(join(root, path), 'utf8').includes(REACT_BUNDLE);
/** A page that only forwards to its replacement (meta refresh) carries no chrome either. */
const isRedirect = (path) => /<meta http-equiv="refresh"/i.test(readFileSync(join(root, path), 'utf8'));

/** A page that stands alone on purpose (maintenance.html: shown while the site is down) has no shared chrome. */
const isStandalone = (path) => /<html[^>]* data-standalone/.test(readFileSync(join(root, path), 'utf8'));
const isStatic = (path) => !isReact(path) && !isRedirect(path) && !isStandalone(path);

/** Pages whose chrome may stand in for the old Home's, in order of preference. */
export const SOURCE_ORDER = ['gtm', 'marketing', 'growth', 'work', ...TOP];

/** Every static page that carries the chrome: `{ id, path, dir }` with `dir` empty for the top-level pages. */
export function pages() {
  return allPages().filter((page) => isStatic(page.path));
}

function allPages() {
  const top = TOP.map((id) => ({ id, path: `${id}.html`, dir: '' }));
  const detail = DETAIL_DIRS.flatMap((dir) =>
    readdirSync(join(root, dir))
      .filter((f) => f.endsWith('.html'))
      .sort()
      .map((f) => ({ id: `${dir}/${f.slice(0, -5)}`, path: `${dir}/${f}`, dir })),
  );
  return [...top, ...detail];
}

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

/** The chrome blocks of a page as [start, end) ranges; a block the page does not have is left out. `ft` is null on pages with their own footer. */
export function blocks(s) {
  const out = {};
  const cdb = s.indexOf('<aside class="cdb"');
  if (cdb >= 0) {
    const c = s.lastIndexOf('<!--', cdb);
    out.cdb = [cdb - c < 400 ? c : cdb, s.indexOf('</script>', cdb) + '</script>'.length];
  }
  const nav = s.indexOf('<nav class="nav" id="nav"');
  if (nav >= 0) {
    let navEnd = elementEnd(s, nav, 'nav');
    const tail = /^\s*<script>[^<]*getElementById\("nav"\)\.dataset\.t[^<]*<\/script>/.exec(s.slice(navEnd));
    if (tail) navEnd += tail[0].length;
    out.nav = [nav, navEnd];
  }
  const bk = s.indexOf('<div class="bk" id="bk"');
  if (bk >= 0) out.bk = [bk, elementEnd(s, bk, 'div')];
  const mn = s.indexOf('<div class="mn" id="mn"');
  if (mn >= 0) out.mn = [mn, elementEnd(s, mn, 'div')];
  const ft = s.indexOf('<section class="s ft"');
  out.ft = ft >= 0 ? [ft, elementEnd(s, ft, 'section')] : null;
  return out;
}

const slice = (s, r) => s.slice(r[0], r[1]);
const STM = /<div class="stm">[\s\S]*?<\/div>/;
const REL_ATTR = /\b(href|src|poster|data-src)="(?!https?:|\/|#|mailto:|data:|javascript:|\.\.\/)([^"]*)"/g;

/** `assets/x.webp` becomes `../assets/x.webp` in every attribute that points at a file of the site. */
const withBase = (x, dir) => (dir ? x.replace(REL_ATTR, (m, a, v) => `${a}="../${v}"`) : x);

const PORTRAIT = /(<img class="ft__me" src="((?:\.\.\/)?assets\/real\/)loft-head\.webp")/;

/** Phones and 1x screens take a smaller footer portrait; wide retina screens keep the full one. */
const lightPortrait = (ft) =>
  ft.replace(PORTRAIT, (m, img, base) =>
    `${img} srcset="${base}loft-head-m.webp 600w, ${base}loft-head-1200.webp 1200w, ${base}loft-head.webp 1800w" sizes="(max-width: 820px) 340px, 706px"`);

/** Home's block, with the three per-page bits swapped for the target's own. */
function adapt(ref, page, own) {
  const file = page.path.split('/').pop();
  const rel = (x) => withBase(x, page.dir);
  const home = page.dir ? '../index.html' : 'index.html';
  const lang = (x) => x.replaceAll(`href="${home}" hreflang="en"`, `href="${file}" hreflang="en"`);
  // the detail pages are dark until v4.js flips them, so their header starts light-on-dark; chrome.js then follows the real ground
  const nav = lang(rel(ref.nav)).replace('document.documentElement.dataset.mode==="dark"?"dark":"light"', page.dir ? '"dark"' : 'document.documentElement.dataset.mode==="dark"?"dark":"light"');
  const current = /<a href="([^"]+)" data-p="[^"]*" aria-current="page"/.exec(own.mn ?? '')?.[1]
    ?? (page.dir === 'insights' ? '../insights.html' : page.dir ? '../work.html' : undefined);
  let mn = lang(rel(ref.mn)).replace(' aria-current="page"', '');
  if (current) {
    const open = `<a href="${current}" data-p="`;
    const at = mn.indexOf(open);
    if (at >= 0) {
      const close = mn.indexOf('"', at + open.length) + 1;
      mn = mn.slice(0, close) + ' aria-current="page"' + mn.slice(close);
    }
  }
  let ft = lightPortrait(rel(ref.ft));
  if (own.ft) {
    const mine = STM.exec(own.ft);
    if (mine) ft = ft.replace(STM, () => mine[0]);
  }
  return { nav, mn, ft, cdb: rel(ref.cdb), bk: rel(ref.bk) };
}

/** Head work for a detail page that is moved over for the first time. */
function migrateHead(s) {
  const css = '<link rel="stylesheet" href="../assets/g22/chrome.css">';
  if (!s.includes('assets/g22/chrome.css')) {
    s = s.replace('<link rel="stylesheet" href="../assets/g22/g22.css"', `${css}<link rel="stylesheet" href="../assets/g22/g22.css"`);
  }
  s = s.replace(/<meta name="viewport" content="[^"]*">/, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
  if (!s.includes('name="theme-color"')) {
    const metas = '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#F4F4ED"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1C1F16">';
    s = s.replace(/(<meta name="viewport"[^>]*>)/, `$1${metas}`);
  }
  if (!s.includes('addEventListener("wl:mode",tc)')) {
    const tc = 'var tc=function(){var c=d.dataset.mode==="dark"?"#1C1F16":"#F4F4ED";document.querySelectorAll(\'meta[name="theme-color"]\').forEach(function(e){e.content=c})};tc();addEventListener("wl:mode",tc)';
    s = s.replace('localStorage.setItem("wl-mode",m)}catch(e){}})()</script>', `localStorage.setItem("wl-mode",m)}catch(e){}${tc}})()</script>`);
  }
  // scripts: the old light/dark switch goes, the shared chrome script and the focus trap come in
  s = s.replace('<script src="../assets/g22/modes4.js"></script>', '');
  // chrome.js runs right after v4.js, which flips the page to light, so the header is never read against the wrong ground
  if (!s.includes('assets/g22/chrome.js')) {
    s = s.replace('<script src="../assets/v4/v4.js"></script>', '<script src="../assets/v4/v4.js"></script><script src="../assets/g22/chrome.js"></script>');
    s = s.replace('<script src="../assets/motion/ui.js" defer></script>', '<script src="../assets/motion/ui.js" defer></script>\n<script src="../assets/g22/menu-a11y.js" defer></script>');
  }
  return s;
}

/**
 * The chrome as the Home carried it, taken from the first static page of SOURCE_ORDER: its language
 * links point at index.html again and its footer portrait loses the smaller renditions, which `adapt`
 * adds back. Which menu link is current is reset by `adapt` too. Null when every page is React.
 */
export function chromeSource() {
  const id = SOURCE_ORDER.find((name) => existsSync(join(root, `${name}.html`)) && isStatic(`${name}.html`));
  if (!id) return null;
  const file = `${id}.html`;
  const html = readFileSync(join(root, file), 'utf8')
    .replaceAll(`href="${file}" hreflang="en"`, 'href="index.html" hreflang="en"')
    .replace(/(<img class="ft__me" src="assets\/real\/loft-head\.webp") srcset="[^"]*" sizes="[^"]*"/, '$1');
  return { id, html };
}

export function sync({ check = false } = {}) {
  const source = chromeSource();
  if (!source) return [];
  // Every content page is a React page now; when the source is the only static page left, there is nothing to copy to.
  if (!pages().some((page) => page.path !== `${source.id}.html`)) return [];
  const homeSrc = source.html;
  const hb = blocks(homeSrc);
  const ref = {
    cdb: slice(homeSrc, hb.cdb),
    nav: slice(homeSrc, hb.nav),
    bk: slice(homeSrc, hb.bk),
    mn: slice(homeSrc, hb.mn),
    ft: slice(homeSrc, hb.ft),
  };
  const drift = [];
  for (const page of pages()) {
    const path = join(root, page.path);
    const before = readFileSync(path, 'utf8');
    let s = before;
    if (s.includes('<i data-nav></i>')) {
      // first move of a detail page: drop the old markers, put placeholders where the blocks go
      s = migrateHead(s).replace('<i data-nav></i>', '');
      s = s.replace(/<body([^>]*)>/, '<body$1>\n<!--r8-nav-->\n');
      s = s.replace('<i data-ftr></i>', '<!--r8-ft-->');
    }
    if (s.includes('<!--r8-nav-->')) {
      const own = { mn: null, ft: null };
      const next = adapt(ref, page, own);
      s = s.replace('<!--r8-nav-->', `${next.cdb}\n${next.nav}`);
      s = s.replace('<!--r8-ft-->', `${next.ft}\n${next.bk}\n${next.mn}`);
    } else {
      const b = blocks(s);
      const own = { mn: slice(s, b.mn), ft: b.ft ? slice(s, b.ft) : null };
      const next = adapt(ref, page, own);
      // Replace from the end of the file backwards so earlier offsets stay valid.
      const edits = [
        [b.mn, next.mn],
        ...(b.ft ? [[b.ft, next.ft]] : []),
        [b.bk, next.bk],
        [b.cdb ? [b.cdb[0], b.nav[1]] : b.nav, next.cdb + '\n' + next.nav],
      ].sort((x, y) => y[0][0] - x[0][0]);
      for (const [r, text] of edits) s = s.slice(0, r[0]) + text + s.slice(r[1]);
    }
    if (s !== before) {
      drift.push(page.id);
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
