/* One cover for every article (Wojciech, 16.12.2026: first "okładki nie mają standaryzacji", then "czytelniejsze, bardziej
   zrozumiałe, a nie abstrakty"). Every cover is a photo-like 3D still from one set: same light, same camera, same
   materials (black, white, concrete, steel), lime on one thing. What stands in it is the article's own point: the two
   models with their real scores and prices, the line at 272K, the robots at a barrier. Rendered in Blender, once for the
   light theme and once for the dark one, as public/revolution/h/covers/<file>[-d][-s].webp.
   The card names the article, so the cover is decoration and stays out of the accessibility tree. */
import './covers.css';

/** The file of a cover: `id` is the article's slug, or "a|b" for a comparison that has no article of its own yet. */
export const coverFile = (id: string) => id.toLowerCase().split('|').map((p) => p.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).join('--');

export function Cover({ id, className, sizes = '(max-width: 899px) 92vw, 380px' }: { id: string; className?: string; sizes?: string }) {
  const f = `/revolution/h/covers/${coverFile(id)}`;
  /* both themes are in the page and CSS shows one; a lazy image that is not shown is never downloaded */
  return (
    <span className={className ? `cv ${className}` : 'cv'} aria-hidden="true">
      {['', '-d'].map((t) => <img key={t} className={t ? 'cv__d' : 'cv__l'} src={`${f}${t}-s.webp`} srcSet={`${f}${t}-s.webp 640w, ${f}${t}.webp 1200w`} sizes={sizes} width="1200" height="750" alt="" loading="lazy" decoding="async" />)}
    </span>);
}
