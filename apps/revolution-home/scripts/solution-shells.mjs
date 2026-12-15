#!/usr/bin/env node
/**
 * Writes the shells of the problem pages from src/data/solutions.ts:
 *
 *   public/revolution/solutions.html            the index
 *   public/revolution/solutions/<slug>.html     one per problem
 *
 *   node apps/revolution-home/scripts/solution-shells.mjs
 *   npm run build:home && node apps/revolution-home/scripts/prerender.mjs solutions.html solutions/<slug>.html ...
 *
 * Each <head> gets its own title, description, canonical, Open Graph tags and JSON-LD (FAQPage and
 * BreadcrumbList; BreadcrumbList and ItemList on the index). Markup already prerendered into #root is kept, so
 * the two scripts can run in any order. Run this after a change to the data, then the prerender.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOLUTIONS, INDEX, urlOf, jsonLd } from '../src/data/solutions.ts';

const PAGES = fileURLToPath(new URL('../../../public/revolution/', import.meta.url));
const ENTRY = '/revolution/assets/home/home.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** JSON inside <script>: a "</" in the text cannot close the element. */
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

// The canonical is an absolute address, not a file the browser loads, so there is nothing to hash. Semgrep's
// missing-integrity rule flags it anyway; the comment in front of it silences that one line and no other.
function shell({ title, description, url, body, graph }) {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<base href="/revolution/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#FFFFFF">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0A0A0A">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<!-- nosemgrep: html.security.audit.missing-integrity.missing-integrity -->
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="/revolution/assets/real/loft-og.webp">
<meta name="apple-mobile-web-app-title" content="Wojciech">
<link rel="icon" href="/revolution/h/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/revolution/h/brand/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/revolution/h/brand/apple-touch-icon.png">
<script>(function(){var r=document.documentElement,t=null;try{t=localStorage.getItem('ws-theme')}catch(e){}r.dataset.theme=t==='dark'||t==='light'?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.dataset.bg='lobby'})()</script>
<link rel="preload" href="/revolution/h/geist.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/revolution/h/mona-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/revolution/assets/home/home.css">
${graph.map(ld).join('\n')}
</head>
<body ${body}>
<div id="root"></div>
<script type="module" src="${ENTRY}"></script>
</body>
</html>
`;
}

function readIfThere(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

/** Keeps the prerendered #root of an existing shell. */
function write(file, html) {
  const path = join(PAGES, file);
  const old = readIfThere(path);
  if (old !== null) {
    const a = old.indexOf('<div id="root">'), b = old.indexOf(`<script type="module" src="${ENTRY}"`);
    if (a >= 0 && b > a) {
      const root = old.slice(a, old.lastIndexOf('</div>', b) + '</div>'.length);
      html = html.replace('<div id="root"></div>', () => root);
    }
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  console.log(file);
}

write('solutions.html', shell({ title: INDEX.title, description: INDEX.description, url: urlOf(), body: 'data-page="solutions"', graph: jsonLd() }));
for (const s of SOLUTIONS) {
  write(`solutions/${s.slug}.html`, shell({ title: s.title, description: s.description, url: urlOf(s.slug), body: `data-page="solution" data-solution="${s.slug}"`, graph: jsonLd(s.slug) }));
}
