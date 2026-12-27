// Cuts the two renders of top.py into every picture of AI Espresso: node scripts/render-espresso-cups/pictures.mjs <dark.png> <light.png>
//   the footer panel   public/revolution/h/espresso/cup-top-dark.webp      transparent, the panel is CSS
//   the menu           public/revolution/h/menu/espresso-{dark,light}.webp  1120 x 882
//   the covers        public/revolution/h/covers/resource-newsletter{,-d}{,-s}.webp  1200 x 750 and 640 x 400
//   the share picture  src/assets/og-art/scene-espresso.webp                600 x 630, no words: ogImage.ts sets them per language
import sharp from 'sharp';

const [dark, light] = process.argv.slice(2);
const ground = (w, h, [a, b]) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
const INK = ['#2A2E30', '#0C0D0E'], PAPER = ['#F7F7F6', '#DCDEDE'];

/** The render with its shadow fading out before the edge of the file: without it the ground shows a straight seam. */
const cupOf = async (src, size) => sharp(await sharp(src).resize(size, size).png().toBuffer()).composite([{ blend: 'dest-in', input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="50"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#g)"/></svg>`) }]).png().toBuffer();

/** The cup, `size` pixels wide, with its middle at x, y of a w by h frame. */
export async function frame(src, w, h, size, x, y, colours) {
  const cup = await cupOf(src, size);
  const [left, top] = [Math.round(x - size / 2), Math.round(y - size / 2)];
  const cut = { left: Math.max(0, -left), top: Math.max(0, -top) };
  cut.width = Math.min(size - cut.left, w - Math.max(0, left)); cut.height = Math.min(size - cut.top, h - Math.max(0, top));
  return sharp(ground(w, h, colours)).composite([{ input: await sharp(cup).extract(cut).toBuffer(), left: Math.max(0, left), top: Math.max(0, top) }]);
}

await sharp(await cupOf(dark, 1400)).webp({ quality: 82, alphaQuality: 80, effort: 6 }).toFile('public/revolution/h/espresso/cup-top-dark.webp');
for (const [name, src, colours] of [['dark', dark, INK], ['light', light, PAPER]]) await (await frame(src, 1120, 882, 1700, 640, 520, colours)).webp({ quality: 84, effort: 6 }).toFile(`public/revolution/h/menu/espresso-${name}.webp`);
await (await frame(dark, 600, 630, 880, 450, 490, INK)).webp({ quality: 90, effort: 6 }).toFile('src/assets/og-art/scene-espresso.webp');
for (const [name, src, colours] of [['', light, PAPER], ['-d', dark, INK]]) {
  const cover = await (await frame(src, 1200, 750, 1300, 720, 400, colours)).png().toBuffer();
  for (const [end, w] of [['', 1200], ['-s', 640]]) await sharp(cover).resize(w).webp({ quality: 84, effort: 6 }).toFile(`public/revolution/h/covers/resource-newsletter${name}${end}.webp`);
}
