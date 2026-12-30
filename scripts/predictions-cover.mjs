// Draws the cover of the yearly predictions: the keyboard of the other covers with the year on four keys, the last one lime,
// and a sign for each of the ten bets on the keys around it. No words, so one pair of pictures serves every language.
//   node scripts/predictions-cover.mjs 2027 2027-predictions
// Each page of the set gets its own cover: the same keyboard, closer, with the sign of the page on the lime key.
// It also draws the pictures of the AI Espresso issue about them: the head, one lime key per bet in the mail, and the logo key.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { BET_SIGN } from '../packages/mdx-components/lib/betSigns.ts';

const [year = '2027', slug = '2027-predictions'] = process.argv.slice(2);
const FONT = readFileSync('public/fonts/wojciech-io-500.ttf').toString('base64');
const COLS = 8, ROWS = 6, W = 1200, H = 750;
/* one sign per bet, 24 x 24, drawn as lines */
const SIGN = [
  'M6 3h4l1.6 5-2.4 1.6a12 12 0 0 0 5.2 5.2L16 12.4l5 1.6v4a3 3 0 0 1-3.2 3A16 16 0 0 1 3 6.2A3 3 0 0 1 6 3', // the bank calls
  'M6 11V8a6 6 0 0 1 12 0v3M4.5 11h15v10h-15zM12 15v2.5', // an account locked until 15
  'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2', // the sofa
  'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5M11 18.5h2', // the phone you keep
  'M4 6h16v15H4zM4 10.5h16M8 3v5M16 3v5M9 15.5l2 2 4-4', // the appointment
  'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0', // the song
  'M12 3v9M6.5 6.5a8 8 0 1 0 11 0', // switched off
  'M13 2 5 13.5h6L10.5 22 19 10h-6.2z', // power
  'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7', // the microphone
  'M6 6m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M18 18m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 9v5a4 4 0 0 0 4 4h5M18 15v-5a4 4 0 0 0-4-4h-1', // agents
];
/* the pages, with the sign their key carries everywhere on the site */
const PAGES = { money: 'cash', shopping: 'box', cars: 'car', work: 'office', software: 'money', health: 'heart', home: 'home', kids: 'book', politics: 'vote', defence: 'drone', culture: 'song' };
const first = COLS * 3 + 2; // where the year starts
const html = (dark, sign = -1) => {
  let n = 0;
  const key = (i) => {
    const d = year[i - first], digit = sign === -1 && i >= first && i < first + 4, hot = i === first + 3;
    const face = hot ? 'linear-gradient(150deg,#ecff8f,#d2ff00 42%,#c2ea00)' : dark ? 'linear-gradient(150deg,#3d4043,#1f2123 55%,#17181a)' : 'linear-gradient(150deg,#fff,#f3f4f4 55%,#e2e4e5)';
    const wall = hot ? (dark ? '#8fae00' : '#9dbf00') : dark ? '#0a0b0c' : '#b6babc';
    const up = hot ? 22 : 12;
    const edge = Array.from({ length: up }, (_, k) => `${-(k + 1) * 0.8}px ${(k + 1) * 1.5}px 0 ${wall}`);
    const shadow = [`inset 0 2px 1px rgb(255 255 255/${hot || !dark ? 0.95 : 0.25})`, ...edge, `-24px 44px 44px rgb(0 0 0/${dark ? 0.8 : 0.2})`];
    const ink = hot ? '#0a0a0a' : digit ? (dark ? '#f4f5f5' : '#0a0a0a') : dark ? '#777c80' : '#8b9093';
    const inner = digit ? `<b>${d}</b>` : `<svg viewBox="0 0 24 24" width="${hot ? 104 : 74}" height="${hot ? 104 : 74}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${hot ? (typeof sign === 'string' ? BET_SIGN[sign] : SIGN[sign]) : SIGN[(n++ * 3 + 1) % SIGN.length]}"/></svg>`;
    return `<div class="k" ${hot ? 'id="hot"' : ''} style="background:${face};color:${ink};box-shadow:${shadow};z-index:${hot ? 3 : 1};${hot ? 'transform:translate(8px,-16px)' : ''}">${inner}</div>`;
  };
  return `<style>@font-face{font-family:W;src:url(data:font/ttf;base64,${FONT});font-weight:500}body{margin:0;font-family:W}
  .k{display:grid;place-items:center;height:186px;border-radius:36px;position:relative}.k b{font-weight:500;font-size:158px;line-height:1;letter-spacing:-.04em}</style>
  <div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${dark ? '#070708' : '#dcdfe0'}">
  <div id="board" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) perspective(2200px) rotateX(38deg) rotateZ(-13deg) scale(1.14);display:grid;grid-template-columns:repeat(${COLS},186px);gap:20px">${Array.from({ length: COLS * ROWS }, (_, i) => key(i)).join('')}
    <i style="position:absolute;z-index:2;pointer-events:none;width:760px;height:760px;left:${5 * 206 + 93 - 380}px;top:${3 * 206 + 93 - 380}px;background:radial-gradient(closest-side,rgb(210 255 0/${dark ? 0.3 : 0.6}),rgb(210 255 0/${dark ? 0.1 : 0.2}) 52%,transparent)"></i></div>
  <div style="position:absolute;inset:0;background:radial-gradient(760px 520px at 50% 52%,transparent 48%,${dark ? 'rgb(7 7 8/.9)' : 'rgb(238 240 240/.88)'})"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(900px 420px at 16% 0,rgb(255 255 255/${dark ? 0.1 : 0.6}),transparent)"></div></div>`;
};

const browser = await chromium.launch();
for (const dark of [false, true]) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(html(dark));
  await page.evaluate(() => document.fonts.ready);
  const shot = await page.screenshot();
  const out = (px, end) => sharp(shot).resize(px).webp({ quality: 84 }).toFile(`public/revolution/h/covers/${slug}${dark ? '-d' : ''}${end}.webp`);
  await Promise.all([out(1200, ''), out(640, '-s')]);
  if (!dark) await sharp(shot).resize(1200, 630, { fit: 'cover' }).webp({ quality: 84 }).toFile(`public/images/insights/${slug}.webp`);
}

// the pages
for (const dark of [false, true]) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
  for (const [name, sign] of Object.entries(PAGES)) {
    await page.setContent(html(dark, sign));
    await page.evaluate(() => document.fonts.ready);
    const hot = await page.locator('#hot').boundingBox();
    const shot = await page.screenshot();
    const crop = (w, h) => { const cw = 1950, ch = Math.round((cw * h) / w); return sharp(shot).extract({ left: Math.round(Math.min(Math.max((hot.x + hot.width / 2) * 3 - cw * 0.55, 0), W * 3 - cw)), top: Math.round(Math.min(Math.max((hot.y + hot.height / 2) * 3 - ch / 2, 0), H * 3 - ch)), width: cw, height: ch }).resize(w, h); };
    await Promise.all([1200, 640].map(async (px) => sharp(await crop(1200, 750).toBuffer()).resize(px).webp({ quality: 84 }).toFile(`public/revolution/h/covers/${slug}-${name}${dark ? '-d' : ''}${px === 640 ? '-s' : ''}.webp`)));
    if (!dark) await crop(1200, 630).webp({ quality: 84 }).toFile(`public/images/insights/${slug}-${name}.webp`);
  }
}

// the mail: twice the size it is shown at, JPEG because some programs still refuse WebP
const MAIL = 'public/images/email/espresso';
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const draw = async (dark, sign) => { await page.setContent(html(dark, sign)); await page.evaluate(() => document.fonts.ready); return page.screenshot(); };
await sharp(await draw(true)).extract({ left: 120, top: 200, width: 2160, height: 1080 }).resize(1200, 600).jpeg({ quality: 86 }).toFile(`${MAIL}/hero-${slug}.jpg`);
for (const [name, sign] of ['visit', 'car', 'phone'].map((k) => [k, k])) {
  const shot = await draw(true, sign);
  const hot = await page.locator('#hot').boundingBox();
  const side = 940, at = (v, max) => Math.round(Math.min(Math.max(v * 2 - side / 2, 0), max * 2 - side));
  await sharp(shot).extract({ left: at(hot.x + hot.width / 2, W), top: at(hot.y + hot.height / 2, H), width: side, height: side }).resize(600).jpeg({ quality: 86 }).toFile(`${MAIL}/bet-${name}.jpg`);
}
await page.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="136" height="148" viewBox="0 0 34 37"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e4ff66"/><stop offset=".5" stop-color="#d2ff00"/></linearGradient></defs><rect y="3" width="34" height="34" rx="8" fill="#9dbf00"/><rect width="34" height="34" rx="8" fill="url(#a)"/><path transform="translate(1.6 .2) scale(.96)" d="M8 14.5V21a4 4 0 0 0 8 0V14.5M16 14.5V21a4 4 0 0 0 8 0V6.5" fill="none" stroke="#0a0a0a" stroke-width="4"/></svg>`);
await page.locator('svg').screenshot({ path: `${MAIL}/key-w.png`, omitBackground: true });
await browser.close();
