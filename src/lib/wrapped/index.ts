import { drawLayers } from './layers';
import { drawMakers } from './makers';
import { drawMap } from './map';
import type { Year } from './types';

export const FORMATS = { linkedin: [1080, 1350], phone: [1080, 1920] } as const;
export const DIRECTIONS = { a: drawMap, b: drawLayers, c: drawMakers } as const;
export interface Options { direction: keyof typeof DIRECTIONS; format: keyof typeof FORMATS; dark?: boolean; scale?: number }

/* Draws one picture on the canvas. The wojciech-io font has to be loaded before the call. */
export function drawWrapped(canvas: HTMLCanvasElement, year: Year, { direction, format, dark = false, scale = 2 }: Options) {
  const [W, H] = FORMATS[format];
  DIRECTIONS[direction](canvas, year, dark, W, H, scale);
}
