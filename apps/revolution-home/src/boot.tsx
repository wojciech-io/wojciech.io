import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { readConfig, translatePage } from './i18n';
import { initConsent } from './consent';
import { failEarly, takeEarly } from './early';
import { NEEDS_LIBRARY, loadLibrary } from './data/library';

/**
 * Mounts a page over its prerendered markup (scripts/prerender.mjs).
 *
 * React renders the page anew and replaces the prerendered nodes. The new nodes would start their CSS
 * entrance animations from zero, so a visitor who already watched half of the intro would see it again.
 * The replacement animations are given the start time of the prerendered ones instead: the intro carries
 * on where it was. The render is synchronous and the translation runs before the next paint, so the
 * English text of a translated page never shows.
 *
 * What the visitor clicked or typed on the prerendered page is handed over last (early.ts).
 */
export function mount(page: ReactNode): void {
  if (!NEEDS_LIBRARY.includes(document.body.dataset.page ?? '')) return start(page);
  loadLibrary().then(() => start(page)).catch((e) => { failEarly(); throw e; });
}

function start(page: ReactNode): void {
  fontTrial();
  initConsent();
  const root = document.getElementById('root')!;
  const cfg = readConfig();
  const started = prerenderStart(root);
  const handOver = takeEarly(root);
  const r = createRoot(root);
  flushSync(() => r.render(page));
  if (cfg) translatePage(root, cfg);
  if (started !== null) carryOn(root, started);
  handOver();
}

/** Runs on the clock. The scroll-driven ones (section transitions, app.css) have no start to carry over. */
const clocked = (a: Animation) => a.timeline === document.timeline;

/** When the CSS animations of the prerendered markup began, or null when there is none to continue. */
function prerenderStart(root: HTMLElement): number | null {
  if (!root.firstElementChild || typeof root.getAnimations !== 'function') return null;
  const times = root.getAnimations({ subtree: true }).filter(clocked).map((a) => a.startTime).filter((t): t is number => typeof t === 'number');
  if (times.length) return Math.min(...times);
  const now = document.timeline.currentTime;
  return typeof now === 'number' ? now : null;
}

function carryOn(root: HTMLElement, start: number): void {
  for (const a of root.getAnimations({ subtree: true }).filter(clocked)) {
    // Only CSS animations that loop or play once from the stylesheet; transitions follow state as usual.
    if (typeof CSSAnimation !== 'undefined' && !(a instanceof CSSAnimation)) continue;
    a.startTime = start;
  }
}

/** Typeface comparison: ?font=mona puts Mona back on the text (?font=geist returns) and keeps it for the visit. */
function fontTrial(): void {
  const q = new URLSearchParams(location.search).get('font');
  try { if (q) sessionStorage.setItem('rev-font', q); } catch { /* storage off: the query still works */ }
  let f = q;
  try { f = q ?? sessionStorage.getItem('rev-font'); } catch { /* ignore */ }
  if (f && f !== 'geist') document.documentElement.dataset.font = f; else delete document.documentElement.dataset.font;
}
