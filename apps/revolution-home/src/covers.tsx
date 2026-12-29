/* One cover for every article. Each is a full-frame drawing of one fact from that article (a score on a ruler, a bill that
   jumps at 272K, a stop button), cut by the edges, in black, white, grey and lime, with lime on the one thing that matters.
   Every cover exists twice, on a light and on a dark ground: public/revolution/h/covers/<slug>[-d][-s].webp.
   The card names the article, so the cover is decoration and stays out of the accessibility tree. */
import './covers.css';
import React from 'react';
import { coverFile } from './data/cover-file';

export function Cover({ id, className, sizes = '(max-width: 899px) 92vw, 380px' }: { id: string; className?: string; sizes?: string }) {
  const f = `/revolution/h/covers/${coverFile(id)}`;
  /* both themes are in the page and CSS shows one; a lazy image that is not shown is never downloaded */
  return (
    <span className={className ? `cv ${className}` : 'cv'} aria-hidden="true">
      {['', '-d'].map((t) => <img key={t} className={t ? 'cv__d' : 'cv__l'} src={`${f}${t}-s.webp`} srcSet={`${f}${t}-s.webp 640w, ${f}${t}.webp 1200w`} sizes={sizes} width="1200" height="750" alt="" loading="lazy" decoding="async" />)}
    </span>);
}
