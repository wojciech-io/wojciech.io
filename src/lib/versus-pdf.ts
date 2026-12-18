// The comparison on one sheet of A4. Loaded only when somebody asks for the PDF.
import { JOB_ICON, MAKER_MARK } from '../data/model-marks';
import { Page, face, type Face, type Rgb } from './pdf';
import { SCALE, SOURCE, day, type Line, type Sheet } from './versus';

const INK: Rgb = [10, 10, 10]; const SOFT: Rgb = [98, 98, 98]; const LIME: Rgb = [210, 255, 0]; const RULE: Rgb = [226, 226, 226]; const KEY: Rgb = [240, 241, 241]; const EDGE: Rgb = [180, 187, 189]; const LIME_EDGE: Rgb = [141, 173, 0];
const LOGO = 'M11.4 26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V26h7.6V39.5a4.6 4.6 0 0 0 9.2 0V11.5h7.6V39.5A12.2 12.2 0 0 1 32 48.348A12.2 12.2 0 0 1 11.4 39.5z';
const [TEXT, HEAD, BOLD] = [0, 1, 2]; const M = 42; const W = 595.28; const H = 841.89; const LABEL = 146;

export const FONT_FILES = [400, 500, 600].map((w) => `/fonts/wojciech-io-${w}.ttf?v=1`);
export const faces = (files: ArrayBuffer[]): Face[] => files.map((f, i) => face(`wojciechio${[400, 500, 600][i]}`, f));

export function pdf(s: Sheet, fonts: Face[], site: string): Promise<Uint8Array<ArrayBuffer>> {
  const p = new Page(W, H, fonts); const wide = W - 2 * M; const col = (wide - LABEL) / s.sides.length; const at = (i: number) => M + LABEL + i * col; const url = `${site}${s.path}`;
  const rule = (y: number, c: Rgb = RULE) => p.box(M, y, wide, 0.75, c);

  p.box(M, M, 24, 24, LIME, 4.5); p.path(LOGO, M, M, 24 / 64, INK);
  p.text('wojciech.io', M + 34, M + 16, { font: BOLD, size: 11, color: INK }); p.link(M, M, 110, 24, site);
  p.text(day, W - M, M + 16, { font: TEXT, size: 9.5, color: SOFT, right: true });

  p.text(s.take, M - 1, 120, { font: HEAD, size: 34, color: INK });
  let y = p.lines(s.why, M, 143, { font: TEXT, size: 11.5, color: SOFT, width: wide - 30, lead: 16.5 }) + 26;

  const most = Math.max(...s.sides.map((x) => x.won));
  s.sides.forEach((x, i) => {
    const on = most > 0 && x.won === most; p.box(at(i), y + 2.6, 38, 38, on ? LIME_EDGE : EDGE, 10); p.box(at(i), y, 38, 38, on ? LIME : KEY, 10); p.path(MAKER_MARK[x.maker] ?? '', at(i) + 10, y + 10, 18 / 24, INK);
    p.text(x.name, at(i), y + 58, { font: BOLD, size: 11.5, color: INK }); p.text(x.line, at(i), y + 71, { font: TEXT, size: 9, color: SOFT });
  });
  y += 84;

  const row = (l: Line, h: number, size: number, icon?: string) => {
    rule(y); const base = y + h / 2; const left = icon ? M + 22 : M;
    if (icon) p.path(icon, M, base - 6.5, 13 / 256, INK);
    p.text(l.label, left, icon ? base + 3.2 : base - 1, { font: BOLD, size: 9.5, color: INK }); if (!icon) p.text(l.note, left, base + 9.5, { font: TEXT, size: 6.9, color: SOFT });
    l.cells.forEach((c, i) => {
      const big = c.big || '–'; const w = p.width(big, HEAD, size); const line = base + size * 0.35;
      if (c.win) p.box(at(i) - 4, line - size * 0.92, w + 8, size * 1.2, LIME, 2.5);
      p.text(big, at(i), line, { font: HEAD, size, color: c.big ? INK : SOFT }); p.text(c.small, at(i) + w + 8, line, { font: TEXT, size: 7.8, color: SOFT });
    });
    y += h;
  };
  s.facts.forEach((l) => row(l, 30, 17)); rule(y, INK); y += 25;
  p.text('Points for each job', M, y, { font: HEAD, size: 14, color: INK }); p.text(`${SCALE} ${s.none}`, M + LABEL, y, { font: TEXT, size: 7.8, color: SOFT }); y += 9;
  s.jobs.forEach((l) => row(l, 22, 13, JOB_ICON[l.id])); rule(y);

  p.text(SOURCE, M, H - 46, { font: TEXT, size: 7.8, color: SOFT });
  const open = 'Open this comparison on wojciech.io'; p.text(open, M, H - 33, { font: BOLD, size: 7.8, color: INK }); p.link(M, H - 42, p.width(open, BOLD, 7.8), 12, url);
  return p.save(`${s.title}: ${s.take}`, 'Wojciech Luszczynski');
}
