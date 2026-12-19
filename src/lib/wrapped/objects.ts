/* The fun facts as objects, in the language of the covers: light from above, a thin bright edge, one lime detail at most. */
import { INK, LIME, pct, tone, type Pen } from './pen';

const solid = (d: boolean) => (d ? { fill: ['#ffffff', '#e9ecec'], ink: INK } : { fill: ['#2a2d2f', '#0b0c0c'], ink: '#ffffff' });
const caption = (p: Pen, d: boolean, s: string, x: number, y: number, align: 'left' | 'center' = 'left') => p.text(s, x, y, { size: 30, weight: 400, track: -0.018, color: tone(d).mute, align });

/* A message bubble with the question in it. */
export function bubble(p: Pen, d: boolean, x: number, y: number, w: number, h: number, s: string) {
  const { c } = p, look = solid(d), r = Math.min(48, h / 2.6);
  c.beginPath(); c.roundRect(x, y, w, h, [r, r, r, 10]);
  p.shadow(d ? 'rgba(0,0,0,.7)' : 'rgba(30,34,36,.34)', 46, 0, 24); c.fillStyle = p.lin(x, y, w, h, 180, look.fill); c.fill(); p.noShadow();
  let size = 120, lines: string[] = [];
  for (; size > 34; size -= 2) { lines = p.even(s, w - 84, size, 500, -0.045); if (lines.length * size * 1.02 < h - 56 && lines.every((l) => p.width(l, size, 500, -0.045) <= w - 84) && !lines.some((l) => l.endsWith('…'))) break; }
  const y0 = y + h / 2 - (lines.length * size * 1.02) / 2 + size * 0.79;
  lines.forEach((l, i) => p.text(l, x + 42, y0 + i * size * 1.02, { size, track: -0.045, color: look.ink }));
}

/* The longest thread: a string of beads, one per day, with the number inside it. */
export function thread(p: Pen, d: boolean, x: number, y: number, s: number, days: number, cap = y + s + 46) {
  const { c } = p, cx = x + s / 2, cy = y + s / 2, n = Math.min(24, Math.max(3, days)), q = Math.min(s * 0.095, (Math.PI * s * 0.4) / n), ring = s / 2 - q;
  c.strokeStyle = tone(d).mute; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, ring, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + ((i + 1) / n) * Math.PI * 2, bx = cx + Math.cos(a) * ring, by = cy + Math.sin(a) * ring, last = i === n - 1, r = last ? q * 1.22 : q;
    c.beginPath(); c.arc(bx, by, r, 0, 7); p.shadow(d ? 'rgba(0,0,0,.8)' : 'rgba(30,34,36,.42)', 16, 0, 8);
    c.fillStyle = p.lin(bx - r, by - r, r * 2, r * 2, 165, last ? ['#f4ffbd', LIME] : d ? ['#b4babd', '#3a3e41'] : ['#5d6467', '#0a0a0a']); c.fill(); p.noShadow();
  }
  const size = s * 0.42; p.text(String(days), cx - size * 0.02, cy + size * 0.35, { size, track: -0.05, color: tone(d).ink, align: 'center' });
  caption(p, d, 'day thread', cx, cap, 'center');
}

/* One key: the thing learned this year. It hangs on its right edge and grows to the left, up to `most`. */
export function key(p: Pen, d: boolean, right: number, y: number, s: number, label: string, cap: number, most: number) {
  const { c } = p, r = s * 0.2, deep = s * 0.1, w = Math.max(s, Math.min(most, p.width(label, s * 0.36, 500, -0.04) + s * 0.44)), x = right - w;
  const side = d ? '#08090a' : '#a4abad';
  c.beginPath(); c.roundRect(x, y + deep, w, s, r); p.shadow(d ? 'rgba(0,0,0,.8)' : 'rgba(40,46,48,.4)', 40, 0, 22); c.fillStyle = side; c.fill(); p.noShadow();
  c.beginPath(); c.roundRect(x, y + deep / 2, w, s, r); c.fill();
  c.beginPath(); c.roundRect(x, y, w, s, r); c.fillStyle = p.lin(x, y, w, s, 160, d ? ['#4c5154', '#222527', '#191b1c'] : ['#ffffff', '#f6f7f7', '#e8ebeb']); c.fill();
  c.save(); c.clip(); c.strokeStyle = `rgba(255,255,255,${d ? 0.34 : 1})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y + 1, w, s + 40, r); c.stroke(); c.restore();
  const size = p.fit(label, w - s * 0.3, s * 0.4, 500, -0.04, 22);
  p.text(label, x + w / 2, y + s / 2 + size * 0.35, { size, track: -0.04, color: d ? '#ffffff' : INK, align: 'center' });
  caption(p, d, 'new skill', x + w / 2, cap, 'center');
  return w;
}

/* The prompt field with the line typed most often, and a lime send button. */
export function prompt(p: Pen, d: boolean, x: number, y: number, w: number, h: number, s: string) {
  const { c } = p, r = h * 0.3, b = h - 36;
  c.beginPath(); c.roundRect(x, y, w, h, r); p.shadow(d ? 'rgba(0,0,0,.7)' : 'rgba(40,46,48,.28)', 44, 0, 22); c.fillStyle = p.lin(x, y, w, h, 180, d ? ['#34383a', '#1d1f20'] : ['#ffffff', '#ffffff']); c.fill(); p.noShadow();
  c.save(); c.clip(); c.strokeStyle = `rgba(255,255,255,${d ? 0.3 : 1})`; c.lineWidth = 3; c.stroke(); c.restore();
  const size = p.fit(s, w - b - 110, h * 0.42, 500, -0.04, 26), ink = d ? '#ffffff' : INK, tw = p.text(p.clip(s, w - b - 110, size, 500, -0.04), x + 38, y + h / 2 + size * 0.35, { size, track: -0.04, color: ink });
  c.fillStyle = ink; c.fillRect(x + 38 + tw + 12, y + h / 2 - size * 0.46, 4, size * 0.92);
  const bx = x + w - b - 18, by = y + 18; c.beginPath(); c.roundRect(bx, by, b, b, r * 0.72); c.fillStyle = p.lin(bx, by, b, b, 170, ['#ecff8f', LIME]); c.fill();
  c.strokeStyle = INK; c.lineWidth = b * 0.085; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx + b / 2, by + b * 0.74); c.lineTo(bx + b / 2, by + b * 0.28); c.moveTo(bx + b * 0.29, by + b * 0.48); c.lineTo(bx + b / 2, by + b * 0.27); c.lineTo(bx + b * 0.71, by + b * 0.48); c.stroke(); c.lineCap = 'butt';
}

/* A gauge of hard work: one hundred ticks, the filled ones are the share of analysis and builds. */
export function gauge(p: Pen, d: boolean, x: number, y: number, s: number, share: number) {
  const { c } = p, cx = x + s / 2, cy = y + s / 2, n = 60, on = Math.round((share / 100) * n);
  c.lineCap = 'round'; c.lineWidth = s * 0.02;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2, r1 = s * 0.5, r0 = s * (i < on ? 0.375 : 0.42);
    c.strokeStyle = i < on ? (d ? '#ffffff' : INK) : d ? '#3c4144' : '#c3c9ca'; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke();
  }
  c.lineCap = 'butt';
  p.text(pct(share), cx, cy + s * 0.085, { size: s * 0.25, track: -0.05, color: tone(d).ink, align: 'center' });
}
export { caption };
