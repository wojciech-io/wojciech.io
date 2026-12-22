/* The year as a set of cards: one fact, one object, one card. Every card has its own object, so a set never looks like one card with the words changed.
   A card says only what the answer says. There is no rarity and no rank, because nothing is collected and nobody is compared. */
import { INK, LIME, pct, pen, type Pen } from './pen';
import { graphemes } from './answer';
import { prompt } from './objects';
import { PERSONA_MARK, aiAge } from './persona';
import { topTheme, type Year } from './types';
import { EN_WORDS, daysIn, type Words } from './words';

export const CARDS = ['theme', 'thread', 'question', 'request', 'skill', 'persona'] as const;
export type CardId = (typeof CARDS)[number];
type Stock = 'ink' | 'lime' | 'silver';
const STOCK: Record<CardId, Stock> = { theme: 'silver', thread: 'ink', question: 'lime', request: 'silver', skill: 'ink', persona: 'lime' };
const CW = 864, CH = 1200, R = 52, PAD = 60;

/** The cards this answer can fill, in the order of the set. */
export const cardsOf = (y: Year): CardId[] => CARDS.filter((id) => ({
  theme: y.themes.length > 0, thread: !!y.facts.threadDays, question: !!y.facts.question, request: !!y.facts.request, skill: !!y.facts.learned, persona: !!y.persona,
})[id]);

/* Words broken into lines that fit, largest size first. */
function wrap(p: Pen, s: string, max: number, size: number, lines: number, min: number) {
  const dense = /[\u3000-\u30ff\u3400-\u9fff]/.test(s) && !/\s/.test(s.trim()), bits = dense ? graphemes(s) : s.trim().replace(/(^|\s)(\p{L})\s+/gu, '$1$2\u00a0').split(/[^\S\u00a0]+/), glue = dense ? '' : ' ';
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

const ART: Record<CardId, (p: Pen, y: Year, w: Words) => void> = {
  /* a hundred keys, the part of the year pressed in lime */
  theme(p, y) {
    const n = Math.max(1, Math.min(100, Math.round(topTheme(y).share))), gap = 12, s = (CW - PAD * 2 - gap * 9) / 10, h = s * 0.86;
    for (let i = 99; i >= 0; i--) {
      const row = Math.floor(i / 10), col = i % 10, on = (9 - row) * 10 + col < n, x = PAD + col * (s + gap), yy = 160 + row * (h + gap);
      if (on) key(p, x, yy, s, h, 14, '#eaff80', LIME, '#9dbd00', 7); else key(p, x, yy, s, h, 14, '#ffffff', '#eef0f0', '#bcc2c4', 7);
    }
  },
  /* one chat window for every day it went on */
  thread(p, y) {
    const { c } = p, n = Math.max(1, Math.min(14, y.facts.threadDays ?? 1)), w = 560, h = 330, span = CW - PAD * 2 - w, rise = 290;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 1 : i / (n - 1), x = PAD + 0 + span * t, yy = 160 + rise * t, last = i === n - 1;
      p.shadow('rgba(0,0,0,.6)', 40, -8, 12);
      const g = 34 + 60 * t, a = `rgb(${g + 18},${g + 22},${g + 25})`, b = `rgb(${g * 0.6},${g * 0.64},${g * 0.67})`;
      const q = new Path2D(); q.roundRect(x, yy, w, h, 46);
      const paint = last ? p.lin(x, yy, w, h, 165, ['#efff9e', LIME]) : p.lin(x, yy, w, h, 180, [a, b]);
      c.fillStyle = paint; c.fill(q); p.noShadow();
      if (last) { c.fillStyle = LIME; c.beginPath(); c.moveTo(x + 64, yy + h - 1); c.lineTo(x + 64, yy + h + 50); c.quadraticCurveTo(x + 66, yy + h + 68, x + 82, yy + h + 56); c.lineTo(x + 150, yy + h - 1); c.closePath(); c.fill(); }
      if (!last) { c.save(); c.clip(q); c.strokeStyle = `rgba(255,255,255,${0.14 + 0.24 * t})`; c.lineWidth = 3; c.stroke(q); c.restore(); }
      else for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + w / 2 + (k - 1) * 92, yy + h / 2, 27, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); }
    }
  },
  /* the question mark itself, running off the edge */
  question(p) {
    const s = 820, w = p.width('?', s, 500, 0);
    p.shadow('rgba(70,90,0,.5)', 60, 0, 30);
    p.text('?', CW - w * 0.86, 722, { size: s, color: p.lin(CW - w, 130, w, 600, 165, ['#4a4f52', '#1b1d1e', INK]) }); p.noShadow();
  },
  /* the same line, typed again and again */
  request(p, y) {
    const { c } = p, n = 6, h = 124;
    for (let i = n; i >= 0; i--) {
      const f = i / n, w = (CW - PAD * 2) * (1 - f * 0.34), x = (CW - w) / 2, yy = 640 - i * 78 + i * i * 1.5;
      c.save(); c.globalAlpha = 1 - f * 0.12;
      if (i) {
        p.shadow('rgba(40,46,48,.22)', 34, 0, 14); c.beginPath(); c.roundRect(x, yy, w, h, h * 0.3); const v = Math.round(255 - f * 34); c.fillStyle = `rgb(${v},${v},${v})`; c.fill(); p.noShadow();
        const z = 42 * (1 - f * 0.34); p.text(p.clip(y.facts.request ?? '', w - 80, z, 400, -0.02), x + 40 * (1 - f * 0.3), yy + z * 1.12, { size: z, weight: 400, track: -0.02, color: `rgba(10,10,10,${0.5 - f * 0.3})` });
      } else prompt(p, false, x, yy, w, h + 14, y.facts.request ?? '');
      c.restore();
    }
  },
  /* a switch that was off in January */
  skill(p) {
    const { c } = p, w = 660, h = 348, x = (CW - w) / 2, y = 330, r = h / 2, q = new Path2D(); q.roundRect(x, y, w, h, r);
    c.beginPath(); c.roundRect(x - 26, y - 26, w + 52, h + 52, r + 26); p.shadow('rgba(0,0,0,.7)', 60, 0, 34); c.fillStyle = p.lin(x, y - 26, w, h + 52, 180, ['#5a6063', '#1d2021']); c.fill(); p.noShadow();
    c.fillStyle = p.lin(x, y, w, h, 180, ['#a9ce00', LIME, '#e4ff5c']); c.fill(q);
    c.save(); c.clip(q); p.shadow('rgba(50,66,0,.75)', 46, 0, 20); c.lineWidth = 30; c.strokeStyle = '#1d2021'; const rim = new Path2D(); rim.roundRect(x - 15, y - 15, w + 30, h + 30, r + 15); c.stroke(rim); p.noShadow(); c.restore();
    const k = r - 20, kx = x + w - r, ky = y + r;
    p.shadow('rgba(30,40,0,.6)', 50, 0, 26); c.beginPath(); c.arc(kx, ky, k, 0, Math.PI * 2); c.fillStyle = p.lin(kx - k, ky - k, k * 2, k * 2, 170, ['#ffffff', '#e3e7e8', '#bcc3c5']); c.fill(); p.noShadow();
    c.beginPath(); c.arc(kx, ky, k - 24, 0, Math.PI * 2); c.fillStyle = p.lin(kx - k, ky - k, k * 2, k * 2, 170, ['#d3d8da', '#eef0f0', '#ffffff']); c.fill();
    c.fillStyle = INK; c.beginPath(); c.roundRect(x + r - 13, ky - 56, 26, 112, 13); c.fill();
  },
  /* the type's own mark, cast as a medal */
  persona(p, y) {
    const { c } = p, r = 300, cx = CW / 2, cy = 480;
    p.shadow('rgba(70,90,0,.5)', 80, 0, 44); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = p.lin(cx - r, cy - r, r * 2, r * 2, 160, ['#4a4f52', '#1b1d1e', INK]); c.fill(); p.noShadow();
    c.beginPath(); c.arc(cx, cy, r - 30, 0, Math.PI * 2); c.fillStyle = p.lin(cx - r, cy - r, r * 2, r * 2, 160, [INK, '#1b1d1e', '#3a3e41']); c.fill();
    const s = 360; p.shadow('rgba(0,0,0,.7)', 30, 0, 16); p.mark(PERSONA_MARK[y.persona!.id], cx - s / 2, cy - s / 2, s, p.lin(cx - s / 2, cy - s / 2, s, s, 165, ['#f3ffb4', LIME, '#b6de00']), 24, 'evenodd'); p.noShadow();
  },
};

const TEXT: Record<CardId, (y: Year, w: Words) => { label: string; value: string; more?: string }> = {
  theme: (y) => ({ label: topTheme(y).name, value: pct(topTheme(y).share) }),
  thread: (y, w) => ({ label: w.longest, value: daysIn(w, y.facts.threadDays!) }),
  question: (y, w) => ({ label: w.best, value: w.quote.replace('{text}', y.facts.question!) }),
  request: (y, w) => ({ label: w.typed, value: y.facts.request! }),
  skill: (y, w) => ({ label: w.skill, value: y.facts.learned! }),
  persona: (y, w) => ({ label: w.age.replace('{age}', String(aiAge(y))), value: w.personas[y.persona!.id] }),
};

/** One card on its background. `bare`: the card alone on a transparent canvas, to lay over a photo. */
export function drawCard(canvas: HTMLCanvasElement, year: Year, id: CardId, { W = 1080, H = 1350, dark = false, scale = 2, words = EN_WORDS, bare = false }: { W?: number; H?: number; dark?: boolean; scale?: number; words?: Words; bare?: boolean } = {}) {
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
  const { label, value } = TEXT[id](year, words), foot = CH - PAD;
  ART[id](p, year, words);
  const v = wrap(p, value, CW - PAD * 2, id === 'question' ? 112 : id === 'request' ? 132 : 220, id === 'question' ? 3 : 2, 48), base = foot - 78, step = v.size * 0.98;
  v.lines.forEach((l, i) => p.text(l, PAD - v.size * 0.05, base - (v.lines.length - 1 - i) * step, { size: v.size, track: -0.05, color: on }));
  p.text(p.clip(label, CW - PAD * 2 - 150, 42, 500, -0.02), PAD, PAD + 42, { size: 42, track: -0.02, color: on });
  p.text(String(year.year), CW - PAD, PAD + 42, { size: 42, weight: 400, track: -0.02, color: mute, align: 'right' });
  p.sign(PAD, foot + 4, mute, words.sign);
  c.restore();
  c.save(); c.clip(card); c.strokeStyle = stock === 'ink' ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.stroke(card); c.restore();
}
