/* The year as a set of cards: one fact, one object, one card. Every card has its own object, so a set never looks like one card with the words changed.
   Every card can also be drawn part of the way (`t` from 0 to 1), which is how the story moves; at 1 it is the finished card.
   A card says only what the answer says. There is no rarity and no rank, because nothing is collected and nobody is compared. */
import { INK, LIME, pct, pen, type Pen } from './pen';
import { graphemes } from './answer';
import { prompt } from './objects';
import { PERSONA_MARK, aiAge } from './persona';
import { topTheme, type Year } from './types';
import { EN_WORDS, daysIn, type Words } from './words';

export const CARDS = ['theme', 'thread', 'question', 'request', 'skill', 'persona'] as const;
export type CardId = (typeof CARDS)[number];
/** A side of a card: the persona card has the AI age on its other side, seen only in the story. */
export type Face = CardId | 'age';
type Stock = 'ink' | 'lime' | 'silver';
const STOCK: Record<Face, Stock> = { age: 'ink', theme: 'silver', thread: 'ink', question: 'lime', request: 'silver', skill: 'ink', persona: 'lime' };
export const CARD_W = 864, CARD_H = 1200;
const CW = CARD_W, CH = CARD_H, R = 52, PAD = 60;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** The part of the way between a and b, slowing down at the end. */
const seg = (t: number, a: number, b: number) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
/** The same with a small overshoot before it settles. */
const spring = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)) - 1; return 1 + 2.4 * k ** 3 + 1.4 * k ** 2; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The cards this answer can fill, in the order of the set. */
export const cardsOf = (y: Year): CardId[] => CARDS.filter((id) => ({
  theme: y.themes.length > 0, thread: (y.facts.threadDays ?? 0) > 1, question: !!y.facts.question, request: !!y.facts.request, skill: !!y.facts.learned, persona: !!y.persona,
})[id]);

/* Japanese and Chinese break between words, never inside one, and a mark stays with the word it closes or opens. */
function denseBits(s: string): string[] {
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return graphemes(s);
  const out: string[] = []; let open = '';
  for (const { segment: w } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(s)) {
    if (/^[「『（(“«]+$/.test(w)) open += w;
    else if (out.length && !open && (/^[^\p{L}\p{N}]+$/u.test(w) || /^[\u3041-\u309f]{1,2}$/.test(w))) out[out.length - 1] += w;
    else { out.push(open + w); open = ''; }
  }
  if (open) out.push(open); return out;
}
/* Words broken into lines that fit, largest size first. */
function wrap(p: Pen, s: string, max: number, size: number, lines: number, min: number) {
  const dense = /[\u3000-\u30ff\u3400-\u9fff]/.test(s) && !/\s/.test(s.trim()), bits = dense ? denseBits(s) : s.trim().replace(/(^|\s)(\p{L})\s+/gu, '$1$2\u00a0').split(/[^\S\u00a0]+/), glue = dense ? '' : ' ';
  /* a short Japanese phrase stays on one line as long as it is still large */
  if (dense && lines > 1) { const z = p.fit(s, max, size, 500, -0.05, 80); if (p.width(s, z, 500, -0.05) <= max) return { size: z, lines: [s] }; }
  for (let z = size; ; z -= 4) {
    const out: string[] = []; let line = '';
    for (const b of bits) { const next = line ? line + glue + b : b; if (line && p.width(next, z, 500, -0.05) > max) { out.push(line); line = b; } else line = next; }
    out.push(line);
    if ((out.length <= lines && out.every((l) => p.width(l, z, 500, -0.05) <= max)) || z <= min) {
      /* the narrowest measure that keeps the same number of lines: no lone word at the end */
      for (let m = max - 20; m > max * 0.4 && out.length > 1; m -= 20) {
        const tight: string[] = []; let run = '';
        for (const b of bits) { const next = run ? run + glue + b : b; if (run && p.width(next, z, 500, -0.05) > m) { tight.push(run); run = b; } else run = next; }
        tight.push(run); if (tight.length !== out.length || tight.some((l) => p.width(l, z, 500, -0.05) > m)) break; out.splice(0, out.length, ...tight);
      }
      return { size: z, lines: out.slice(0, lines).map((l) => p.clip(l, max, z, 500, -0.05)) };
    }
  }
}

/* A key: a soft block with a lit top edge. */
function key(p: Pen, x: number, y: number, w: number, h: number, r: number, top: string, low: string, lip: string, drop = 10) {
  const { c } = p;
  c.beginPath(); c.roundRect(x, y + drop, w, h, r); c.fillStyle = lip; c.fill();
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = p.lin(x, y, w, h, 180, [top, low]); c.fill();
}

const ART: Record<Face, (p: Pen, y: Year, w: Words, t: number) => void> = {
  /* a hundred keys, the part of the year pressed in lime */
  theme(p, y, _w, t) {
    const n = Math.max(1, Math.min(100, Math.round(topTheme(y).share))), gap = 12, s = (CW - PAD * 2 - gap * 9) / 10, h = s * 0.86, lit = n * seg(t, 0.12, 0.85);
    for (let i = 99; i >= 0; i--) {
      const row = Math.floor(i / 10), col = i % 10, at = (9 - row) * 10 + col, on = at < lit, x = PAD + col * (s + gap), yy = 160 + row * (h + gap) - (on ? 16 * (1 - clamp((lit - at) / 2 + (t >= 1 ? 1 : 0))) : 0);
      if (on) key(p, x, yy, s, h, 14, '#eaff80', LIME, '#9dbd00', 7); else key(p, x, yy, s, h, 14, '#ffffff', '#eef0f0', '#bcc2c4', 7);
    }
  },
  /* one chat window for every day it went on */
  thread(p, y, _w, t) {
    const { c } = p, n = Math.max(1, Math.min(14, y.facts.threadDays ?? 1)), w = 560, h = 330, span = CW - PAD * 2 - w, rise = 290, shown = n * clamp((t - 0.08) / 0.62);
    for (let i = 0; i < n && i < shown; i++) {
      const d = n === 1 ? 1 : i / (n - 1), land = seg(shown - i, 0, 1), x = PAD + span * d, yy = 160 + rise * d + 70 * (1 - land), last = i === n - 1;
      c.globalAlpha = land;
      p.shadow('rgba(0,0,0,.6)', 40, -8, 12);
      const g = 34 + 60 * d, a = `rgb(${g + 18},${g + 22},${g + 25})`, b = `rgb(${g * 0.6},${g * 0.64},${g * 0.67})`;
      const q = new Path2D(); q.roundRect(x, yy, w, h, 46);
      const paint = last ? p.lin(x, yy, w, h, 165, ['#efff9e', LIME]) : p.lin(x, yy, w, h, 180, [a, b]);
      c.fillStyle = paint; c.fill(q); p.noShadow();
      if (last) { c.fillStyle = LIME; c.beginPath(); c.moveTo(x + 64, yy + h - 1); c.lineTo(x + 64, yy + h + 50); c.quadraticCurveTo(x + 66, yy + h + 68, x + 82, yy + h + 56); c.lineTo(x + 150, yy + h - 1); c.closePath(); c.fill(); }
      if (!last) { c.save(); c.clip(q); c.strokeStyle = `rgba(255,255,255,${0.14 + 0.24 * d})`; c.lineWidth = 3; c.stroke(q); c.restore(); }
      else for (let k = 0; k < 3; k++) { const dot = spring(t, 0.7 + k * 0.08, 0.84 + k * 0.08); if (dot <= 0) continue; c.beginPath(); c.arc(x + w / 2 + (k - 1) * 92, yy + h / 2, 27 * dot, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); }
    }
    c.globalAlpha = 1;
  },
  /* the question mark itself, running off the edge */
  question(p, _y, _w, t) {
    const { c } = p, sign = p.mirror ? '؟' : '?', s = 820, w = p.width(sign, s, 500, 0), k = spring(t, 0, 0.5), cx = CW - w * 0.4, cy = 440;
    c.save(); c.translate(cx, cy + (p.mirror ? 34 : 0) - 900 * (1 - k)); c.rotate(0.5 * (1 - k)); c.translate(-cx, -cy);
    p.shadow('rgba(70,90,0,.5)', 60, 0, 30);
    p.text(sign, CW - w * 0.86, 722, { size: s, color: p.lin(CW - w, 130, w, 600, 165, ['#4a4f52', '#1b1d1e', INK]) }); p.noShadow(); c.restore();
  },
  /* the same line, typed again and again */
  request(p, y, _w, t) {
    const { c } = p, n = 6, h = 124, line = graphemes(y.facts.request ?? ''), typed = line.slice(0, Math.round(line.length * clamp((t - 0.08) / 0.34))).join('');
    for (let i = n; i >= 0; i--) {
      const f = i / n, w = (CW - PAD * 2) * (1 - f * 0.34), x = (CW - w) / 2, up = i ? spring(t, 0.42 + i * 0.05, 0.62 + i * 0.05) : 1, yy = 640 - (i * 78 - i * i * 1.5) * up;
      if (i && up <= 0) continue;
      c.save(); c.globalAlpha = (1 - f * 0.12) * clamp(up * 2);
      if (i) {
        p.shadow('rgba(40,46,48,.22)', 34, 0, 14); c.beginPath(); c.roundRect(x, yy, w, h, h * 0.3); const v = Math.round(255 - f * 34); c.fillStyle = `rgb(${v},${v},${v})`; c.fill(); p.noShadow();
        const z = 42 * (1 - f * 0.34); p.text(p.clip(y.facts.request ?? '', w - 80, z, 400, -0.02), x + 40 * (1 - f * 0.3), yy + z * 1.12, { size: z, weight: 400, track: -0.02, color: `rgba(10,10,10,${0.5 - f * 0.3})` });
      } else prompt(p, false, x, yy, w, h + 14, typed);
      c.restore();
    }
  },
  /* a switch that was off in January */
  skill(p, _y, _w, t) {
    const { c } = p, on = clamp(spring(t, 0.38, 0.62)), slide = spring(t, 0.34, 0.66), w = 660, h = 348, x = (CW - w) / 2, y = 330, r = h / 2, q = new Path2D(); q.roundRect(x, y, w, h, r);
    c.beginPath(); c.roundRect(x - 26, y - 26, w + 52, h + 52, r + 26); p.shadow('rgba(0,0,0,.7)', 60, 0, 34); c.fillStyle = p.lin(x, y - 26, w, h + 52, 180, ['#5a6063', '#1d2021']); c.fill(); p.noShadow();
    if (on < 1) { c.fillStyle = p.lin(x, y, w, h, 180, ['#0e0f10', '#2b2f31', '#3a3f42']); c.fill(q); }
    c.globalAlpha = on; c.fillStyle = p.lin(x, y, w, h, 180, ['#a9ce00', LIME, '#e4ff5c']); c.fill(q); c.globalAlpha = 1;
    c.save(); c.clip(q); p.shadow('rgba(50,66,0,.75)', 46, 0, 20); c.lineWidth = 30; c.strokeStyle = '#1d2021'; const rim = new Path2D(); rim.roundRect(x - 15, y - 15, w + 30, h + 30, r + 15); c.stroke(rim); p.noShadow(); c.restore();
    const k = r - 20, kx = mix(x + r, x + w - r, slide), ky = y + r;
    p.shadow('rgba(30,40,0,.6)', 50, 0, 26); c.beginPath(); c.arc(kx, ky, k, 0, Math.PI * 2); c.fillStyle = p.lin(kx - k, ky - k, k * 2, k * 2, 170, ['#ffffff', '#e3e7e8', '#bcc3c5']); c.fill(); p.noShadow();
    c.beginPath(); c.arc(kx, ky, k - 24, 0, Math.PI * 2); c.fillStyle = p.lin(kx - k, ky - k, k * 2, k * 2, 170, ['#d3d8da', '#eef0f0', '#ffffff']); c.fill();
    c.globalAlpha = seg(t, 0.55, 0.75); c.fillStyle = INK; c.beginPath(); c.roundRect(x + r - 13, ky - 56, 26, 112, 13); c.fill(); c.globalAlpha = 1;
  },
  /* the type's own mark, cast as a medal */
  persona(p, y, _w, t) {
    const { c } = p, r = 300, cx = CW / 2, cy = 480, k = 0.82 + 0.18 * spring(t, 0, 0.45), m = spring(t, 0.12, 0.6);
    c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-cx, -cy);
    p.shadow('rgba(70,90,0,.5)', 80, 0, 44); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = p.lin(cx - r, cy - r, r * 2, r * 2, 160, ['#4a4f52', '#1b1d1e', INK]); c.fill(); p.noShadow();
    c.beginPath(); c.arc(cx, cy, r - 30, 0, Math.PI * 2); c.fillStyle = p.lin(cx - r, cy - r, r * 2, r * 2, 160, [INK, '#1b1d1e', '#3a3e41']); c.fill();
    const s = 360 * Math.max(0.01, m); p.shadow('rgba(0,0,0,.7)', 30, 0, 16); p.mark(PERSONA_MARK[y.persona!.id], cx - s / 2, cy - s / 2, s, p.lin(cx - s / 2, cy - s / 2, s, s, 165, ['#f3ffb4', LIME, '#b6de00']), 24, 'evenodd'); p.noShadow(); c.restore();
  },
  /* the other side of the persona card: the age, as large as the card */
  age(p, y, _w, t) {
    const n = aiAge(y), now = String(Math.round(mix(Math.max(1, n - 24), n, seg(t, 0.05, 0.8)))), z = p.fit(String(n), CW - PAD * 2, 860, 500, -0.07);
    p.text(now, (CW - p.width(now, z, 500, -0.05)) / 2, CH / 2 + z * 0.37, { size: z, track: -0.05, color: p.lin(0, 260, CW, 700, 170, ['#f3ffb4', LIME, '#b6de00']) });
  },
};

/* What a card says. `now`: the value part of the way, for the ones that count. */
const TEXT: Record<Face, (y: Year, w: Words, t: number) => { label: string; value: string; now?: string }> = {
  theme: (y, _w, t) => ({ label: topTheme(y).name, value: pct(topTheme(y).share), now: pct(Math.max(1, topTheme(y).share * seg(t, 0.12, 0.85))) }),
  thread: (y, w, t) => ({ label: w.longest, value: daysIn(w, y.facts.threadDays!), now: daysIn(w, Math.max(1, Math.round(y.facts.threadDays! * clamp((t - 0.08) / 0.62)))) }),
  question: (y, w) => ({ label: w.best, value: w.quote.replace('{text}', y.facts.question!) }),
  request: (y, w) => ({ label: w.typed, value: y.facts.request! }),
  skill: (y, w) => ({ label: w.skill, value: y.facts.learned! }),
  persona: (y, w) => ({ label: w.age.replace('{age}', String(aiAge(y))), value: w.personas[y.persona!.id] }),
  age: () => ({ label: '', value: '' }),
};
/* when the words of a card arrive */
const SAID: Record<Face, number> = { theme: -1, thread: -1, question: 0.4, request: 0.78, skill: 0.6, persona: 0.35, age: -1 };

/** What a card says, for people who hear the page. */
export const cardText = (y: Year, w: Words, id: CardId) => { const { label, value } = TEXT[id](y, w, 1); return `${label}: ${value}`; };

/** One card on its background. `bare`: the card alone on a transparent canvas, to lay over a photo. */
export function drawCard(canvas: HTMLCanvasElement, year: Year, id: Face, { W = 1080, H = 1350, dark = false, scale = 2, words = EN_WORDS, bare = false, t = 1 }: { W?: number; H?: number; dark?: boolean; scale?: number; words?: Words; bare?: boolean; t?: number } = {}) {
  const p = pen(canvas, W, H, scale, words.rtl), { c } = p, stock = STOCK[id], x = (W - CW) / 2, y = (H - CH) / 2, on = stock === 'ink' ? '#ffffff' : INK, mute = stock === 'ink' ? 'rgba(255,255,255,.66)' : stock === 'lime' ? 'rgba(10,10,10,.72)' : '#555b5d';
  if (!bare) {
    c.fillStyle = dark ? '#09090a' : p.lin(0, 0, W, H, 160, ['#ffffff', '#cfd4d5']); c.fillRect(0, 0, W, H);
    p.glow(W * 0.25, 0, 900, 760, dark ? '120,127,131' : '255,255,255', dark ? 0.5 : 1);
  }
  const card = new Path2D(); card.roundRect(x, y, CW, CH, R);
  p.shadow(dark && !bare ? 'rgba(0,0,0,.9)' : 'rgba(30,34,36,.42)', 70, 0, 36);
  c.fillStyle = stock === 'ink' ? p.lin(x, y, CW, CH, 165, ['#34383a', '#151617', '#0c0d0d']) : stock === 'lime' ? p.lin(x, y, CW, CH, 165, ['#e4ff5c', LIME, '#c6f000']) : p.lin(x, y, CW, CH, 165, ['#f6f7f7', '#dfe3e4', '#cdd2d4']);
  c.fill(card); p.noShadow();
  c.save(); c.clip(card); c.translate(x, y);
  const { label, value, now = value } = TEXT[id](year, words, t), foot = CH - PAD;
  ART[id](p, year, words, t);
  const v = wrap(p, value, CW - PAD * 2, id === 'question' ? 112 : id === 'request' ? 132 : id === 'persona' && words.rtl ? 176 : 220, id === 'question' ? 3 : id === 'persona' ? 1 : 2, 48), base = foot - 78 - (words.rtl ? v.size * 0.14 : 0), step = v.size * 0.98;
  (t < 1 && now !== value ? [now] : v.lines).forEach((l, i, all) => {
    const k = SAID[id] < 0 ? 1 : seg(t, SAID[id] + i * 0.08, SAID[id] + 0.22 + i * 0.05); if (k <= 0 || !l) return;
    c.globalAlpha = k; p.text(l, PAD - v.size * 0.05, base - (all.length - 1 - i) * step + 46 * (1 - k), { size: v.size, track: -0.05, color: on }); c.globalAlpha = 1;
  });
  if (label) p.text(p.clip(label, CW - PAD * 2 - 150, 42, 500, -0.02), PAD, PAD + 42, { size: 42, track: -0.02, color: on });
  p.text(String(year.year), CW - PAD, PAD + 42, { size: 42, weight: 400, track: -0.02, color: mute, align: 'right' });
  p.sign(PAD, foot + 4, mute, words.sign);
  c.restore();
  c.save(); c.clip(card); c.strokeStyle = stock === 'ink' ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.stroke(card); c.restore();
}
