// The cover of a model page: the mark of its maker on a lime key among the keys of the others
// (scripts/model-covers.mjs). Models of one maker take its
// scenes in turn, so two of them that stand next to each other never share a picture, and a new model needs no new render.
import scenes from '../data/model-covers.json';
import { MODELS } from '../data/models';
import { MEDIA } from './media';

const SCENES = scenes as Record<string, string[]>;
/** Where the pictures of a model are, without the theme: add "-light.webp" or "-dark.webp". Nothing for a maker without one. */
export function coverOf(m: { slug: string; maker: string }): string | undefined {
  const own = SCENES[m.maker]; if (!own?.length) return undefined;
  const family = [...MODELS, ...MEDIA].filter((x) => x.maker === m.maker).map((x) => x.slug);
  return `/models/covers/${m.maker}-${own[Math.max(family.indexOf(m.slug), 0) % own.length]}`;
}
