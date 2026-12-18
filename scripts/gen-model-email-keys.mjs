// The marks of the model makers as PNG keys for the comparison email, plain and lime: node scripts/gen-model-email-keys.mjs
// Mail programs show neither SVG nor WebP. Run it again when a new maker comes into src/data/models.json.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { MAKER_MARK } from '../src/data/model-marks.ts';

const OUT = new URL('../public/images/email/', import.meta.url).pathname;
const makers = [...new Set(JSON.parse(await readFile(new URL('../src/data/models.json', import.meta.url), 'utf8')).models.map((m) => m.maker))];
const key = (path, on) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 56" width="156" height="168"><defs><linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${on ? '#f1ffab' : '#fff'}"/><stop offset=".5" stop-color="${on ? '#D2FF00' : '#f5f6f6'}"/><stop offset="1" stop-color="${on ? '#D2FF00' : '#e4e8e8'}"/></linearGradient></defs><rect x=".5" y="4.5" width="51" height="51" rx="14" fill="${on ? '#8dad00' : '#b4bbbd'}"/><rect x=".5" y=".5" width="51" height="51" rx="14" fill="url(#g)" stroke="#0a0a0a" stroke-opacity=".08"/><path transform="translate(14 14)" d="${path}" fill="#0a0a0a"/></svg>`;
for (const maker of makers) for (const on of [false, true]) await sharp(Buffer.from(key(MAKER_MARK[maker], on))).png({ palette: true, colours: 64 }).toFile(`${OUT}key-${maker}${on ? '-on' : ''}.png`);
await sharp(await readFile(new URL('../public/favicon.svg', import.meta.url)), { density: 300 }).resize(108, 108).png({ palette: true }).toFile(`${OUT}brand-mark.png`);
console.log(`${makers.length} makers: ${makers.join(', ')}`);
