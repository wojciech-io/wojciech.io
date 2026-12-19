/* Renders the three AI Wrapped variants on the invented sample year, in both formats and both themes.
   node scripts/wrapped/render.mjs <out folder> [map,layers,tools] [scale]  →  map-feed-light.png … and one sheet per variant */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import sharp from 'sharp';

const [out, which = 'map,layers,tools', scale = '2'] = process.argv.slice(2);
if (!out) throw new Error('Say where to write: node scripts/wrapped/render.mjs <out folder>');
mkdirSync(out, { recursive: true });
const js = await build({ stdin: { contents: "export * from './src/lib/wrapped/index'; export { SAMPLE } from './src/lib/wrapped/sample';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'iife', globalName: 'Wrapped' });
const face = (w) => `@font-face{font-family:"wojciech-io";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`public/revolution/h/wojciech-io-${w}.woff2`).toString('base64')})}`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  await page.setContent(`<style>${[400, 500].map(face).join('')}</style><canvas></canvas>`);
  await page.addScriptTag({ content: js.outputFiles[0].text });
  await page.evaluate(() => Promise.all([400, 500].map((w) => document.fonts.load(`${w} 40px wojciech-io`))));
  for (const variant of which.split(',')) {
    const tiles = []; let left = 40;
    for (const format of ['feed', 'story']) for (const dark of [false, true]) {
      const url = await page.evaluate((o) => { const c = document.querySelector('canvas'); window.Wrapped.drawWrapped(c, window.Wrapped.SAMPLE, o); return c.toDataURL('image/png'); }, { variant, format, dark, scale: Number(scale) });
      const png = Buffer.from(url.split(',')[1], 'base64');
      writeFileSync(join(out, `${variant}-${format}-${dark ? 'dark' : 'light'}.png`), png);
      const small = await sharp(png).resize({ height: 1500 }).toBuffer({ resolveWithObject: true });
      tiles.push({ input: small.data, left, top: 40 }); left += small.info.width + 40;
    }
    await sharp({ create: { width: left, height: 1580, channels: 3, background: '#8c8c8c' } }).composite(tiles).png().toFile(join(out, `sheet-${variant}.png`));
  }
} finally { await browser.close(); }
