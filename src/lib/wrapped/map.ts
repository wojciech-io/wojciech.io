/* Direction A. The year as a map: every theme is a country, its area is its true share, and bigger dots mean harder work. */
import { INK, LIME, pct, pen, seeded, tone, type Pen } from './pen';
import { drawFacts, factsHeight, planFacts } from './objects';
import { topTheme, type Year } from './types';

interface Box { x: number; y: number; w: number; h: number }

function noise(rand: () => number) {
  const p = Array.from({ length: 512 }, () => rand() * 2 - 1);
  const at = (x: number, y: number) => p[(Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) & 511];
  const s = (t: number) => t * t * (3 - 2 * t);
  const one = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  return (x: number, y: number) => one(x, y) * 0.55 + one(x * 2.1 + 9, y * 2.1) * 0.28 + one(x * 4.3, y * 4.3 + 5) * 0.17;
}

const STEPS = 60;
/* Which country every dot belongs to: a power diagram, adjusted until the areas match the shares. */
function countries(year: Year, W: number, H: number, pitch: number, keep: Box[], salt: number) {
  const rand = seeded(year.themes.map((t) => t.name + t.share).join('|') + salt), n = noise(rand), cut = noise(rand);
  const cols = Math.ceil(W / pitch) + 1, rows = Math.ceil(H / pitch) + 1;
  const away = (x: number, y: number) => Math.min(...keep.map((b) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))));
  const cells: { i: number; j: number; x: number; y: number; sx: number; sy: number; z: number }[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = i * pitch, y = j * pitch;
    if (away(x, y) < 14 + 58 * Math.max(0, cut(x / 64 + 11, y / 64) + 0.3)) continue;
    const d = away(x + n(x / 90 + 70, y / 90) * 110, y + n(x / 90, y / 90 + 70) * 110);
    const coast = Math.min(1.15, d / 80) + n(x / 170, y / 170) * 1.15 * Math.min(1, d / 70);
    if (coast < 0.42) continue;
    cells.push({ i, j, x, y, sx: x + cut(x / 120, y / 120) * 74, sy: y + cut(x / 120 + 40, y / 120) * 74, z: -1 });
  }
  const k = year.themes.length, want = year.themes.map((t) => Math.max(5, t.share)), sum = want.reduce((a, b) => a + b, 0);
  const cx = cells.reduce((a, c) => a + c.x, 0) / cells.length, cy = cells.reduce((a, c) => a + c.y, 0) / cells.length;
  const seeds = want.map((_, i) => { const a = i * 2.4 + rand() * 0.8, r = 130 + i * 52; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 1.15, w: 0 }; });
  const unit = (W * H) / 60;
  for (let step = 0; step < STEPS; step++) {
    const acc = seeds.map(() => ({ n: 0, x: 0, y: 0 }));
    for (const c of cells) {
      let best = Infinity, second = Infinity, z = 0;
      for (let s = 0; s < k; s++) { const d = (c.sx - seeds[s].x) ** 2 + (c.sy - seeds[s].y) ** 2 - seeds[s].w; if (d < best) { second = best; best = d; z = s; } else if (d < second) second = d; }
      c.z = second - best < 9500 && step === STEPS - 1 ? -1 : z; acc[z].n++; acc[z].x += c.x; acc[z].y += c.y;
    }
    if (step < STEPS - 1) seeds.forEach((s, i) => { const a = acc[i]; if (a.n && step < STEPS - 18) { s.x += (a.x / a.n - s.x) * 0.35; s.y += (a.y / a.n - s.y) * 0.35; } s.w += (want[i] / sum - a.n / cells.length) * unit * 2.2; });
  }
  return { cells, cols, rows };
}

/* The last maps, so a change of colours or of a fact does not look for the coast again. Kept in memory only. */
const drawn = new Map<string, unknown>();

export function drawMap(canvas: HTMLCanvasElement, year: Year, d: boolean, W: number, H: number, k: number) {
  const p: Pen = pen(canvas, W, H, k), { c } = p, t = tone(d), m = 64, tall = H / W > 1.5;
  c.fillStyle = d ? '#09090a' : p.lin(0, 0, W, H, 170, ['#ffffff', '#e3e6e6']); c.fillRect(0, 0, W, H);
  p.glow(W * 0.62, tall ? 120 : 0, 900, 720, d ? '120,127,131' : '255,255,255', d ? 0.5 : 1);

  const top = tall ? 170 : 76, big = tall ? 178 : 146, lead = big * 0.97;
  const t1 = `My ${year.year}`, t2 = 'with AI', tw = Math.max(p.width(t1, big, 500, -0.055), p.width(t2, big, 500, -0.055));
  const foot = H - (tall ? 130 : 54), plan = planFacts(year.facts, tall, ['question', 'request']), factsY = foot - (tall ? 90 : 84) - factsHeight(plan);
  const pitch = 12;
  const keep: Box[] = [{ x: -400, y: -400, w: 400 + m + tw + 8, h: 400 + top + 46 + lead * 2 - 6 }, { x: 0, y: factsY - 34, w: W, h: H }, { x: m + tw, y: -400, w: W, h: 400 + top + 10 }];
  const first = topTheme(year);
  /* Several coastlines are tried, the one where every name sits well inside its own country wins. Same data, same map. */
  const attempt = (salt: number) => {
    const { cells, cols, rows } = countries(year, W, H, pitch, keep, salt);

    /* A label stands in a clearing: the spot inside the country where it covers the fewest foreign dots. */
    const map = new Int8Array(cols * rows).fill(-2); for (const q of cells) map[q.j * cols + q.i] = q.z;
    const at = (x: number, y: number) => { const i = Math.round(x / pitch), j = Math.round(y / pitch); return i < 0 || j < 0 || i >= cols || j >= rows ? -2 : map[j * cols + i]; };
    const labels = year.themes.map((th, z) => {
      const main = th === first, size = main ? 76 : 44, ns = main ? 150 : 44;
      const words = th.name.split(' '), lines = main || th.name.length < 13 ? [th.name] : [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')].filter(Boolean);
      const icon = main ? 92 : 42, w = Math.max(...lines.map((l) => p.width(l, size, 500, -0.035)), p.width(pct(th.share), ns, 400, -0.04) + icon + (main ? 30 : 20)), h = lines.length * size * 1.02 + ns * 1.0;
      const own = cells.filter((q) => q.z === z); let best = own[0] ?? cells[0], score = -1;
      const mx = own.reduce((a, q) => a + q.x, 0) / (own.length || 1), my = own.reduce((a, q) => a + q.y, 0) / (own.length || 1);
      for (const q of own) {
        if ((q.i + q.j) % 2) continue;
        if (q.x - w / 2 < m * 0.7 || q.x + w / 2 > W - m * 0.7) continue;
        let inside = 0, all = 0;
        for (let a = -w / 2 - 14; a <= w / 2 + 14; a += pitch * 1.5) for (let b = -h / 2 - 14; b <= h / 2 + 14; b += pitch * 1.5) { all++; if (at(q.x + a, q.y + b) === z) inside++; }
        const s = inside / all - Math.hypot(q.x - mx, q.y - my) / 2600;
        if (s > score) { score = s; best = q; }
      }
      return { score: score + 0.35 * Math.min(1, (own.length * pitch * pitch) / (w * h * 2.6)), th, main, size, ns, lines, icon, x: Math.max(m * 0.7, Math.min(W - m * 0.7 - w, best.x - w / 2)), y: Math.min(factsY - 40 - h, Math.max(24, best.y - h / 2)), w, h };
    });
    const clash = labels.reduce((a, l, i) => a + labels.slice(i + 1).filter((o) => l.x < o.x + o.w + 16 && o.x < l.x + l.w + 16 && l.y < o.y + o.h && o.y < l.y + l.h).length + (l.x < keep[0].x + keep[0].w && l.y < keep[0].y + keep[0].h ? 1 : 0), 0);
    return { cells, labels, score: -clash * 2 + Math.min(...labels.map((l) => (l.main ? l.score - 0.25 : l.score))) * 2 + labels.reduce((a, l) => a + l.score, 0) / labels.length };
  };
  const id = JSON.stringify([year.themes, W, H, factsY, Math.round(tw)]);
  let pick = drawn.get(id) as ReturnType<typeof attempt> | undefined;
  if (!pick) {
    pick = attempt(0); for (let i = 1; i < 60; i++) { const next = attempt(i); if (next.score > pick.score) pick = next; }
    if (drawn.size > 7) drawn.delete(drawn.keys().next().value!);
    drawn.set(id, pick);
  }
  const { cells, labels } = pick;

  const radius = [0, 0.2, 0.28, 0.37, 0.46], grey = d ? ['', '#7d8487', '#8b9295', '#b3b9bc', '#f2f4f4'] : ['', '#7d8588', '#6c7376', '#4a5053', '#0f1011'];
  /* the clearing follows the lines of the label, with round corners, so it reads as a lake and not as a box */
  const marks = new Map(year.tools.map((x) => [x.name, x.mark]));
  const runs = labels.flatMap((l) => {
    const top0 = l.y + l.ns * 0.4, n0 = p.width(pct(l.th.share), l.ns, l.main ? 500 : 400, -0.05) + (marks.get(l.th.tool) ? l.icon + (l.main ? 30 : 20) : 0);
    return [{ x: l.x, y: top0, w: n0, r: l.ns * 0.36, main: l.main }, ...l.lines.map((line, i) => ({ x: l.x, y: l.y + l.ns * 0.76 + l.size * (0.7 + i * 1.02), w: p.width(line, l.size, 500, -0.035), r: l.size * 0.42, main: l.main }))];
  });
  const apart = (r: { x: number; y: number; w: number; r: number }, x: number, y: number) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(Math.abs(y - r.y) - r.r * 0.5, 0));
  const free = (x: number, y: number) => runs.every((r) => apart(r, x, y) > r.r * 0.5 + 12);
  const main = year.themes.indexOf(first);
  /* the first country always reaches a little past its own name, so the name never hangs over the border */
  const lake = runs.filter((r) => r.main), near = (x: number, y: number) => Math.min(...lake.map((r) => apart(r, x, y) - r.r * 0.5));
  for (const q of cells) if (q.z !== main && near(q.x, q.y) < 30) q.z = near(q.x, q.y) < 17 ? main : -1;
  if (!d) { /* on paper lime needs a body: the country is filled, the dots are ink */
    c.fillStyle = LIME; c.beginPath(); for (const q of cells) if (q.z === main && runs.every((r) => r.main || apart(r, q.x, q.y) > r.r * 0.5 + 12)) c.roundRect(q.x - pitch * 0.72, q.y - pitch * 0.72, pitch * 1.44, pitch * 1.44, pitch * 0.5); p.shadow('rgba(60,70,20,.28)', 46, 0, 22); c.fill(); p.noShadow();
  }
  year.themes.forEach((th, z) => {
    c.fillStyle = z === main ? (d ? LIME : INK) : grey[th.level]; const r = radius[th.level] * pitch;
    c.beginPath(); for (const q of cells) if (q.z === z && free(q.x, q.y)) { c.moveTo(q.x + r, q.y); c.arc(q.x, q.y, r, 0, Math.PI * 2); } c.fill();
  });
  for (const l of labels) {
    const ink = l.main && d ? LIME : l.main ? INK : t.ink; let y = l.y + l.ns * 0.76;
    p.text(pct(l.th.share), l.x, y, { size: l.ns, weight: l.main ? 500 : 400, track: -0.05, color: ink });
    const mk = marks.get(l.th.tool); if (mk) p.mark(mk, l.x + p.width(pct(l.th.share), l.ns, l.main ? 500 : 400, -0.05) + (l.main ? 30 : 20), y - l.ns * 0.36 - l.icon / 2, l.icon, ink);
    y += l.size * 1.04; for (const line of l.lines) { p.text(line, l.x, y, { size: l.size, track: -0.035, color: ink }); y += l.size * 1.02; }
  }

  p.text(t1, m - 6, top + big * 0.74, { size: big, track: -0.055, color: t.ink });
  p.text(t2, m - 6, top + big * 0.74 + lead, { size: big, track: -0.055, color: t.ink });

  drawFacts(p, d, year.facts, plan, m, factsY, W - m * 2);
  p.sign(m, foot, t.mute);
  let x = W - m; const legend = (s: string) => { x -= p.text(s, x, foot, { size: 30, weight: 400, track: -0.015, color: t.mute, align: 'right' }) + 16; };
  legend('Bigger dots, harder work'); for (const l of [4, 3, 2, 1]) { const r = radius[l] * 17; x -= r; c.fillStyle = t.mute; c.beginPath(); c.arc(x, foot - 10, r, 0, 7); c.fill(); x -= r + 9; }
}
