/* One story for the hero variants: three people on sample data, the same numbers wherever they appear.
   x runs from 19 Oct (0) to today, 30 Nov (640); 9 Dec sits at 777. y is warmth, 0 to 100. */
export type Pt = [x: number, v: number];
export interface Lead { i: string; n: string; org: string; at: string; ask: string; reply: string; w: number; fc: number; hold: number; k: Pt[]; ev: [number, number] }

export const LEADS: Lead[] = [
  { i: 'DP', n: 'Daniel Park', org: 'Eastgate Utilities', at: '14:20', ask: 'Daniel asked for a new price for 12 technicians.',
    reply: 'Hi Daniel, yes. The plan for 12 technicians is attached. Thursday at 10:00 works for both dispatch leads.',
    w: 82, fc: 48, hold: 87, k: [[0, 17], [120, 14], [190, 40], [290, 29], [360, 55], [480, 37], [600, 73], [640, 82]], ev: [190, 360] },
  { i: 'MC', n: 'Maya Chen', org: 'Northway Clinics', at: '14:32', ask: 'Maya asked if onboarding can start in January.',
    reply: 'Hi Maya, yes. The first session can be 12 January at 9:00. The plan for all four clinics is attached.',
    w: 64, fc: 41, hold: 71, k: [[0, 46], [110, 37], [180, 52], [300, 37], [420, 72], [520, 49], [600, 57], [640, 64]], ev: [180, 420] },
  { i: 'TO', n: 'Tomás Ortega', org: 'Ridgeline Freight', at: '14:47', ask: 'Tomás asked who trains the night shift.',
    reply: 'Hi Tomás, I do. Two evening sessions cover the night shift, and the recording stays with your team.',
    w: 47, fc: 36, hold: 58, k: [[0, 63], [100, 71], [220, 50], [320, 39], [400, 61], [510, 35], [600, 40], [640, 47]], ev: [100, 400] },
];

export const TODAY = 640, DUE = 777;
export const Y = (v: number) => 236 - v * 2.2;

/* a lead as one flat list of numbers, so one lead can turn into the next by plain interpolation */
export const vec = (l: Lead): number[] => [...l.k.flat(), l.ev[0], at(l.k, l.ev[0]), l.ev[1], at(l.k, l.ev[1]), l.fc, l.hold];
export const pts = (v: number[]): Pt[] => Array.from({ length: 8 }, (_, i) => [v[i * 2], v[i * 2 + 1]]);

/* monotone cubic: the line never overshoots a reading */
function slopes(p: Pt[]): number[] {
  const d = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0] || 1));
  return p.map((_, i) => (i === 0 ? d[0] : i === p.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
}
export function at(p: Pt[], x: number): number {
  const i = Math.max(0, p.findIndex(([a], k) => k < p.length - 1 && x >= a && x <= p[k + 1][0])), m = slopes(p);
  const [x0, y0] = p[i], [x1, y1] = p[i + 1], h = x1 - x0 || 1, t = Math.max(0, Math.min(1, (x - x0) / h)), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * m[i + 1];
}
export function path(p: Pt[], sx = 1, y: (v: number) => number = Y): string {
  const m = slopes(p), f = (n: number) => n.toFixed(1);
  return p.map(([x, v], i) => {
    if (!i) return `M${f(x * sx)} ${f(y(v))}`;
    const [a, b] = p[i - 1], h = (x - a) / 3;
    return `C${f((a + h) * sx)} ${f(y(b + m[i - 1] * h))} ${f((x - h) * sx)} ${f(y(v - m[i] * h))} ${f(x * sx)} ${f(y(v))}`;
  }).join(' ');
}

/* one tween on requestAnimationFrame; returns its own stop */
export const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export function tween(ms: number, step: (k: number) => void, done?: () => void): () => void {
  let raf = 0; const t0 = performance.now();
  const f = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); step(inOut(k)); if (k < 1) raf = requestAnimationFrame(f); else done?.(); };
  raf = requestAnimationFrame(f);
  return () => cancelAnimationFrame(raf);
}

/* The pointing clip sets the beat: 'start' as a round begins, 'point' when the finger lands. Where no clip plays
   (no codec, saved data) the same beat runs on a timer. */
export const ROUND = 9250, POINT = 3900;
export type Beat = 'start' | 'point';
export const sendBeat = (b: Beat) => window.dispatchEvent(new CustomEvent('hero-beat', { detail: b }));
export function onBeat(cb: (b: Beat) => void): () => void {
  let timers: number[] = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const own = () => { cb('start'); timers = [window.setTimeout(() => cb('point'), POINT), window.setTimeout(own, ROUND)]; };
  const on = (e: Event) => { clear(); cb((e as CustomEvent<Beat>).detail); };
  timers.push(window.setTimeout(own, 4000));
  window.addEventListener('hero-beat', on);
  return () => { clear(); window.removeEventListener('hero-beat', on); };
}
