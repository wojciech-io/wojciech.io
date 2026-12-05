/**
 * The Home hero cutout ships at 1219px wide, but on a phone it is drawn about
 * 210px wide (43svh tall, aspect 1219:2100), and on a 1440px desktop about
 * 450px. This adds narrower twins of that one file so the browser can pick the
 * smallest that still covers the drawn size at the device pixel ratio.
 *
 * Idempotent: a twin that already exists is left alone unless --force.
 *
 *   node scripts/gen-revolution-rungs.mjs [--force]
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const DIR = 'public/revolution/assets/real';
const SOURCES = [{ file: 'loft-cut.webp', widths: [480, 720, 960] }];
const force = process.argv.includes('--force');

for (const { file, widths } of SOURCES) {
  const src = resolve(process.cwd(), DIR, file);
  const { width } = await sharp(src).metadata();
  for (const w of widths) {
    if (!width || w >= width) continue;
    const out = resolve(process.cwd(), DIR, file.replace(/\.webp$/, `-${w}.webp`));
    if (!force && existsSync(out)) continue;
    await sharp(src).resize({ width: w }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(out);
    console.log('wrote', out);
  }
}
