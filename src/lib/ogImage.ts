import sharp from 'sharp';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The share card, 1200 x 630. Type first: a large title in wojciech-io on near-black, the mark in the corner.
 * A page that has something real to show adds exactly one thing: a screen of the tool, cut by the edge,
 * the client's own logo in white, or the portrait. No panels, badges or decoration. Articles with a cover
 * stand on the cover's white. One renderer for every page, so a shared link always looks like the site.
 */

const asset = (p: string) => readFileSync(resolve(process.cwd(), p));
// Satori reads ttf only. These are the woff2 files of public/revolution/h/, converted.
const font = (file: string) => asset(`src/assets/og-fonts/wojciech-io-${file}.ttf`);
const FONTS = [
  { name: 'Wio', data: font('400'), weight: 400 as const, style: 'normal' as const },
  { name: 'Wio', data: font('600'), weight: 600 as const, style: 'normal' as const },
  { name: 'WioAr', data: font('arabic-400'), weight: 400 as const, style: 'normal' as const },
  { name: 'WioAr', data: font('arabic-600'), weight: 600 as const, style: 'normal' as const },
  { name: 'WioJa', data: font('japanese-400'), weight: 400 as const, style: 'normal' as const },
  { name: 'WioJa', data: font('japanese-600'), weight: 600 as const, style: 'normal' as const },
];

export type OgLang = 'en' | 'pl' | 'de' | 'es' | 'it' | 'dk' | 'no' | 'jp' | 'ar';

export interface OgArt {
  /** PNG as a data URI. */
  src: string;
  width: number;
  height: number;
  /** `person`: stands on the bottom edge. `screen`: a real tool, cut by the corner. `logo`: a client, white. `scene`: an article cover. */
  mode: 'person' | 'screen' | 'logo' | 'scene';
}

export interface OgImageInput {
  title: string;
  lang?: OgLang;
  /** Left out when the page has nothing real of its own: the title then carries the card. */
  art?: OgArt;
}

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const LIME = '#D2FF00';
const INK = '#0A0A0A';
const PAD = 64;
const PAPER = '#FFFFFF';

const MARK = 'M11.4 26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V11.5h7.6V39.5A12.2 12.2 0 0 1 32 48.348A12.2 12.2 0 0 1 11.4 39.5z';
const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const TILE = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${LIME}"/><path d="${MARK}" fill="${INK}"/></svg>`);

type Node = { type: string; props: Record<string, unknown> };
const box = (style: Record<string, unknown>, children?: unknown): Node => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const img = (src: string, width: number, height: number, style: Record<string, unknown> = {}): Node => ({ type: 'img', props: { src, width, height, style } });

/** Width a title takes, in em: CJK glyphs are square, the rest about half of that. */
const ems = (s: string) => [...s].reduce((n, c) => n + (/[　-鿿＀-￯]/.test(c) ? 1 : 0.52), 0);

/**
 * The units a line may break between. Satori lays words out left to right and breaks Japanese anywhere, so
 * for those two scripts each piece is a box of its own. Latin words that follow each other stay together.
 */
function pieces(text: string, lang: OgLang): string[] {
  if (lang === 'ar') return text.match(/(?:[^\s\u0600-\u06ff]+(?:\s+(?=[^\s\u0600-\u06ff]))?)+|\S+/g) ?? [text];
  if (lang !== 'jp') return text.split(/\s+/);
  const out: string[] = [];
  for (const { segment } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)) {
    // punctuation and particles never start a line
    if (out.length && /^[、。：；！？）」』・，．\s]|^[はがをにでとものへや]$/.test(segment)) out[out.length - 1] += segment;
    else out.push(segment);
  }
  return out;
}

/** Room for the title, and the sizes it may take there, largest first. */
const ROOM = {
  type: { width: 1072, height: 400, sizes: [124, 116, 108, 100, 92, 84, 76, 68, 60] },
  logo: { width: 1072, height: 400, sizes: [116, 108, 100, 92, 84, 76, 68, 60] },
  person: { width: 600, height: 410, sizes: [92, 84, 76, 68, 60, 54, 48] },
  screen: { width: 500, height: 410, sizes: [76, 70, 64, 58, 52, 46, 42] },
  scene: { width: 600, height: 400, sizes: [76, 70, 64, 58, 52, 46, 42] },
};

function titleSize(title: string, lang: OgLang, room: { width: number; height: number; sizes: number[] }): number {
  const longest = Math.max(...pieces(title, lang).map(ems));
  const leading = lang === 'ar' ? 1.28 : lang === 'jp' ? 1.2 : 1.02;
  const fits = (size: number) => Math.ceil((ems(title) * size) / (room.width * 0.88)) * size * leading <= room.height && longest * size < room.width;
  return room.sizes.find(fits) ?? room.sizes[room.sizes.length - 1];
}

/** A picture as Satori and resvg can read it: neither decodes WebP. */
export async function ogArt(path: string, mode: OgArt['mode']): Promise<OgArt> {
  const source = sharp(path);
  const { width = 0, height = 0 } = await source.metadata();
  // the captures of the tools end in a one-pixel frame that would draw a line across the card
  if (mode === 'screen') source.extract({ left: 8, top: 8, width: width - 16, height: height - 16 });
  const { data, info } = await source
    .resize({ width: 1240, height: 1240, fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { src: `data:image/png;base64,${data.toString('base64')}`, width: info.width, height: info.height, mode };
}

/** The one picture a card may carry. `rtl` mirrors the layout, never the picture. */
function place(art: OgArt, rtl: boolean): Node {
  const side = (px: number) => (rtl ? { left: `${px}px` } : { right: `${px}px` });
  const at = ([w, h]: readonly [number, number], style: Record<string, unknown>) => box({ position: 'absolute', width: `${w}px`, height: `${h}px`, ...style }, img(art.src, w, h));
  const fit = (w: number, h: number) => {
    const k = Math.min(w / art.width, h / art.height);
    return [Math.round(art.width * k), Math.round(art.height * k)] as const;
  };
  if (art.mode === 'person') return at(fit(560, 590), { ...side(24), bottom: '0px' });
  if (art.mode === 'scene') return at(fit(700, 438), { ...side(-36), bottom: '34px' });
  if (art.mode === 'logo') return at(fit(300, 64), { ...side(PAD), bottom: `${PAD - 8}px` });
  return at(fit(760, 560), { ...side(-120), top: '112px' });
}

export async function renderOgImage({ title: raw, lang = 'en', art }: OgImageInput) {
  // a number stays with its noun and a one-letter word never ends a line
  const title = raw.replace(/(^|\s)(\d+|\p{L}) (?=\p{L})/gu, '$1$2\u00a0');
  const rtl = lang === 'ar';
  const cjk = lang === 'jp';
  const room = ROOM[art?.mode ?? 'type'];
  const size = titleSize(title, lang, room);
  const light = art?.mode === 'scene';
  const family = rtl ? 'WioAr, Wio' : cjk ? 'WioJa, Wio' : 'Wio, WioJa, WioAr';

  const run = (value: string, px: number, style: Record<string, unknown>): Node => {
    if (!rtl && !cjk) return box(style, value);
    const gap = rtl ? `${Math.round(px * 0.26)}px` : '0px';
    return box({ ...style, flexWrap: 'wrap', flexDirection: rtl ? 'row-reverse' : 'row', justifyContent: 'flex-start', columnGap: gap }, pieces(value, lang).map((p) => {
      // a full stop has no direction of its own and would land on the right of an Arabic word
      const end = rtl ? /^(.*[\u0600-\u06ff])([.:!,;)]+)$/.exec(p) : null;
      return end ? box({ flexDirection: 'row-reverse' }, [box({}, end[1]), box({}, end[2])]) : box({}, p);
    }));
  };

  const svg = await satori(
    box({ width: '1200px', height: '630px', position: 'relative', background: light ? PAPER : INK, padding: `${PAD - 12}px ${PAD}px ${PAD - 8}px`, fontFamily: family, color: light ? INK : PAPER, flexDirection: 'column', justifyContent: 'space-between', alignItems: rtl ? 'flex-end' : 'flex-start' }, [
      ...(art ? [place(art, rtl)] : []),
      run(title, size, { width: `${room.width}px`, fontSize: `${size}px`, fontWeight: 600, lineHeight: rtl ? 1.28 : cjk ? 1.2 : 1.02, letterSpacing: rtl || cjk ? '0' : '-0.045em', textWrap: 'balance' }),
      box({ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: '16px' }, [
        img(TILE, 56, 56),
        box({ fontSize: '32px', fontWeight: 600, letterSpacing: '-0.03em', fontFamily: 'Wio' }, 'wojciech.io'),
      ]),
    ]) as never,
    { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, fonts: FONTS },
  );

  return new Resvg(svg).render().asPng();
}

export function ogPngResponse(png: Uint8Array) {
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
