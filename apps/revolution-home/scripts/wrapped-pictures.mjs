/* The AI Wrapped pictures the rest of the site shows: the three result pictures of the Home block (wrapped-promo.tsx) in every
   language, and the cover of the menu item (src/lib/menu/data.ts). Drawn by the code of /wrapped/ (src/lib/wrapped/) from its
   invented sample year, so they are the same pictures a visitor gets there.
   node apps/revolution-home/scripts/wrapped-pictures.mjs [en,pl,…]
   → public/revolution/h/wrapped/<variant>-<lang>-<light|dark>.webp and public/revolution/h/menu/wrapped-<light|dark>.webp.
   COVER_ONLY=1 node apps/revolution-home/scripts/wrapped-pictures.mjs en draws the cover of the menu item alone.
   Run it again after a change to the drawing, the sample year or the words of /wrapped/. Needs Chromium (playwright).
   WRAPPED_SRC=<folder> draws with the src/lib/wrapped/ of another checkout; the files are still written here. */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import sharp from 'sharp';

const LANGS = ['en', 'pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];
const only = process.argv[2]?.split(',') ?? LANGS;
/* What the Home block shows: Map in the middle, dark in both themes; Layers and Tools beside it in the colours of the theme. */
const PICTURES = [['map', true], ['layers', false], ['layers', true], ['tools', false], ['tools', true]];
/* The pictures print at 200 to 400 px wide there, so the persona badge is drawn bigger than on /wrapped/ to stay readable. The map
   card stands about 1.2 times wider than the two beside it, so its badge needs less to print as big; a bigger one crowds its tags. */
const BADGE = { map: 1.45, layers: 1.7, tools: 1.7 };
const out = 'public/revolution/h/wrapped';
mkdirSync(out, { recursive: true });

const js = await build({ stdin: { contents: "export * from './src/lib/wrapped/index'; export { wrappedT } from './src/lib/wrapped/i18n'; export { drawMap } from './src/lib/wrapped/map'; export { pen } from './src/lib/wrapped/pen'; export { planBadge, drawBadge } from './src/lib/wrapped/badge';", resolveDir: process.env.WRAPPED_SRC ?? process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'iife', globalName: 'Wrapped' });
const font = (w) => `data:font/woff2;base64,${readFileSync(`public/revolution/h/wojciech-io-${w}.woff2`).toString('base64')}`;
const faces = [
  ...[400, 500].map((w) => `@font-face{font-family:"wojciech-io";font-weight:${w};src:url(${font(w)})}`),
  ...['Arabic', 'Japanese'].flatMap((f) => [[400, '100 450'], [600, '451 900']].map(([w, r]) => `@font-face{font-family:"wojciech-io ${f}";font-weight:${r};src:url(${font(`${f.toLowerCase()}-${w}`)})}`)),
].join('');
const FACES = ['wojciech-io', 'wojciech-io Arabic', 'wojciech-io Japanese'];
const png = (url) => Buffer.from(url.split(',')[1], 'base64');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  for (const lang of only) {
    await page.setContent(`<style>${faces}</style><canvas></canvas>`);
    await page.addScriptTag({ content: js.outputFiles[0].text });
    await page.evaluate(async ({ lang, FACES }) => {
      const W = window.Wrapped, t = W.wrappedT(lang);
      window.year = W.sampleYear(t); window.words = W.pictureWords(t);
      const text = JSON.stringify([window.year, window.words]);
      await Promise.all(FACES.flatMap((f) => [400, 500].map((w) => document.fonts.load(`${w} 40px "${f}"`, text))));
    }, { lang, FACES });
    for (const [variant, dark] of process.env.COVER_ONLY ? [] : PICTURES) {
      const url = await page.evaluate((o) => { const c = document.querySelector('canvas'); window.Wrapped.drawWrapped(c, window.year, { ...o, words: window.words }); return c.toDataURL('image/png'); }, { variant, format: 'feed', dark, scale: 1, badge: BADGE[variant] });
      /* shown at most 400 px wide, so 720 covers a 2x screen at the size of the phone and the side cards */
      await sharp(png(url)).resize({ width: 720 }).webp({ quality: 82 }).toFile(join(out, `${variant}-${lang}-${dark ? 'dark' : 'light'}.webp`));
    }
    /* The menu cover: the land of the map with two of its countries, the lit one and one more, and under them the badge of the
       sample year: its AI type and its AI age, which is what the item promises. The panel shows the picture whole on a wide
       screen and only its right part between 900 and 1199 px (object-position 100%), so the lit country and its tag sit in
       that part, the other tag left of it, and the badge at the right edge. 994 × 882 is the shape of the panel at its widest.
       The badge is drawn on a canvas of its own and laid over the map: the map's pen clears its canvas when it is made. */
    if (lang === 'en') {
      for (const dark of [false, true]) {
        const url = await page.evaluate((dark) => {
          const W = window.Wrapped, c = document.querySelector('canvas'), y = window.year, year = { ...y, themes: [y.themes[0], y.themes[2]] };
          const w = 994, h = 882, edge = 36, lift = 60; /* a panel that is wider than the picture cuts a little off its top and bottom */
          W.drawMap(c, year, dark, w, h, 1, window.words, true);
          const b = document.createElement('canvas'), room = 70, p = W.pen(b, 900, 220, 1, window.words.rtl);
          const plan = W.planBadge(p, y, window.words, false, w - edge * 2 - room);
          b.width = Math.ceil(plan.w + room * 2); b.height = plan.h + room * 2;
          const q = W.pen(b, b.width, b.height, 1, window.words.rtl);
          W.drawBadge(q, dark, plan, room, room);
          c.getContext('2d').drawImage(b, w - edge - plan.w - room, h - lift - plan.h - room);
          return c.toDataURL('image/png');
        }, dark);
        await sharp(png(url)).webp({ quality: 78 }).toFile(`public/revolution/h/menu/wrapped-${dark ? 'dark' : 'light'}.webp`);
      }
    }
    console.log(lang, 'done');
  }
} finally { await browser.close(); }
