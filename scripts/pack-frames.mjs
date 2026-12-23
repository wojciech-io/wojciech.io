// Packs pictures of a film into one file for the scroll story on /models/: node scripts/pack-frames.mjs <folder of frames> <out.bin> [width] [quality] [step]
// The file: how many frames, the size of each one (both as 32-bit numbers, little endian), then the WebP pictures in a row. src/lib/frames.ts reads it.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const [dir, out, width = '1120', quality = '58', step = '1'] = process.argv.slice(2);
if (!dir || !out) throw new Error('Say which folder of frames, and the file to write.');
const names = readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/.test(f)).sort().filter((_, i) => i % Number(step) === 0);
const pictures = await Promise.all(names.map((f) => sharp(join(dir, f)).resize({ width: Number(width) }).webp({ quality: Number(quality), effort: 6 }).toBuffer()));
const head = Buffer.alloc(4 + 4 * pictures.length);
head.writeUInt32LE(pictures.length, 0);
pictures.forEach((p, i) => head.writeUInt32LE(p.length, 4 + 4 * i));
writeFileSync(out, Buffer.concat([head, ...pictures]));
console.log(`${out}: ${pictures.length} frames, ${Math.round((head.length + pictures.reduce((n, p) => n + p.length, 0)) / 1024)} KB`);
