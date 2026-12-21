/* Small drawing kit over a 2D canvas. No canvas filters: Safari does not have them, and the picture is made in the visitor's browser.
   The words on the picture are whatever people paste, in any script, so the kit never spaces or splits letters that join
   (Arabic) or set by the em (Japanese, Chinese, Korean), never cuts an emoji in half, and lets a right-to-left picture be
   the mirror of the left-to-right one with its words and marks still the right way round. */
import { graphemes } from './answer';

export const LIME = '#D2FF00';
export const INK = '#0a0a0a';
/* The site's own faces first, then the system's for any script they do not cover. */
export const FACE = '"wojciech-io", "wojciech-io Arabic", "wojciech-io Japanese", "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", "Noto Sans Arabic", system-ui, sans-serif';
const WL = 'M11.4 26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V11.5h7.6V39.5A12.2 12.2 0 0 1 32 48.348A12.2 12.2 0 0 1 11.4 39.5z';

/** Hebrew, Arabic, Syriac, Thaana, N'Ko and their presentation forms. */
export const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
/** Scripts that take no tracking and are never drawn letter by letter: right-to-left, Indic and South-East Asian, CJK, Hangul. */
const BARE = /[\u0590-\u08ff\u0900-\u0dff\u0e00-\u0fff\u1000-\u109f\u1780-\u17ff\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ufb1d-\ufdff\ufe70-\ufefc\uff00-\uffef]/;
/** Scripts written without spaces, where a line may break between any two characters. */
const DENSE = /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
/* The direction of a line is the direction of its first letter. */
const rtlFirst = (s: string) => { const m = s.match(/\p{L}/u); return !!m && RTL.test(m[0]); };

export interface TextStyle { size?: number; weight?: number; track?: number; color?: string | CanvasGradient; align?: 'left' | 'right' | 'center' }
type Stop = string | [string, number];
export type Pen = ReturnType<typeof pen>;

/** `mirror`: draw the picture right to left. Shapes flip; words and marks are drawn the right way round at their flipped place. */
export function pen(canvas: HTMLCanvasElement, W: number, H: number, k: number, mirror = false) {
  canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  if (mirror) c.setTransform(-k, 0, 0, k, W * k, 0); else c.setTransform(k, 0, 0, k, 0, 0);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const spaced: boolean = 'letterSpacing' in c, directed = 'direction' in c;
  const font = (size: number, weight: number, track: number) => { c.font = `${weight} ${size}px ${FACE}`; if (spaced) c.letterSpacing = `${track * size}px`; };
  /* Tight tracking is for display sizes only; the smaller the type, the more air it gets, whatever the caller asked for. */
  const air = (s: string, size: number, track: number) => (BARE.test(s) ? 0 : Math.max(track, size >= 120 ? -0.05 : size >= 80 ? -0.035 : size >= 50 ? -0.022 : size >= 34 ? -0.012 : -0.005));
  const setDir = (s: string) => { if (directed) c.direction = rtlFirst(s) ? 'rtl' : 'ltr'; };
  const width = (s: string, size: number, weight = 500, track = -0.03) => {
    track = air(s, size, track); font(size, weight, track); setDir(s);
    const w = c.measureText(s).width;
    if (!track) return w;
    return spaced ? w - track * size : w + track * size * (graphemes(s).length - 1);
  };
  /* Words are drawn in a frame flipped back around their own middle, so a mirrored picture still reads. */
  const upright = (x0: number, w: number, draw: () => void) => {
    if (!mirror) return draw();
    c.save(); c.translate(x0 + w / 2, 0); c.scale(-1, 1); c.translate(-(x0 + w / 2), 0); draw(); c.restore();
  };
  const text = (s: string, x: number, y: number, o: TextStyle = {}) => {
    const { size = 40, weight = 500, color = INK, align = 'left' } = o, track = air(s, size, o.track ?? -0.03);
    const w = width(s, size, weight, track); const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    c.fillStyle = color;
    upright(x0, w, () => {
      if (spaced || !track) { c.fillText(s, x0, y); return; }
      let cx = x0; for (const ch of graphemes(s)) { c.fillText(ch, cx, y); cx += c.measureText(ch).width + track * size; }
    });
    return w;
  };
  /* The largest size at which the text fits the width. */
  const fit = (s: string, max: number, size: number, weight = 500, track = -0.03, min = 20) => { let z = size; while (z > min && width(s, z, weight, track) > max) z -= 1; return z; };
  /* The text cut to the width with an ellipsis, whole characters only. */
  const clip = (s: string, max: number, size: number, weight = 500, track = -0.03) => {
    if (width(s, size, weight, track) <= max) return s;
    const all = graphemes(s); let n = all.length - 1;
    while (n > 1 && width(`${all.slice(0, n).join('').trimEnd()}…`, size, weight, track) > max) n--;
    return `${all.slice(0, Math.max(1, n)).join('').trimEnd()}…`;
  };
  /* One line when it fits, otherwise two lines of about the same length: broken between words, or between any two characters in Japanese and Chinese. */
  const even = (s: string, max: number, size: number, weight = 500, track = -0.035) => {
    if (width(s, size, weight, track) <= max) return [s];
    const dense = DENSE.test(s) && !/\s/.test(s.trim()), bits = dense ? graphemes(s) : s.split(/\s+/), glue = dense ? '' : ' ';
    let best = [clip(s, max, size, weight, track)], low = Infinity;
    for (let i = 1; i < bits.length; i++) { const two = [bits.slice(0, i).join(glue), bits.slice(i).join(glue)], wide = Math.max(...two.map((l) => width(l, size, weight, track))); if (wide < low) { low = wide; best = two; } }
    return best.map((l) => clip(l, max, size, weight, track));
  };
  const lin = (x: number, y: number, w: number, h: number, deg: number, stops: Stop[]) => {
    const a = (deg * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a), len = Math.abs(w * dx) + Math.abs(h * dy), cx = x + w / 2, cy = y + h / 2;
    const g = c.createLinearGradient(cx - (dx * len) / 2, cy - (dy * len) / 2, cx + (dx * len) / 2, cy + (dy * len) / 2);
    stops.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[1], s[0]) : g.addColorStop(i / (stops.length - 1), s)));
    return g;
  };
  /* A soft light. rgb = 'r,g,b'; x, y is the centre. */
  const glow = (x: number, y: number, rx: number, ry: number, rgb: string, a = 1) => {
    c.save(); c.translate(x, y); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    ([[0, 1], [0.25, 0.86], [0.45, 0.56], [0.65, 0.26], [0.82, 0.08], [1, 0]] as const).forEach(([o, v]) => g.addColorStop(o, `rgba(${rgb},${a * v})`));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  };
  const shadow = (color: string, blur: number, ox = 0, oy = 0) => { c.shadowColor = color; c.shadowBlur = blur * k; c.shadowOffsetX = ox * k; c.shadowOffsetY = oy * k; };
  const noShadow = () => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; };
  /* A maker's mark is a logo: never mirrored. */
  const mark = (d: string, x: number, y: number, size: number, color: string | CanvasGradient, grid = 24, rule: CanvasFillRule = 'nonzero') => {
    c.save();
    if (mirror) { c.translate(x + size, y); c.scale(-size / grid, size / grid); } else { c.translate(x, y); c.scale(size / grid, size / grid); }
    c.fillStyle = color; c.fill(new Path2D(d), rule); c.restore();
  };
  /* The signature: the small mark and the address, nothing more. */
  const sign = (x: number, y: number, color: string, address = 'wojciech.io/wrapped') => { mark(WL, x - 7, y - 33, 44, color, 64); text(address, x + 46, y, { size: 30, weight: 400, track: -0.015, color }); };
  return { c, W, H, k, mirror, width, text, fit, clip, even, lin, glow, shadow, noShadow, mark, sign };
}

export const tone = (d: boolean) => ({ ink: d ? '#ffffff' : INK, mute: d ? '#a7adb0' : '#555b5d', line: d ? 'rgba(255,255,255,.2)' : 'rgba(10,10,10,.16)' });
export const pct = (n: number) => `${Math.round(n)}%`;

/* Seeded numbers: the same year always gives the same picture. */
export function seeded(s: string) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
