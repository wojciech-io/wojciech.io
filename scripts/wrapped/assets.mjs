/* The still pictures of the /wrapped/ landing, drawn from the invented sample year: the land of the hero, the pictures and the link preview.
   node scripts/wrapped/assets.mjs  →  public/wrapped/*.webp and public/wrapped/og.png. Run it again after a change to the drawing. */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import sharp from 'sharp';

const out = 'public/wrapped';
mkdirSync(out, { recursive: true });
/* The pictures the page shows, plus the two the link preview is made of. Only the first ones are written out. */
const SHOWN = ['map-feed-dark', 'layers-feed-light', 'tools-feed-dark'];
const PICTURES = [['map', 'feed', true], ['layers', 'feed', false], ['tools', 'feed', true], ['map', 'feed', false], ['map', 'story', true]];
const js = await build({ stdin: { contents: "export * from './src/lib/wrapped/index'; export { SAMPLE } from './src/lib/wrapped/sample';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'iife', globalName: 'Wrapped' });
const font = (w) => `data:font/woff2;base64,${readFileSync(`public/revolution/h/wojciech-io-${w}.woff2`).toString('base64')}`;
const faces = [400, 500].map((w) => `@font-face{font-family:"wojciech-io";font-weight:${w};src:url(${font(w)})}`).join('');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  await page.setContent(`<style>${faces}</style><canvas></canvas>`);
  await page.addScriptTag({ content: js.outputFiles[0].text });
  await page.evaluate(() => Promise.all([400, 500].map((w) => document.fonts.load(`${w} 40px wojciech-io`))));
  const png = {};
  for (const [variant, format, dark] of PICTURES) {
    const url = await page.evaluate((o) => { const c = document.querySelector('canvas'); window.Wrapped.drawWrapped(c, window.Wrapped.SAMPLE, o); return c.toDataURL('image/png'); }, { variant, format, dark, scale: 1 });
    const name = `${variant}-${format}-${dark ? 'dark' : 'light'}`;
    png[name] = Buffer.from(url.split(',')[1], 'base64');
    if (SHOWN.includes(name)) await sharp(png[name]).resize({ width: 960 }).webp({ quality: 86 }).toFile(join(out, `${name}.webp`));
  }

  /* The hero: the land of the map alone, at night, square. */
  const land = await page.evaluate(() => { const c = document.querySelector('canvas'); window.Wrapped.drawHeroLand(c, window.Wrapped.SAMPLE, { dark: true, size: 1400 }); return c.toDataURL('image/png'); });
  await sharp(Buffer.from(land.split(',')[1], 'base64')).resize({ width: 1200 }).webp({ quality: 74 }).toFile(join(out, 'hero-land.webp'));

  /* The link preview: the name on the left, the post and the story of the map on the right. */
  const src = (n) => `data:image/png;base64,${png[n].toString('base64')}`;
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(`<style>${faces}
    *{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#f3f3f3;font-family:"wojciech-io";color:#0a0a0a;position:relative}
    .t{position:absolute;left:72px;top:72px;width:560px}.k{font-weight:500;font-size:30px;color:rgb(10 10 10 / .6)}
    h1{margin-top:22px;font-weight:500;font-size:104px;line-height:.98;letter-spacing:-.045em}
    .u{position:absolute;left:72px;bottom:64px;font-weight:500;font-size:28px}.u b{display:inline-block;width:14px;height:14px;margin-right:12px;background:#D2FF00;border-radius:3px}
    img{position:absolute;border-radius:18px;box-shadow:0 40px 80px -30px rgb(10 10 10 / .45),0 0 0 1px rgb(10 10 10 / .06)}
    .s{left:880px;top:60px;width:300px;transform:rotate(7deg)}.f{left:640px;top:96px;width:400px;transform:rotate(-4deg)}
  </style><div class="t"><p class="k">AI Wrapped 2026</p><h1>Your year with AI, in one picture</h1></div><p class="u"><b></b>wojciech.io/wrapped</p>
  <img class="s" src="${src('map-story-dark')}"><img class="f" src="${src('map-feed-light')}">`);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await sharp(await page.screenshot({ type: 'png' })).png({ compressionLevel: 9, palette: false }).toFile(join(out, 'og.png'));
} finally { await browser.close(); }
