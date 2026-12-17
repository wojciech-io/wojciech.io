/**
 * The A/B/C test of the Home hero. One version is picked before the first paint by a small script in the <head> of
 * the Home shell (heroScript() below, written there by scripts/prerender.mjs); React and the analytics read the pick
 * from <html data-hero>.
 *
 *   a  the portrait in the middle, with the tools around it
 *   b  the product window
 *   c  the portrait beside one lead
 *
 * The test is off since 2026-12-16: everybody gets a. Wojciech wants one hero with one look.
 *
 * Off switch and winner: HERO_SPLIT is the one setting. 'abc' splits evenly, 'ac' drops b, a single letter shows that
 * version to everybody and ends the test (no exposure event, no property on the other events). After a change run
 * `node apps/revolution-home/scripts/prerender.mjs index.html`.
 *
 * `?hero=a`, `?hero=b` and `?hero=c` force a version. A forced visit is never counted and never stored.
 *
 * Nothing is written before the visitor accepts analytics: until then every load picks again. After that the version
 * they saw is kept under HERO_KEY, so the next visit shows the same one. Declining or forgetting the choice on the
 * Cookies page ends that. The primary metric is book_step1_submitted per visitor with a hero_viewed event.
 */
export type HeroVariant = 'a' | 'b' | 'c';

export const HERO_SPLIT: string = 'a';
export const HERO_KEY = 'wio-hero';
/** The portrait of a and c. The script preloads it, so a visitor who gets b does not download it. */
export const HERO_PHOTO = '/revolution/h/me-point.webp';
/** The <img> and the preload share these, so the browser picks the same file for both: phones take the 560 px copy. */
export const HERO_SRCSET = '/revolution/h/me-point-560.webp 560w, /revolution/h/me-point.webp 1050w';
export const HERO_SIZES = '(max-width: 899px) 276px, 610px';
/** The room behind him in version a is the largest paint on a phone. Without a preload the browser finds it only in the stylesheet. */
export const HERO_ROOM = { light: '/revolution/h/room.webp', dark: '/revolution/h/room-dark.webp' };

/** The inline script of the Home shell. ES5 on purpose: it runs as it is, before the bundle. */
export const heroScript = (): string =>
  `(function(){var d=document,r=d.documentElement,s='${HERO_SPLIT}',h='',q=new URLSearchParams(location.search).get('hero');`
  + `if(q==='a'||q==='b'||q==='c'){h=q;r.dataset.heroForced=''}else{`
  + `try{if(localStorage.getItem('cookie-consent')==='accepted')h=localStorage.getItem('${HERO_KEY}')||''}catch(e){}`
  + `if(h.length!==1||s.indexOf(h)<0)h=s.charAt(Math.floor(Math.random()*s.length))}`
  + `r.dataset.hero=h;`
  + `if(h!=='b'){var l=d.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.href='${HERO_PHOTO}';`
  + `l.imageSrcset='${HERO_SRCSET}';l.imageSizes='${HERO_SIZES}';d.head.appendChild(l)}`
  + `if(h==='a'){var m=d.createElement('link');m.rel='preload';m.as='image';m.fetchPriority='high';`
  + `m.href=r.dataset.theme==='dark'?'${HERO_ROOM.dark}':'${HERO_ROOM.light}';d.head.appendChild(m)}})()`;

/** The version this page shows. A page without the script (tests, a missing shell) is a. */
export const shownHero = (): HeroVariant => (document.documentElement.dataset.hero as HeroVariant | undefined) ?? 'a';

const consented = () => localStorage.getItem('cookie-consent') === 'accepted';

/** The version to report: what the Home shows, elsewhere what it showed last. Null when the visit does not count. */
export function countedHero(): HeroVariant | null {
  if (HERO_SPLIT.length < 2) return null;
  const { hero, heroForced } = document.documentElement.dataset;
  if (heroForced !== undefined) return null;
  let h = hero ?? '';
  if (!h) {
    try { h = consented() ? localStorage.getItem(HERO_KEY) ?? '' : ''; } catch { /* storage off */ }
  }
  return h.length === 1 && HERO_SPLIT.includes(h) ? (h as HeroVariant) : null;
}

/** Keep the version for the next visit. Does nothing without consent, on a forced visit and away from the Home. */
export function keepHero(): void {
  const h = document.documentElement.dataset.hero && countedHero();
  try { if (h && consented()) localStorage.setItem(HERO_KEY, h); } catch { /* storage off: the next load picks again */ }
}

export function forgetHero(): void {
  try { localStorage.removeItem(HERO_KEY); } catch { /* storage off */ }
}
