import { drawLayers } from './layers';
import { drawMakers } from './makers';
import { drawMap } from './map';
import type { Year } from './types';
import { EN_WORDS, type Words } from './words';

/* feed: a LinkedIn post. story: a phone screen, WhatsApp or a story. */
export const FORMATS = { feed: [1080, 1350], story: [1080, 1920] } as const;
/* Three pictures of the same year: the themes as countries, the themes as layers of work, the year by tool. */
export const VARIANTS = { map: drawMap, layers: drawLayers, tools: drawMakers } as const;
export type Format = keyof typeof FORMATS;
export type Variant = keyof typeof VARIANTS;
/* `badge`: how much bigger the persona badge is drawn, for a picture that is shown small (the Home). 1 on /wrapped/. */
export interface Options { variant?: Variant; format: Format; dark?: boolean; scale?: number; words?: Words; badge?: number }

/* Draws the picture on the canvas. The fonts have to be loaded before the call. */
export function drawWrapped(canvas: HTMLCanvasElement, year: Year, { variant = 'map', format, dark = false, scale = 2, words = EN_WORDS, badge = 1 }: Options) {
  const [W, H] = FORMATS[format];
  if (variant === 'layers') drawLayers(canvas, year, dark, W, H, scale, words, badge);
  else if (variant === 'tools') drawMakers(canvas, year, dark, W, H, scale, words, badge);
  else drawMap(canvas, year, dark, W, H, scale, words, false, badge);
}

/* The land of the map alone, square, for the hero of the landing. */
export function drawHeroLand(canvas: HTMLCanvasElement, year: Year, { dark = true, size = 1400, words = EN_WORDS }: { dark?: boolean; size?: number; words?: Words } = {}) {
  drawMap(canvas, year, dark, size, size, 1, words, true);
}

export { EN_WORDS, personaNames, pictureWords, type Words } from './words';
export { PERSONAS, PERSONA_MARK, aiAge, ageBand, derivePersona, personaOf, type Persona, type PersonaId } from './persona';
export { sampleYear, SAMPLE } from './sample';
