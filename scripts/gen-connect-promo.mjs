// The pictures that send people to /models/connect/, all cut from renders the site already has: the cover of the card on
// /resources/ and the banners of AI Espresso.   node scripts/gen-connect-promo.mjs
import sharp from 'sharp';
import { KEYS } from '../apps/subscribe/src/email/connect.ts';
import { existsSync } from 'node:fs';

const PAD = 'public/models/connect', KEY = 'public/models/covers', COVER = 'public/revolution/h/covers/resource-connect', MAIL = 'public/images/email/espresso';

// the card: the pad runs out of the right edge, on the light or the dark ground of the other covers
for (const [theme, end, from, to] of [['light', '', '#fafafa', '#dcdfdf'], ['dark', '-d', '#26292b', '#0b0c0d']]) {
  const ground = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750"><defs><linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="1200" height="750" fill="url(#g)"/></svg>`);
  const pad = await sharp(`${PAD}/${theme}-wide-openai.webp`).resize(1776).extract({ left: 168, top: 0, width: 1200, height: 640 }).toBuffer();
  const art = await sharp(ground).composite([{ input: pad, left: 0, top: 110 }]).png().toBuffer();
  await sharp(art).webp({ quality: 84 }).toFile(`${COVER}${end}.webp`);
  await sharp(art).resize(640).webp({ quality: 82 }).toFile(`${COVER}${end}-s.webp`);
}

// the banners, at twice their size in the mail
await sharp(`${PAD}/dark-wide-anthropic.webp`).flatten({ background: '#0a0a0a' }).extract({ left: 190, top: 60, width: 2010, height: 804 }).resize(1200).jpeg({ quality: 84 }).toFile(`${MAIL}/connect-pad.jpg`);
for (const [banner, theme, left, top] of [['photos', 'light', 210, 170], ['copy', 'dark', 170, 130]]) {
  for (const maker of KEYS[banner]) {
    const cover = [1, 2, 3].map((n) => `${KEY}/${maker}-${n}-${theme}.webp`).find(existsSync);
    if (!cover) throw new Error(`no ${theme} cover for ${maker}`);
    await sharp(cover).extract({ left, top, width: 780, height: 780 }).resize(600).jpeg({ quality: 84 }).toFile(`${MAIL}/connect-${banner}-${maker}.jpg`);
  }
}
