/* The badge under the title of every picture: the persona's mark on a lime disc, its name, and the AI age.
   One pill, one line, on every picture and in every language; a long name makes the type smaller before it is cut.
   `grow` makes the whole badge bigger, in step: the Home shows the pictures at 200 to 400 px wide, where the badge at its size
   on /wrapped/ (30 px of 1080) would print at 6 to 11 px. */
import { INK, LIME, type Pen } from './pen';
import { PERSONA_MARK, aiAge } from './persona';
import type { Year } from './types';
import type { Words } from './words';

export interface BadgePlan { name: string; before: string; age: string; after: string; mark: string; size: number; h: number; w: number; k: number }

/** What the badge says and how big it is, or null for a year without a persona. `max` is the widest it may be. */
export function planBadge(p: Pen, year: Year, words: Words, tall: boolean, max: number, grow = 1): BadgePlan | null {
  if (!year.persona) return null;
  const k = grow, h = (tall ? 78 : 68) * k, [before = '', after = ''] = words.age.split('{age}'), age = String(aiAge(year));
  const name = words.personas[year.persona.id] ?? '', mark = PERSONA_MARK[year.persona.id];
  const widths = (size: number, n = name) => {
    const disc = h - 14 * k;
    return (7 + 16 + 24 + 2 + 24 + 28) * k + disc + p.width(n, size, 500, -0.02) + p.width(before.trim(), size, 400, -0.01) + (before.trim() ? size * 0.3 : 0) + p.width(age, size, 500, -0.02) + (after.trim() ? size * 0.3 + p.width(after.trim(), size, 400, -0.01) : 0);
  };
  let size = (tall ? 32 : 30) * k;
  while (size > 22 * k && widths(size) > max) size -= 1;
  let shown = name;
  if (widths(size) > max) shown = p.clip(name, Math.max(60 * k, p.width(name, size, 500, -0.02) - (widths(size) - max)), size, 500, -0.02);
  return { name: shown, before: before.trim(), age, after: after.trim(), mark, size, h, w: Math.min(max, widths(size, shown)), k };
}

/** Draws the badge with its top left corner at x, y. `lime`: it sits on a lime field, so it stays ink in both themes. */
export function drawBadge(p: Pen, d: boolean, b: BadgePlan, x: number, y: number, lime = false) {
  const { c } = p, r = b.h / 2, dark = d && !lime, k = b.k;
  c.beginPath(); c.roundRect(x, y, b.w, b.h, r);
  p.shadow(d ? 'rgba(0,0,0,.8)' : 'rgba(30,34,36,.28)', 40 * k, 0, 16 * k);
  c.fillStyle = dark ? p.lin(x, y, b.w, b.h, 170, ['#3a3e41', '#232628']) : INK; c.fill(); p.noShadow();
  if (dark) { c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3 * k; c.beginPath(); c.roundRect(x, y + 1.5 * k, b.w, b.h + 30 * k, r); c.stroke(); c.restore(); }
  const disc = b.h - 14 * k, cx = x + 7 * k + disc / 2, cy = y + b.h / 2, base = cy + b.size * 0.35;
  c.beginPath(); c.arc(cx, cy, disc / 2, 0, Math.PI * 2); c.fillStyle = p.lin(cx - disc / 2, cy - disc / 2, disc, disc, 170, ['#efff9e', LIME]); c.fill();
  const ms = disc * 0.56; p.mark(b.mark, cx - ms / 2, cy - ms / 2, ms, INK, 24, 'evenodd');
  let tx = x + 7 * k + disc + 16 * k;
  tx += p.text(b.name, tx, base, { size: b.size, track: -0.02, color: '#ffffff' }) + 24 * k;
  c.fillStyle = 'rgba(255,255,255,.24)'; c.fillRect(tx, cy - b.h * 0.21, 2 * k, b.h * 0.42); tx += (2 + 24) * k;
  const mute = 'rgba(255,255,255,.62)';
  if (b.before) tx += p.text(b.before, tx, base, { size: b.size, weight: 400, track: -0.01, color: mute }) + b.size * 0.3;
  tx += p.text(b.age, tx, base, { size: b.size, track: -0.02, color: LIME });
  if (b.after) p.text(b.after, tx + b.size * 0.3, base, { size: b.size, weight: 400, track: -0.01, color: mute });
}
