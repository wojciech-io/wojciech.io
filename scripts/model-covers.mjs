// Draws the covers of the model pages: public/models/covers/<maker>-<angle>-<theme>.webp, the mark of the maker on a lime key that
// stands above the keys of the other makers.
//   node scripts/model-covers.mjs [maker ...]         every maker in src/data/model-covers.json when none is named, only what is missing
//   FORCE=1 node scripts/model-covers.mjs openai      draw again
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { MAKER_MARK } from '../src/data/model-marks.ts';

const OUT = 'public/models/covers', SIZE = 1100, COLS = 7, HOT = 24; // the middle key of 7 x 7
const ANGLES = JSON.parse(readFileSync('src/data/model-covers.json', 'utf8'));
const LETTER = { moss: 'M3 21V3h4.7L12 13.4 16.3 3H21v18h-4V10.6L13.6 19h-3.2L7 10.6V21z' }; // no mark in vector
const FINE = { fishaudio: [1.3, 0.22], reve: [1.24, 0.14], speechify: [1.3, 0], bfl: [1.14, 0.08], minimax: [1.1, 0.1] }; // thin or flat marks: larger, and a hair thicker
const VIEW = { 1: [50, -32], 2: [46, 28], 3: [34, -14] }; // how far the keyboard leans back, and its turn
const only = process.argv.slice(2);
const jobs = (only.length ? only : Object.keys(ANGLES)).flatMap((m) => {
  if (!ANGLES[m]) throw new Error(`${m} is not in src/data/model-covers.json`);
  return ANGLES[m].flatMap((a) => ['light', 'dark'].map((t) => [m, a, t]));
}).filter((j) => process.env.FORCE || !existsSync(`${OUT}/${j.join('-')}.webp`));
if (!jobs.length) { console.log('nothing to draw'); process.exit(0); }

const mark = (m) => { const d = MAKER_MARK[m] ?? LETTER[m]; if (!d) throw new Error(`no mark for ${m}`); return d; };
/** The other makers, in an order of its own for each cover. Repeats are half a keyboard apart. */
function others(maker, angle) {
  const list = Object.keys(ANGLES).filter((m) => m !== maker && MAKER_MARK[m]);
  let seed = [...`${maker}${angle}`].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  for (let i = list.length - 1; i > 0; i -= 1) { seed = (seed * 1103515245 + 12345) >>> 0; const j = (seed >>> 8) % (i + 1); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
function html(maker, angle, theme) {
  const dark = theme === 'dark', [lean, turn] = VIEW[angle], list = others(maker, angle);
  const key = (i) => {
    const hot = i === HOT, who = hot ? maker : list[i % list.length], [grow, bold] = FINE[who] ?? [1, 0], size = (hot ? 178 : 132) * grow;
    const wall = hot ? (dark ? '#8fae00' : '#9dbf00') : dark ? '#0b0c0d' : '#b4b8ba';
    const face = hot ? 'linear-gradient(150deg,#f0ffa6,#d2ff00 40%,#c4ee00)' : dark ? 'linear-gradient(150deg,#43474a,#1f2123 55%,#161718)' : 'linear-gradient(150deg,#fff,#f1f2f2 55%,#dfe1e2)';
    const edge = Array.from({ length: hot ? 26 : 14 }, (_, k) => `${(k + 1) * (turn < 0 ? -1.6 : 1.6)}px ${(k + 1) * 2.6}px 0 ${wall}`);
    const shadow = [`inset 0 3px 2px rgb(255 255 255/${hot || !dark ? 0.95 : 0.3})`, `inset 0 -6px 12px rgb(0 0 0/${dark && !hot ? 0.35 : 0.08})`, ...edge, `${turn < 0 ? -50 : 50}px 80px 70px rgb(0 0 0/${dark ? 0.85 : 0.26})`, ...(hot ? [`0 0 190px 46px rgb(210 255 0/${dark ? 0.3 : 0.55})`] : [])];
    return `<div ${hot ? 'id="hot"' : ''} style="display:grid;place-items:center;height:300px;border-radius:62px;position:relative;z-index:${hot ? 5 : 1};${hot ? `transform:translate(${turn < 0 ? 14 : -14}px,-26px);` : ''}background:${face};color:${hot ? '#0a0a0a' : dark ? '#e9ecee' : '#34383a'};box-shadow:${shadow}">`
      + `<svg viewBox="0 0 24 24" overflow="visible" width="${size}" height="${size}"><path fill="currentColor" stroke="currentColor" stroke-width="${bold}" d="${mark(who)}"/></svg></div>`;
  };
  return `<body style="margin:0"><div style="position:relative;width:${SIZE}px;height:${SIZE}px;overflow:hidden;background:${dark ? '#060607' : '#d3d6d7'}">
    <div id="board" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) perspective(2400px) rotateX(${lean}deg) rotateZ(${turn}deg) scale(1.28);display:grid;grid-template-columns:repeat(${COLS},300px);gap:30px">${Array.from({ length: COLS * COLS }, (_, i) => key(i)).join('')}</div>
    <div style="position:absolute;inset:0;background:radial-gradient(760px 720px at 50% 50%,transparent 42%,${dark ? 'rgb(6 6 7/.92)' : 'rgb(236 238 238/.85)'})"></div>
    <div style="position:absolute;inset:0;background:radial-gradient(800px 500px at 20% 0,rgb(255 255 255/${dark ? 0.16 : 0.7}),transparent)"></div></div>`;
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (let i = 0; i < jobs.length; i += 6) {
  await Promise.all(jobs.slice(i, i + 6).map(async (job) => {
    const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
    await page.setContent(html(...job));
    await page.evaluate((mid) => { // the lime key goes to the middle of the picture
      const r = document.getElementById('hot').getBoundingClientRect(), b = document.getElementById('board');
      b.style.marginLeft = `${mid - (r.left + r.right) / 2}px`; b.style.marginTop = `${mid - (r.top + r.bottom) / 2 - 20}px`;
    }, SIZE / 2);
    await sharp(await page.screenshot()).webp({ quality: 84 }).toFile(`${OUT}/${job.join('-')}.webp`);
    await page.close();
  }));
}
await browser.close();
console.log(`${jobs.length} covers`);
