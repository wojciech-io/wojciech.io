/**
 * The picture on a proof card (solutions.tsx): the drawing of an app, the same one as on the Home (app-cards.tsx), or the
 * cover of a case, an article or a checklist. A new proof needs a line here or in next-pictures.ts;
 * src/__tests__/next-pictures.test.ts fails without one.
 */
import { nextPicture } from './next-pictures';

/** The names of the drawings in app-cards.tsx. They live here, because the type check of the site does not read React files. */
export type AppScene = 'relora' | 'adsai' | 'growth' | 'woody' | 'weft' | 'vetta' | 'unisono';
export type ProofPicture = { kind: 'cover'; id: string } | { kind: 'app'; scene: AppScene };

const SCENES: Record<string, AppScene> = {
  'app.html?app=relora': 'relora',
  'app.html?app=spendra': 'adsai',
  'app.html?app=dacapo': 'growth',
  'app.html?app=woody': 'woody',
  'https://gh.wojciech.io/demo/': 'weft',
  'apps/vetta.html': 'vetta',
  'apps/unisono.html': 'unisono',
};
const COVERS: Record<string, string> = { 'https://wojciech.io/resources/form-to-crm-handoff-audit/': 'keep-ownership-through-handoffs' };

export function proofPicture(href: string): ProofPicture | null {
  if (SCENES[href]) return { kind: 'app', scene: SCENES[href] };
  if (COVERS[href]) return { kind: 'cover', id: COVERS[href] };
  const p = nextPicture(href);
  return p?.kind === 'cover' ? { kind: 'cover', id: p.id } : null;
}
