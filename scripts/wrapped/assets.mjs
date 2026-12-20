/* The still pictures of the /wrapped/ landing, drawn from the invented sample year: the land of the hero, the pictures and the link preview.
   node scripts/wrapped/assets.mjs [en,pl,…]  →  public/wrapped/*.webp for English, public/wrapped/<lang>/*.webp for the other
   languages, each with the sample year and the words of its language. Run it again after a change to the drawing or the tables.
   The link preview of every language is the site's own share card, drawn at build time (src/lib/mountRoot.ts); og.png is only the
   address that build step replaces. */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import sharp from 'sharp';

const LANGS = ['en', 'pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];
const only = process.argv[2]?.split(',') ?? LANGS;
/* The pictures the page shows. */
const PICTURES = [['map', 'feed', true], ['layers', 'feed', false], ['tools', 'feed', true]];
const js = await build({ stdin: { contents: "export * from './src/lib/wrapped/index'; export { wrappedT } from './src/lib/wrapped/i18n';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'iife', globalName: 'Wrapped' });
const font = (w) => `data:font/woff2;base64,${readFileSync(`public/revolution/h/wojciech-io-${w}.woff2`).toString('base64')}`;
/* The same faces as the site: Latin, and the Arabic and Japanese cuts at 400 and 600 for the weights around them. */
const faces = [
  ...[400, 500].map((w) => `@font-face{font-family:"wojciech-io";font-weight:${w};src:url(${font(w)})}`),
  ...['Arabic', 'Japanese'].flatMap((f) => [[400, '100 450'], [600, '451 900']].map(([w, r]) => `@font-face{font-family:"wojciech-io ${f}";font-weight:${r};src:url(${font(`${f.toLowerCase()}-${w}`)})}`)),
].join('');
const FACES = ['wojciech-io', 'wojciech-io Arabic', 'wojciech-io Japanese'];

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  for (const lang of only) {
    const out = lang === 'en' ? 'public/wrapped' : `public/wrapped/${lang}`;
    mkdirSync(out, { recursive: true });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.setContent(`<style>${faces}</style><canvas></canvas>`);
    await page.addScriptTag({ content: js.outputFiles[0].text });
    /* The year and the words of the language, and the faces its letters need, before anything is drawn. */
    await page.evaluate(async ({ lang, FACES }) => {
      const W = window.Wrapped, t = W.wrappedT(lang);
      window.year = W.sampleYear(t); window.words = W.pictureWords(t);
      const text = JSON.stringify([window.year, window.words]);
      await Promise.all(FACES.flatMap((f) => [400, 500].map((w) => document.fonts.load(`${w} 40px "${f}"`, text))));
    }, { lang, FACES });
    for (const [variant, format, dark] of PICTURES) {
      const url = await page.evaluate((o) => { const c = document.querySelector('canvas'); window.Wrapped.drawWrapped(c, window.year, { ...o, words: window.words }); return c.toDataURL('image/png'); }, { variant, format, dark, scale: 1 });
      const name = `${variant}-${format}-${dark ? 'dark' : 'light'}`;
      await sharp(Buffer.from(url.split(',')[1], 'base64')).resize({ width: 960 }).webp({ quality: 86 }).toFile(join(out, `${name}.webp`));
    }

    /* The hero: the land of the map alone, at night, square, in two widths so a phone takes the smaller one. */
    const land = await page.evaluate(() => { const c = document.querySelector('canvas'); window.Wrapped.drawHeroLand(c, window.year, { dark: true, size: 1400, words: window.words }); return c.toDataURL('image/png'); });
    const landPng = Buffer.from(land.split(',')[1], 'base64');
    await sharp(landPng).resize({ width: 1200 }).webp({ quality: 74 }).toFile(join(out, 'hero-land.webp'));
    await sharp(landPng).resize({ width: 720 }).webp({ quality: 72 }).toFile(join(out, 'hero-land-720.webp'));

    console.log(lang, 'done');
  }
} finally { await browser.close(); }
