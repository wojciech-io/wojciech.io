/* The picture of a "Next up", "Go deeper" or "Other problems" card: the cover of the page it opens, or the drawing of the app
   (data/next-pictures.ts). The card names the page, so the picture is decoration. */
import './next-card.css';
import { AppCover } from './app-cards';
import { Cover } from './covers';
import { nextPicture } from './data/next-pictures';

export function NextPic({ href }: { href: string }) {
  const p = nextPicture(href);
  if (!p) return null;
  /* beside the words on a phone, on top of them from 600px */
  if (p.kind === 'cover') return <Cover id={p.id} className="nx" sizes="(max-width: 599px) 136px, (max-width: 899px) 46vw, 452px" />;
  return <AppCover k={p.scene} className="nx" />;
}
