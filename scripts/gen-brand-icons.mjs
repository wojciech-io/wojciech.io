/**
 * Writes every icon of the site: browser tab, home screen, install icon and the logo in the menu and the footer.
 *
 * One flat mark at every size: a lime tile with the letter cut out, the tall stroke running out through the top edge.
 * 16px has numbers of its own, so every stroke ends on a whole pixel. Where the system cuts the corners itself (the
 * home screen of an iPhone, the maskable icon) the tile is a full square.
 *
 *   node scripts/gen-brand-icons.mjs
 *
 * Then raise the ?v= of the icons (git grep -n 'favicon.*?v='), or browsers keep the old ones.
 * The signets in public/brand/ are the older mark of the default social card and are not written here.
 */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const ROOT = new URL('../', import.meta.url);
const LIME = '#D2FF00';
const INK = '#0A0A0A';

const svg = (grid, corner, path, stroke) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid} ${grid}" role="img" aria-label="wojciech.io">`
  + `<rect width="${grid}" height="${grid}" rx="${corner}" fill="${LIME}"/>`
  + `<path d="${path}" fill="none" stroke="${INK}" stroke-width="${stroke}"/></svg>\n`;
const FLAT = svg(32, 6.5, 'M7 13V21a4 4 0 0 0 8 0V13M15 13V21a4 4 0 0 0 8 0V0', 4);
const TINY = svg(16, 3, 'M4 7V10.5a2 2 0 0 0 4 0V7M8 7V10.5a2 2 0 0 0 4 0V0', 2);

const SQUARE = FLAT.replace(' rx="6.5"', '');

const flat = (size, art = size === 16 ? TINY : FLAT) =>
  sharp(Buffer.from(art), { density: (72 * size * 4) / (size === 16 ? 16 : 32) })
    .resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** sharp writes no ICO: a header, one entry a picture, then the PNGs. */
function ico(entries) {
  const head = Buffer.alloc(6);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = head.length + dir.length;
  entries.forEach(({ size, data }, i) => {
    dir.writeUInt8(size, i * 16);
    dir.writeUInt8(size, i * 16 + 1);
    dir.writeUInt16LE(1, i * 16 + 4);
    dir.writeUInt16LE(32, i * 16 + 6);
    dir.writeUInt32LE(data.length, i * 16 + 8);
    dir.writeUInt32LE(offset, i * 16 + 12);
    offset += data.length;
  });
  return Buffer.concat([head, dir, ...entries.map((e) => e.data)]);
}

const out = (file, data) => {
  writeFileSync(new URL(`public/${file}`, ROOT), data);
  console.log(`${file}  ${(data.length / 1024).toFixed(1)} KB`);
};

const small = Object.fromEntries(await Promise.all([16, 32, 48, 64].map(async (size) => [size, await flat(size)])));
const [icon192, icon512, touch, mask] = await Promise.all([flat(192), flat(512), flat(180, SQUARE), flat(512, SQUARE)]);
const icoFile = ico([16, 32, 48].map((size) => ({ size, data: small[size] })));

// The Arabic pages have files of their own, today the same as the rest.
for (const ar of ['', '-ar']) {
  out(`favicon${ar}.svg`, FLAT);
  out(`favicon${ar}.ico`, icoFile);
  for (const size of [16, 32, 64]) out(`favicon${ar}-${size}x${size}.png`, small[size]);
  out(`favicon${ar}-192x192.png`, icon192);
  out(`favicon${ar}-512x512.png`, icon512);
  out(`favicon${ar}-maskable-512x512.png`, mask);
  out(`apple-touch-icon${ar}.png`, touch);
}
for (const dir of ['revolution/h/brand', 'revolution/assets/icons']) {
  out(`${dir}/favicon.svg`, FLAT);
  out(`${dir}/favicon-32.png`, small[32]);
  out(`${dir}/apple-touch-icon.png`, touch);
  out(`${dir}/icon-192.png`, icon192);
  out(`${dir}/icon-512.png`, icon512);
  out(`${dir}/icon-maskable-512.png`, mask);
}
