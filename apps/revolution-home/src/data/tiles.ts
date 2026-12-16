import type { TileItem, TilePhoto } from '@/ds';
import { catHue, type Post } from './insights';
import { localPhotos, src as photoSrc, srcSet as photoSrcSet } from './local-photos';

/** Where an item opens. The item page (Library thread) reads ?slug=. */
export const itemHref = (slug: string) => `/pages/item/?slug=${slug}`;

export const photoFor = (key?: string): TilePhoto | undefined => {
  const p = key ? localPhotos[key] : undefined;
  return p && { src: photoSrc(p), srcSet: photoSrcSet(p), alt: p.cap, pos: p.pos, dark: p.dark, credit: p.credit ? `Photo: ${p.author} · ${p.license}` : undefined };
};

/** An insights post as a tile: photo if it has one on disk, versus if it is a head to head, else a note. */
export const postToTile = (p: Post): TileItem => ({
  href: itemHref(p.slug), title: p.title, topic: p.cat, min: p.min, date: p.date, tone: catHue[p.cat],
  photo: photoFor(p.company), versus: p.vs, transitionName: `item-${p.slug}`,
});
