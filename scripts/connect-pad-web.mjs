// The two steps around scripts/render-connect-pad.py. `marks <dir>` writes the marks of the assistants for Blender.
// `web <dir>` brings the lime to #D2FF00, lets the shadow run out before the edge, and writes the pictures and the places of the keys.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { MAKER_MARK } from '../src/data/model-marks.ts';

const [step, dir] = process.argv.slice(2);
const OUT = 'public/models/connect';
if (!dir || !['marks', 'web'].includes(step)) { console.error('node scripts/connect-pad-web.mjs marks|web <dir>'); process.exit(1); }

if (step === 'marks') {
  mkdirSync(dir, { recursive: true });
  for (const m of ['openai', 'anthropic', 'xai', 'google']) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1024" height="1024"><rect width="24" height="24" fill="#000"/><path fill="#fff" d="${MAKER_MARK[m]}"/></svg>`;
    await sharp(Buffer.from(svg)).png().toFile(`${dir}/m-${m}.png`);
  }
} else {
  mkdirSync(OUT, { recursive: true });
  const fade = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const tone = (v) => Math.max(0, Math.min(255, v * 1.07 - 12));
  for (const f of readdirSync(dir).filter((x) => /^(light|dark)-(wide|phone)-\w+\.png$/.test(x))) {
    const { data, info } = await sharp(`${dir}/${f}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) {
      const x = ((i / 4) % info.width) / info.width; const y = Math.floor(i / 4 / info.width) / info.height; const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (data[i + 3] < 250 && Math.max(r, g, b) < 40) { data[i + 3] = Math.round(data[i + 3] * (1 - fade(y, 0.8, 0.99)) * fade(x, 0, 0.1) * (1 - fade(x, 0.9, 1))); continue; }
      const k = fade(g ? (g - b) / g : 0, 0.06, 0.75);
      data[i] = Math.round(tone(r) * (1 - k) + g * 0.824 * k); data[i + 1] = Math.round(tone(g) * (1 - k) + g * k); data[i + 2] = Math.round(tone(b) * (1 - k) + b * 0.3 * k);
    }
    await sharp(data, { raw: info }).webp({ quality: 84, alphaQuality: 90 }).toFile(`${OUT}/${f.replace('png', 'webp')}`);
  }
  const places = Object.fromEntries(['wide', 'phone'].map((v) => [v, JSON.parse(readFileSync(`${dir}/${v}.json`, 'utf8'))]));
  writeFileSync('src/data/models-connect-pad.json', `${JSON.stringify(places, null, 2)}\n`);
}
