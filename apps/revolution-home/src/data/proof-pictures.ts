/**
 * The picture on a proof card (solutions.tsx): one piece of the real screen of an app, or the cover of a case, an article or
 * a checklist. A piece is cut from the screen by x, y and width in a window 1200 wide, at 8 to 5 like the covers. A new
 * proof needs a line here or in next-pictures.ts; src/__tests__/next-pictures.test.ts fails without one.
 */
import { nextPicture } from './next-pictures';

/** `dark` is what the file name has at the end in the dark theme, `light` in the light one. */
type Piece = { src: string; light: string; dark: string; h: number; x: number; y: number; w: number };
export type ProofPicture = { kind: 'cover'; id: string } | ({ kind: 'piece' } & Piece);

const screen = (src: string, x: number, y: number, w: number): Piece => ({ src: `screens/${src}`, light: '-light', dark: '-dark', h: 750, x, y, w });
const tool = (src: string, x: number, y: number, w: number): Piece => ({ src: `library/tools/${src}`, light: '', dark: '-dark', h: 870, x, y, w });

const PIECES: Record<string, Piece> = {
  'app.html?app=relora': screen('relora/relora-reply', 274, 384, 404),
  'app.html?app=spendra': screen('adsai/adsai-today', 11, 81, 354),
  'app.html?app=dacapo': screen('growth/growth-change', 118, 332, 352),
  'app.html?app=woody': screen('woody/woody-review', 80, 394, 390),
  'https://gh.wojciech.io/demo/': screen('weft/weft-week', 88, 271.5, 248),
  'apps/vetta.html': tool('inbound-lead-review-agent', 45, 140, 960),
  'apps/unisono.html': tool('marketing-performance-hub', 38, 130, 1130),
};
const COVERS: Record<string, string> = { 'https://wojciech.io/resources/form-to-crm-handoff-audit/': 'keep-ownership-through-handoffs' };

export function proofPicture(href: string): ProofPicture | null {
  if (PIECES[href]) return { kind: 'piece', ...PIECES[href] };
  if (COVERS[href]) return { kind: 'cover', id: COVERS[href] };
  const p = nextPicture(href);
  return p?.kind === 'cover' ? { kind: 'cover', id: p.id } : null;
}
