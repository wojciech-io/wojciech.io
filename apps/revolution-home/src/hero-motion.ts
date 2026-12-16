/* The one motion language of the heroes: a wire is drawn, a port pops where it lands, a card unfolds out of that port,
   and a lime signal runs along the wires when something is sent. Web Animations with fill 'backwards': the stylesheet
   holds the end state, so a finished animation leaves nothing behind and a resize needs no clean-up. */
import { inOut } from './data/hero-story';

export const OUT = 'cubic-bezier(.16, 1, .3, 1)';
export const DRAW = 'cubic-bezier(.3, 0, .15, 1)';
export type Side = 'top' | 'right' | 'bottom' | 'left';
type El = Element | null | undefined;

/** A path with pathLength 1 and `stroke-dasharray: 1 1.1`. */
export const drawWire = (e: El, delay: number, duration: number) =>
  e?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay, duration, easing: DRAW, fill: 'backwards' });

export const popPort = (e: El, delay: number) =>
  e?.animate([{ scale: 0 }, { scale: 1.45, offset: .55 }, { scale: 1 }], { delay, duration: 360, easing: 'ease-out', fill: 'backwards' });

export const riseIn = (e: El, delay: number) =>
  e?.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { delay, duration: 340, easing: OUT, fill: 'backwards' });

/** The card cut down to a point on its own edge; `side` is the edge the port sits on. */
function cut(c: HTMLElement, [x, y]: [number, number], side: Side): string {
  const w = c.offsetWidth, h = c.offsetHeight, near = (v: number) => `${Math.round(v)}px`;
  const t = side === 'top' ? 0 : side === 'bottom' ? h - 5 : y - 5, l = side === 'left' ? 0 : side === 'right' ? w - 5 : x - 5;
  const b = side === 'bottom' ? 0 : side === 'top' ? h - 5 : h - y - 5, r = side === 'right' ? 0 : side === 'left' ? w - 5 : w - x - 5;
  return `inset(${near(t)} ${near(r)} ${near(b)} ${near(l)} round 8px)`;
}
/* wider than the card, so its shadow is not cut off at the end */
const OPEN = 'inset(-64px -64px -64px -64px round 8px)';

export function unfold(c: HTMLElement, at: [number, number], side: Side, delay = 0): Animation[] {
  const transformOrigin = `${at[0]}px ${at[1]}px`;
  const a = c.animate([{ clipPath: cut(c, at, side), scale: .92, transformOrigin }, { clipPath: OPEN, scale: 1, transformOrigin }], { delay, duration: 750, easing: OUT, fill: 'backwards' });
  return delay > 0 ? [a, c.animate([{ visibility: 'hidden' }, { visibility: 'hidden' }], { duration: delay })] : [a];
}

/** Back into the port, and it stays there until the animation is cancelled. */
export const foldAway = (c: HTMLElement, at: [number, number], side: Side): Animation => {
  const transformOrigin = `${at[0]}px ${at[1]}px`;
  return c.animate([{ clipPath: 'inset(0px 0px 0px 0px round 8px)', scale: 1, transformOrigin, visibility: 'visible' }, { clipPath: cut(c, at, side), scale: .96, transformOrigin, visibility: 'hidden' }], { duration: 320, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' });
};

export interface Leg { p: SVGPathElement; back?: boolean; ms: number }
/** One lime dot with a short trail along each leg in turn. Returns its own stop. */
export function runSignal(legs: Leg[], trail: SVGPathElement, head: SVGCircleElement, leg: (i: number) => void, done: () => void): () => void {
  let raf = 0, i = 0, t0 = performance.now();
  const hide = () => { trail.style.display = head.style.display = ''; };
  const f = (t: number) => {
    const { p, back, ms } = legs[i], u = inOut(Math.min(1, Math.max(0, (t - t0) / ms))), h = back ? 1 - u : u, len = Math.min(.3, u);
    const q = p.getPointAtLength(p.getTotalLength() * h);
    trail.setAttribute('d', p.getAttribute('d')!);
    trail.style.strokeDasharray = `${len} 2`; trail.style.strokeDashoffset = String(-(back ? h : h - len));
    head.setAttribute('cx', String(q.x)); head.setAttribute('cy', String(q.y));
    trail.style.display = head.style.display = 'block';
    if (t - t0 >= ms) { leg(i); i += 1; t0 = t; if (i === legs.length) { hide(); done(); return; } }
    raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
  return () => { cancelAnimationFrame(raf); hide(); };
}
