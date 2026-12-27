// Turns the PNGs of scripts/render-pack.py into the webp files of the pack pages, in two sizes each.
//   node scripts/save-pack-pictures.mjs <folder with the PNGs>
// The shadow is cut off where the picture ends, so it is faded out before that; the object itself stays as rendered.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const from = process.argv[2];
const to = 'public/revolution/h/packs';
mkdirSync(to, { recursive: true });
const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

for (const [name, small] of [['folder', 750], ['clipboard', 600], ['keys', 600], ['issues', 600]]) {
  const { data, info: { width: w, height: h } } = await sharp(`${from}/${name}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4 + 3;
    // Edges of the object above the floor are half transparent too: only a faint shadow is touched up there.
    if (data[i] > (name === 'folder' && y < h * .45 ? 40 : 215)) continue;
    const far = Math.hypot((x / w - .52) / .47, (y / h - .74) / (y / h > .74 ? .25 : .5));
    data[i] = Math.round(data[i] * (name === 'folder' ? 1 - smooth((far - .45) / .55) : smooth(Math.min(x, y, w - 1 - x, h - 1 - y) / 110)));
  }
  const picture = () => sharp(data, { raw: { width: w, height: h, channels: 4 } });
  await picture().webp({ quality: 86, alphaQuality: 90 }).toFile(`${to}/${name}.webp`);
  await picture().resize(small).webp({ quality: 84, alphaQuality: 90 }).toFile(`${to}/${name}-${small}.webp`);
}
