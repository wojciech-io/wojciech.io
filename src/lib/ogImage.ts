import sharp from 'sharp';
import satori from 'satori';
import { renderAsync } from '@resvg/resvg-js';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The share card, 1200 x 630. One studio for all of them: near-black, a title of three lines at most in wojciech-io,
 * and the subject of the page as a drawing that runs to the edges of the other half. Home, About and Contact carry the portrait.
 * No panels, badges or bare type. One renderer for every page, so a shared link always looks like the site.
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
  /** Picture as a data URI. */
  src: string;
  width: number;
  height: number;
  /** `person`: a cutout on the bottom edge. `scene`: a drawing on the half beside the title. */
  mode: 'person' | 'scene';
}

export interface OgImageInput {
  title: string;
  lang?: OgLang;
  art?: OgArt;
  /** The client's logo, white, beside the mark. */
  client?: OgArt;
  /** A number and its words on the picture, in the language of the card. */
  note?: { big: string; small: string[] };
}

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const LIME = '#D2FF00';
const INK = '#0A0A0A';
const PAD = 64;
const PAPER = '#FFFFFF';
const MAX_LINES = 3;
/** Ends a unit that the next one follows without a space. */
const GLUE = '\u2060';

const MARK = 'M11.4 26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V11.5h7.6V39.5A12.2 12.2 0 0 1 32 48.348A12.2 12.2 0 0 1 11.4 39.5z';
const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const TILE = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${LIME}"/><path d="${MARK}" fill="${INK}"/></svg>`);

type Node = { type: string; props: Record<string, unknown> };
const box = (style: Record<string, unknown>, children?: unknown): Node => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const img = (src: string, width: number, height: number, style: Record<string, unknown> = {}): Node => ({ type: 'img', props: { src, width, height, style } });

/** Advance widths of a font, read from its cmap and hmtx tables: Satori does not say where it breaks a line. */
function widths(file: string) {
  const f = asset(`src/assets/og-fonts/wojciech-io-${file}.ttf`);
  const table = (tag: string) => {
    for (let i = 0; i < f.readUInt16BE(4); i += 1) if (f.toString('latin1', 12 + i * 16, 16 + i * 16) === tag) return f.readUInt32BE(20 + i * 16);
    throw new Error(`ogImage: no ${tag} table in ${file}`);
  };
  const [em, metrics, hmtx, cmap] = [f.readUInt16BE(table('head') + 18), f.readUInt16BE(table('hhea') + 34), table('hmtx'), table('cmap')];
  const glyphs = new Map<number, number>();
  for (let i = 0; i < f.readUInt16BE(cmap + 2); i += 1) {
    const at = cmap + f.readUInt32BE(cmap + 8 + i * 8);
    if (f.readUInt16BE(at) === 12) {
      for (let g = 0; g < f.readUInt32BE(at + 12); g += 1) {
        const [from, to, id] = [0, 4, 8].map((o) => f.readUInt32BE(at + 16 + g * 12 + o));
        for (let c = from; c <= to; c += 1) glyphs.set(c, id + c - from);
      }
    } else if (f.readUInt16BE(at) === 4) {
      const n = f.readUInt16BE(at + 6) / 2;
      for (let g = 0; g < n; g += 1) {
        const [end, start, delta, range] = [14, 16 + n * 2, 16 + n * 4, 16 + n * 6].map((o) => f.readUInt16BE(at + o + g * 2));
        for (let c = start; c <= end && c < 0xffff; c += 1) {
          const id = range ? f.readUInt16BE(at + 16 + n * 6 + g * 2 + range + (c - start) * 2) : c;
          if (id) glyphs.set(c, (id + delta) & 0xffff);
        }
      }
    }
  }
  return (c: string) => { const g = glyphs.get(c.codePointAt(0)!); return g === undefined ? undefined : f.readUInt16BE(hmtx + Math.min(g, metrics - 1) * 4) / em; };
}
const ADVANCE = ['600', 'japanese-600', 'arabic-600'].map(widths);

/** Width of a text in em, with the tracking of the title. */
const ems = (s: string, tracking: number) => [...s].reduce((n, c) => n + (ADVANCE.map((w) => w(c)).find((w) => w !== undefined) ?? 1) + tracking, 0);

/**
 * The units a line may break between. Satori lays words out left to right and breaks Japanese anywhere, so
 * for those two scripts each piece is a box of its own. Latin words that follow each other stay together.
 */
function pieces(text: string, lang: OgLang): string[] {
  if (lang === 'ar') return text.match(/(?:[^\s\u0600-\u06ff]+(?:\s+(?=[^\s\u0600-\u06ff]))?)+|\S+/g) ?? [text];
  if (lang !== 'jp') {
    // a compound too long for a line of its own may break after its hyphens
    return text.split(/\s+/).flatMap((w) => (w.length > 15 ? w.split(/(?<=-)(?=\p{L}{3})/u).map((part, i, all) => (i < all.length - 1 ? part + GLUE : part)) : [w]));
  }
  const out: string[] = [];
  for (const { segment } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)) {
    // punctuation, particles and verb endings never start a line; after a particle a new word may
    const last = out[out.length - 1] ?? '';
    const ending = /^[ぁ-ん]+$/.test(segment) && !/[^ぁ-ん][はがをにでとものへや]$/.test(last);
    if (out.length && (/^[、。：；！？）」』・，．\sっゃゅょー]|^[はがをにでとものへや]$/.test(segment) || (ending && !/[：。、]$/.test(last)) || /^[おご]$|[0-9]$/.test(last))) out[out.length - 1] += segment;
    else out.push(segment);
  }
  return out;
}

/** Room for the title and the sizes it may take there, largest first. */
const ROOM = {
  type: { width: 1000, sizes: [112, 104, 96, 88, 80, 72, 64, 56] },
  person: { width: 590, sizes: [92, 84, 76, 70, 64, 58, 52, 46] },
  scene: { width: 522, sizes: [88, 82, 76, 70, 64, 60, 56, 52, 48, 44] },
};

const join = (units: string[], gap: string) => units.join(gap).replaceAll(`${GLUE}${gap}`, '').replaceAll(GLUE, '');

/** The fewest lines the text needs at this size, split as evenly as it goes. `even` refuses a last line that is a leftover word. */
function breakLines(units: string[], gap: string, tracking: number, max: number, even: boolean): string[][] | undefined {
  const width = (from: number, to: number) => ems(join(units.slice(from, to), gap), tracking);
  for (let count = 1; count <= MAX_LINES; count += 1) {
    let best: { cost: number; cuts: number[] } | undefined;
    const walk = (from: number, left: number, sizes: number[], cuts: number[]) => {
      if (left === 1) {
        const all = [...sizes, width(from, units.length)];
        const cost = all.reduce((n, w) => n + w * w, 0);
        const last = all[all.length - 1];
        if (last <= max && (!even || count === 1 || last > 0.4 * Math.max(...all)) && (!best || cost < best.cost)) best = { cost, cuts };
        return;
      }
      for (let to = from + 1; to <= units.length - left + 1; to += 1) if (width(from, to) <= max) walk(to, left - 1, [...sizes, width(from, to)], [...cuts, to]);
    };
    walk(0, count, [], []);
    if (best) { const cuts = [0, ...best.cuts, units.length]; return cuts.slice(1).map((to, i) => units.slice(cuts[i], to)); }
  }
  return undefined;
}

/** Size and lines of a title. One that cannot stand in three lines gives way to its first clause. */
function setTitle(heading: string, lang: OgLang, room: { width: number; sizes: number[] }): { size: number; lines: string[][] } {
  const title = heading.replace(/\s·\s(?=.{4})/, ': '); // a dot left hanging at the end of a line
  const [tracking, gap] = [lang === 'ar' || lang === 'jp' ? 0 : -0.045, lang === 'jp' ? '' : ' '];
  const clause = /^(.{8,}?)(?:[.:?]\s|[。：]|\s[|·]\s)/.exec(title)?.[1];
  for (const text of clause ? [title, clause] : [title]) {
    const units = pieces(text, lang);
    for (const even of [true, false]) for (const size of room.sizes) {
      const lines = breakLines(units, gap, tracking, room.width / size, even);
      if (lines) return { size, lines };
    }
  }
  const units = pieces(clause ?? title, lang);
  for (let size = room.sizes[room.sizes.length - 1]; size > 24; size -= 2) {
    const lines = breakLines(units, gap, tracking, room.width / size, false);
    if (lines) return { size, lines };
  }
  return { size: 24, lines: [units] };
}

const drawn = new Map<string, Promise<OgArt>>();
/** A picture as Satori and resvg can read it: neither decodes WebP. One picture serves many cards, so it is read once. */
export function ogArt(path: string, mode: OgArt['mode'] | 'logo'): Promise<OgArt> {
  const key = `${mode}:${path}`;
  const art = drawn.get(key) ?? readArt(path, mode);
  drawn.set(key, art);
  return art;
}
async function readArt(path: string, mode: OgArt['mode'] | 'logo'): Promise<OgArt> {
  const source = sharp(path);
  if (mode !== 'scene') source.resize({ width: 1240, height: 1240, fit: 'inside', withoutEnlargement: true });
  const { data, info } = await source.png().toBuffer({ resolveWithObject: true });
  return { src: `data:image/png;base64,${data.toString('base64')}`, width: info.width, height: info.height, mode: mode === 'person' ? 'person' : 'scene' };
}

/** The first of these scenes that exists (src/assets/og-art/scene-*.webp, names in src/data/ogScenes.ts). */
export function ogScene(names: string[]): Promise<OgArt> {
  const path = names.map((n) => `src/assets/og-art/scene-${n}.webp`).find((p) => existsSync(resolve(process.cwd(), p)));
  if (!path) throw new Error(`ogImage: no scene named ${names.join(', ')}`);
  return ogArt(path, 'scene');
}

function place(art: OgArt, rtl: boolean): Node {
  if (art.mode === 'scene') return box({ position: 'absolute', top: '0px', width: '600px', height: '630px', overflow: 'hidden', ...(rtl ? { left: '0px' } : { right: '0px' }) }, img(art.src, 600, 630));
  const k = Math.min(560 / art.width, 590 / art.height);
  const [w, h] = [Math.round(art.width * k), Math.round(art.height * k)];
  return box({ position: 'absolute', width: `${w}px`, height: `${h}px`, bottom: '0px', ...(rtl ? { left: '24px' } : { right: '24px' }) }, img(art.src, w, h));
}

export async function renderOgImage({ title: raw, lang = 'en', art, client, note }: OgImageInput) {
  // a number stays with its noun and a one-letter word never ends a line
  const title = raw.replace(/(^|\s)(\d+|\p{L}) (?=\p{L})/gu, '$1$2\u00a0');
  const rtl = lang === 'ar';
  const cjk = lang === 'jp';
  const { size, lines } = setTitle(title, lang, ROOM[art?.mode ?? 'type']);
  const family = rtl ? 'WioAr, Wio' : cjk ? 'WioJa, Wio' : 'Wio, WioJa, WioAr';

  const piece = (p: string): Node => {
    // a full stop has no direction of its own and would land on the right of an Arabic word
    const end = rtl ? /^(.*[\u0600-\u06ff])([.:!,;)]+)$/.exec(p) : null;
    return end ? box({ flexDirection: 'row-reverse' }, [box({}, end[1]), box({}, end[2])]) : box({}, p);
  };
  const line = (units: string[]): Node => (rtl
    ? box({ flexDirection: 'row-reverse', whiteSpace: 'nowrap', columnGap: `${Math.round(size * 0.26)}px` }, units.map(piece))
    : box({ whiteSpace: 'nowrap' }, join(units, cjk ? '' : ' ')));
  const logo = client && Math.min(170 / client.width, 40 / client.height);

  const svg = await satori(
    box({ width: '1200px', height: '630px', position: 'relative', background: INK, padding: `${PAD - 8}px ${PAD}px ${PAD - 8}px`, fontFamily: family, color: PAPER, flexDirection: 'column', justifyContent: 'space-between', alignItems: rtl ? 'flex-end' : 'flex-start' }, [
      ...(art ? [place(art, rtl)] : []),
      ...(note ? [box({ position: 'absolute', top: '40px', left: rtl ? '32px' : '632px', flexDirection: 'column', alignItems: 'flex-start', fontWeight: 600 }, [
        box({ fontSize: '132px', lineHeight: 1, letterSpacing: '-0.05em', fontFamily: 'Wio' }, note.big),
        ...note.small.map((l) => box({ fontSize: '27px', lineHeight: 1.3, color: '#B4B8B8', letterSpacing: rtl || cjk ? '0' : '-0.02em', ...(rtl ? { flexDirection: 'row-reverse', columnGap: '7px' } : {}) }, rtl ? l.split(' ').map((w) => box({}, w)) : l)),
      ])] : []),
      box({ flexDirection: 'column', alignItems: rtl ? 'flex-end' : 'flex-start', fontSize: `${size}px`, fontWeight: 600, lineHeight: rtl ? 1.28 : cjk ? 1.2 : 1.04, letterSpacing: rtl || cjk ? '0' : '-0.045em' }, lines.map(line)),
      box({ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: '16px' }, [
        img(TILE, 56, 56),
        box({ fontSize: '32px', fontWeight: 600, letterSpacing: '-0.03em', fontFamily: 'Wio' }, 'wojciech.io'),
        ...(client && logo ? [box({ width: '2px', height: '36px', margin: '0 8px', background: '#4A4A4A' }), img(client.src, Math.round(client.width * logo), Math.round(client.height * logo))] : []),
      ]),
    ]) as never,
    { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, fonts: FONTS },
  );

  // Satori has already turned every letter into a path, so resvg needs no fonts; by default it reads all the fonts of the
  // machine again for each card. Off the main thread, so several cards are drawn at once (mountRoot.ts).
  return (await renderAsync(svg, { font: { loadSystemFonts: false } })).asPng();
}

export function ogPngResponse(png: Uint8Array) {
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
