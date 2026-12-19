/* Direction B. The year as layers: thickness is the true share, and the lower the layer, the harder the work. */
import { INK, LIME, pct, pen, tone } from './pen';
import { bubble, caption, key, prompt, thread } from './objects';
import { topTheme, type Year } from './types';

export function drawLayers(canvas: HTMLCanvasElement, year: Year, d: boolean, W: number, H: number, k: number) {
  const p = pen(canvas, W, H, k), { c } = p, t = tone(d), m = 64, tall = H / W > 1.5;
  c.fillStyle = d ? '#09090a' : p.lin(0, 0, W, H, 160, ['#ffffff', '#d9dddd']); c.fillRect(0, 0, W, H);
  p.glow(W * 0.2, 0, 900, 760, d ? '120,127,131' : '255,255,255', d ? 0.55 : 1);

  const top = tall ? 170 : 74, title = 'My year with AI', big = p.fit(title, W - m * 2, 160, 500, -0.055);
  p.text(title, m - 5, top + big * 0.74, { size: big, track: -0.055, color: t.ink });
  const sub = top + big * 0.74 + 60;
  p.text('The deeper the layer, the harder the work', m, sub, { size: 34, weight: 400, track: -0.02, color: t.mute });

  const foot = H - (tall ? 130 : 54), factsY = tall ? 1214 : 1028;
  const rows = year.themes.slice().sort((a, b) => a.level - b.level || a.share - b.share), first = topTheme(year), sum = rows.reduce((a, r) => a + r.share, 0);
  const half = tall ? 440 : 430, rise = half * (tall ? 0.42 : 0.36), gap = tall ? 40 : 30, cx = tall ? 236 : 226, side = half / 0.5, a = 0.5, b = rise / side, r = side * 0.13;
  const y0 = sub + (tall ? 60 : 24) + rise, room = factsY - (tall ? 70 : 52) - rise - y0, solid = room - gap * (rows.length - 1), xl = cx - a * (side - 0.586 * r), xr = cx + a * (side - 0.586 * r);
  const plate = (y: number) => { const q = new Path2D(), f = new Path2D(); f.roundRect(0, 0, side, side, r); q.addPath(f, new DOMMatrix([a, b, -a, b, cx, y - rise])); return q; };

  const ys: { y: number; th: number }[] = []; let y = y0;
  for (const row of rows) { const th = (solid * row.share) / sum; ys.push({ y, th }); y += th + gap; }
  const faces = d
    ? [['#4a4f52', '#2a2d2f', '#5a6063', '#191b1c'], ['#3b3f42', '#1f2123']]
    : [['#c3c8ca', '#e9ebeb', '#ffffff', '#aab0b3'], ['#ffffff', '#eceeee']];
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i], { y: yy, th } = ys[i], on = row === first;
    /* the shadow this layer throws on the one below */
    p.shadow(d ? 'rgba(0,0,0,.85)' : 'rgba(40,46,48,.34)', 40, 0, 26);
    const body = plate(yy + th); body.rect(xl, yy, xr - xl, th);
    const side4 = on ? ['#a9ce00', '#c4ef00', '#e6ff66', '#8fae00'] : faces[0];
    const g = c.createLinearGradient(xl, 0, xr, 0); g.addColorStop(0, side4[0]); g.addColorStop(0.44, side4[1]); g.addColorStop(0.5, side4[2]); g.addColorStop(0.56, side4[3]); g.addColorStop(1, side4[0]);
    c.fillStyle = g; c.fill(body); p.noShadow();
    const face = plate(yy); c.fillStyle = on ? p.lin(xl, yy - rise, xr - xl, rise * 2, 180, ['#efff9e', LIME]) : p.lin(xl, yy - rise, xr - xl, rise * 2, 200, faces[1]); c.fill(face);
    c.save(); c.clip(face); c.strokeStyle = `rgba(255,255,255,${on ? 0.95 : d ? 0.34 : 1})`; c.lineWidth = 3; c.stroke(face); c.restore();
  }
  /* the year, printed on the top face */
  const ys0 = side * 0.36; c.save(); c.transform(a, b, -a, b, cx, ys[0].y - rise); c.rotate(-Math.PI / 2); c.translate(-side, 0);
  p.text(String(year.year), side / 2, side / 2 + ys0 * 0.36, { size: ys0, track: -0.06, color: d ? 'rgba(255,255,255,.92)' : INK, align: 'center' }); c.restore();
  /* each layer carries the mark of its tool on the front face; the words stay outside, on a thin line */
  const marks = new Map(year.tools.map((x) => [x.name, x.mark]));
  rows.forEach((row, i) => {
    const mk = marks.get(row.tool), { y: yy, th } = ys[i], s = Math.min(Math.max(th * 0.8, 20), 84); if (!mk || th < 12) return;
    c.save(); c.transform(1, -b / a, 0, 1, cx + half * 0.3, yy + rise - half * 0.3 * (b / a) + th / 2); p.mark(mk, -s / 2, -s / 2, s, row === first || !d ? INK : '#ffffff'); c.restore();
  });
  const lx = xr + 70, y1 = sub + (tall ? 96 : 66), step = (factsY - (tall ? 130 : 96) - y1) / rows.length, ns = 60;
  rows.forEach((row, i) => {
    const { y: yy, th } = ys[i], at = yy + th / 2, ly = y1 + step * (i + 0.5);
    c.strokeStyle = d ? 'rgba(255,255,255,.34)' : 'rgba(10,10,10,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xr - 4, at); c.lineTo(xr + 20, at); c.lineTo(lx - 30, ly - 8); c.lineTo(lx - 14, ly - 8); c.stroke();
    p.text(pct(row.share), lx - 2, ly + 10, { size: ns, track: -0.05, color: t.ink });
    const size = p.fit(row.name, W - 44 - lx, 36, 400, -0.025, 28); p.text(p.clip(row.name, W - 44 - lx, size, 400, -0.025), lx, ly + 52, { size, weight: 400, track: -0.025, color: row === first ? t.ink : t.mute });
  });

  const f = year.facts, ph = tall ? 146 : 140, cap = factsY + ph + 60, pw = tall ? 620 : 560;
  if (f.request) { prompt(p, d, m, factsY, pw, ph, f.request); caption(p, d, 'favourite request', m, cap); }
  if (f.learned) key(p, d, W - m - (tall ? 26 : 0), factsY, ph - 2, f.learned, cap, tall ? 230 : 160);
  if (!tall && f.threadDays) thread(p, d, m + pw + 38, factsY - 6, 156, f.threadDays, cap);
  if (tall) {
    const y2 = cap + 50, cap2 = y2 + 240;
    if (f.question) { bubble(p, d, m, y2, pw, 192, f.question); caption(p, d, 'loveliest question', m, cap2); }
    if (f.threadDays) thread(p, d, W - m - 218, y2, 192, f.threadDays, cap2);
  }
  p.sign(m, foot, t.mute);
}
