/* Direction C. The year by tool: the frame is cut in true proportion and every maker's mark gets a field of its own.
   Words never enter that field. */
import { bubble, caption, gauge, key, prompt } from './objects';
import { INK, LIME, pct, pen } from './pen';
import { shareOf, toolsByShare, type Year } from './types';

export function drawMakers(canvas: HTMLCanvasElement, year: Year, d: boolean, W: number, H: number, k: number) {
  const p = pen(canvas, W, H, k), { c } = p, m = 64, tall = H / W > 1.5, mute = d ? '#a7adb0' : '#555b5d';
  const tools = toolsByShare(year).slice(0, 4), sum = tools.reduce((a, x) => a + x.share, 0), area = tall ? 1140 : 930, foot = H - (tall ? 130 : 54);
  c.fillStyle = d ? '#070708' : p.lin(0, area, W, H - area, 180, ['#ffffff', '#eceeee']); c.fillRect(0, 0, W, H);
  /* the first tool takes the full width, the others share the row under it: every area is the true share */
  const h1 = (area * tools[0].share) / sum, rest = sum - tools[0].share; let x = 0;
  const parts = tools.map((tool, i) => { if (!i) return { tool, x: 0, y: 0, w: W, h: rest ? h1 : area }; const w = (W * tool.share) / rest, q = { tool, x, y: h1, w, h: area - h1 }; x += w; return q; });
  const look = d
    ? [{ bg: ['#e9ff80', LIME, LIME], ink: INK, mark: INK }, { bg: ['#6a7275', '#25282a', '#141617'], ink: '#ffffff', mark: '#ffffff' }, { bg: ['#1f2223', '#0f1011'], ink: '#ffffff', mark: '#ffffff' }, { bg: ['#050505', '#050505'], ink: '#ffffff', mark: '#ffffff' }]
    : [{ bg: ['#f1ffab', LIME, LIME], ink: INK, mark: INK }, { bg: ['#ffffff', '#f4f5f5', '#dfe2e3'], ink: INK, mark: INK }, { bg: ['#d3d8d9', '#bcc2c4'], ink: INK, mark: INK }, { bg: ['#a3aaac', '#949b9e'], ink: INK, mark: INK }];
  const ns = rest ? p.fit('00%', Math.min(...parts.slice(1).map((o) => o.w)) - 72, tall ? 150 : 132, 500, -0.04) : 0;
  parts.forEach((q, i) => {
    const l = look[i], px = q.x + (q.x === 0 ? m : 40);
    c.fillStyle = p.lin(q.x, q.y, q.w, q.h, 155, l.bg); c.fillRect(q.x, q.y, q.w + 1, q.h + 1);
    const place = (x0: number, y0: number, x1: number, y1: number, right: boolean) => { const s = Math.min(x1 - x0, y1 - y0); if (q.tool.mark) p.mark(q.tool.mark, right ? x1 - s : x0, y0 + (y1 - y0 - s) / 2, s, l.mark); };
    if (!i) {
      const big = tall ? 250 : 232, base = q.y + q.h - 52, nw = p.width(pct(q.tool.share), big, 500, -0.04);
      p.text(pct(q.tool.share), px - big * 0.04, base - 66, { size: big, track: -0.04, color: l.ink });
      p.text([q.tool.name, q.tool.model].filter(Boolean).join(' '), px, base, { size: 50, track: -0.035, color: l.ink });
      place(px + nw + 70, q.y + (tall ? 120 : 46), W - m, q.y + q.h - 46, true);
    } else {
      const base = q.y + q.h - 46; p.text(q.tool.name, px, base, { size: 46, track: -0.035, color: l.ink });
      p.text(pct(q.tool.share), px - ns * 0.04, base - 58, { size: ns, track: -0.04, color: l.ink });
      const tw = Math.max(p.width(pct(q.tool.share), ns, 500, -0.04), p.width(q.tool.name, 46, 500, -0.035)), side = q.w - (px - q.x) - tw - 60 - 46, above = base - 58 - ns * 0.74 - 40 - q.y - 46;
      if (side > above) place(q.x + q.w - 46 - side, q.y + 46, q.x + q.w - 46, q.y + q.h - 46, true); else place(px, q.y + 46, q.x + q.w - 46, q.y + 46 + above, q.w > above * 1.8);
    }
  });
  p.text(`My ${year.year} with AI`, m - 2, tall ? 170 : 92, { size: tall ? 66 : 58, track: -0.045, color: INK });

  const f = year.facts, gy = area + (tall ? 54 : 46), gs = tall ? 220 : 204, hard = shareOf(year, (t) => t.level > 2);
  gauge(p, d, m, gy, gs, hard); caption(p, d, 'hard work', m + gs / 2, gy + gs + 44, 'center');
  const bx = m + gs + (tall ? 70 : 56), cap = gy + gs + 44, bw = tall ? W - m - bx : W - m - 164 - 46 - bx;
  if (f.question) { bubble(p, d, bx, gy, bw, gs, f.question); caption(p, d, 'loveliest question', bx, cap); }
  if (!tall && f.learned) key(p, d, W - m, gy + 22, 148, f.learned, cap, 172);
  if (tall) {
    const y2 = cap + 50, cap2 = y2 + 206; if (f.request) { prompt(p, d, m, y2, 620, 146, f.request); caption(p, d, 'favourite request', m, cap2); }
    if (f.learned) key(p, d, W - m - 26, y2, 140, f.learned, cap2, 230);
  }
  p.sign(m, foot, mute);
}
