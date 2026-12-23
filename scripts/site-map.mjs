// Builds the private site map (functions/mapa/) into dist/mapa/: the script, its styles and the data of every page in the
// sitemap. Runs after the search index, so nothing here is ever searchable. No HTML is written: the function serves it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { join, locs, read } from '../src/site-map/extract.js';

const DIST = 'dist', OUT = `${DIST}/mapa`;
mkdirSync(OUT, { recursive: true });
await build({ entryPoints: ['src/site-map/app.js', 'src/site-map/app.css'], outdir: OUT, bundle: true, minify: true, format: 'iife', target: 'es2022', loader: { '.html': 'text' }, external: ['/revolution/*'], legalComments: 'eof', logLevel: 'warning' });

const xml = (url) => locs(readFileSync(DIST + new URL(url).pathname, 'utf8'));
const paths = [...new Set(xml('https://wojciech.io/sitemap-index.xml').flatMap(xml).map((u) => new URL(u).pathname))];
const missing = paths.filter((p) => !existsSync(`${DIST}${p}index.html`));
if (missing.length) throw new Error(`site map: in the sitemap, not in the build: ${missing.slice(0, 5).join(', ')}`);
const data = join(paths.map((p) => read(p, readFileSync(`${DIST}${p}index.html`, 'utf8'))));
writeFileSync(`${OUT}/data.json`, JSON.stringify({ at: new Date().toISOString(), ...data }));
console.log(`site map: ${data.pages.length} pages, ${data.links.length} links`);
