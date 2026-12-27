// Cuts the two renders of top.py into every picture of AI Espresso: node scripts/render-espresso-cups/pictures.mjs <dark.png> <light.png>
//   the footer panel   public/revolution/h/espresso/cup-top-dark.webp      transparent, the panel is CSS
//   the menu           public/revolution/h/menu/espresso-{dark,light}.webp  1120 x 882
//   the share picture  src/assets/og-art/scene-espresso.webp                600 x 630, no words: ogImage.ts sets them per language
import sharp from 'sharp';

const [dark, light] = process.argv.slice(2);
const ground = (w, h, [a, b]) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
const INK = ['#2A2E30', '#0C0D0E'], PAPER = ['#F7F7F6', '#DCDEDE'];

/** The cup, `size` pixels wide, with its middle at x, y of a w by h frame. */
export async function frame(src, w, h, size, x, y, colours) {
  const cup = await sharp(src).resize(size, size).png().toBuffer();
  const [left, top] = [Math.round(x - size / 2), Math.round(y - size / 2)];
  const cut = { left: Math.max(0, -left), top: Math.max(0, -top) };
  cut.width = Math.min(size - cut.left, w - Math.max(0, left)); cut.height = Math.min(size - cut.top, h - Math.max(0, top));
  return sharp(ground(w, h, colours)).composite([{ input: await sharp(cup).extract(cut).toBuffer(), left: Math.max(0, left), top: Math.max(0, top) }]);
}

// the shadow fades out before the edge of the file, or the panel shows a straight seam
const fade = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1400"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="700" cy="700" r="700"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="1400" height="1400" fill="url(#g)"/></svg>');
await sharp(dark).resize(1400).composite([{ input: fade, blend: 'dest-in' }]).webp({ quality: 82, alphaQuality: 80, effort: 6 }).toFile('public/revolution/h/espresso/cup-top-dark.webp');
for (const [name, src, colours] of [['dark', dark, INK], ['light', light, PAPER]]) await (await frame(src, 1120, 882, 1700, 640, 520, colours)).webp({ quality: 84, effort: 6 }).toFile(`public/revolution/h/menu/espresso-${name}.webp`);
await (await frame(dark, 600, 630, 880, 450, 490, INK)).webp({ quality: 90, effort: 6 }).toFile('src/assets/og-art/scene-espresso.webp');
