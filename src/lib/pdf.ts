// A small PDF writer: one page, text in our own typeface, boxes, SVG paths and links. Enough for the comparison of models,
// so the site needs no PDF library. Everything is measured in points from the top left corner.

export type Rgb = [number, number, number];
export interface Face { id: string; data: Uint8Array; widths: number[]; box: number[]; up: number; down: number; cap: number }

/** The places of the Windows alphabet that are not the same as in Unicode. */
const WIN: Record<string, number> = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96 };
const code = (c: string) => { const n = WIN[c] ?? c.charCodeAt(0); return n < 256 ? n : 0x3f; };
const n = (x: number) => String(Math.round(x * 1000) / 1000);

/** Reads what the PDF needs to know of a TrueType file: how wide each letter is and how tall the lines are. */
export function face(id: string, file: ArrayBuffer): Face {
  const v = new DataView(file); const at: Record<string, number> = {};
  for (let i = 0, p = 12; i < v.getUint16(4); i++, p += 16) at[String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3))] = v.getUint32(p + 8);
  const k = 1000 / v.getUint16(at.head + 18); const of = (p: number) => Math.round(v.getInt16(p) * k);
  const long = v.getUint16(at.hhea + 34); const glyph = cmap(v, at.cmap);
  const back = Object.fromEntries(Object.entries(WIN).map(([c, x]) => [x, c.charCodeAt(0)]));
  const widths = Array.from({ length: 224 }, (_, i) => { const g = Math.min(glyph(back[i + 32] ?? i + 32), long - 1); return Math.round(v.getUint16(at.hmtx + g * 4) * k); });
  return { id, data: new Uint8Array(file), widths, box: [36, 38, 40, 42].map((o) => of(at.head + o)), up: of(at.hhea + 4), down: of(at.hhea + 6), cap: 700 };
}

function cmap(v: DataView, start: number): (c: number) => number {
  let t = 0; for (let i = 0; i < v.getUint16(start + 2); i++) { const p = start + 4 + i * 8; const o = start + v.getUint32(p + 4); if (v.getUint16(o) === 4) t = o; }
  if (!t) throw new Error('The font has no table for the basic letters.');
  const seg = v.getUint16(t + 6); const ends = t + 14; const starts = ends + seg + 2; const delta = starts + seg; const range = delta + seg;
  return (c) => {
    for (let i = 0; i < seg; i += 2) {
      if (c > v.getUint16(ends + i)) continue; if (c < v.getUint16(starts + i)) return 0;
      const r = v.getUint16(range + i); if (!r) return (c + v.getUint16(delta + i)) & 0xffff;
      const g = v.getUint16(range + i + r + (c - v.getUint16(starts + i)) * 2); return g ? (g + v.getUint16(delta + i)) & 0xffff : 0;
    }
    return 0;
  };
}

/** An SVG path as PDF lines and curves. The marks of the makers use every command there is. */
export function curves(d: string): string {
  const out: string[] = []; let i = 0; let x = 0; let y = 0; let sx = 0; let sy = 0; let px = 0; let py = 0; let last = ''; let cmd = '';
  const skip = () => { while (i < d.length && /[\s,]/.test(d[i])) i++; };
  const num = () => { skip(); const m = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(d.slice(i, i + 40)); if (!m) throw new Error(`Path stops at ${i}.`); i += m[0].length; return Number(m[0]); };
  const flag = () => { skip(); return d[i++] === '1'; };
  const line = (a: number, b: number) => { x = a; y = b; out.push(`${n(x)} ${n(y)} l`); };
  const curve = (a: number, b: number, c: number, e: number, f: number, g: number) => { out.push(`${[a, b, c, e, f, g].map(n).join(' ')} c`); x = f; y = g; };
  const quad = (a: number, b: number, f: number, g: number) => { curve(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, f + (a - f) * 2 / 3, g + (b - g) * 2 / 3, f, g); px = a; py = b; };
  for (skip(); i < d.length; skip()) {
    if (/[a-z]/i.test(d[i])) cmd = d[i++]; else if (cmd === 'M') cmd = 'L'; else if (cmd === 'm') cmd = 'l';
    const c = cmd.toUpperCase(); const r = cmd !== c; const ox = r ? x : 0; const oy = r ? y : 0;
    if (c === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; out.push(`${n(x)} ${n(y)} m`); }
    else if (c === 'L') line(ox + num(), oy + num());
    else if (c === 'H') line(ox + num(), y);
    else if (c === 'V') line(x, oy + num());
    else if (c === 'Z') { out.push('h'); x = sx; y = sy; }
    else if (c === 'C' || c === 'S') {
      const own = c === 'C'; const a = own ? ox + num() : /[CS]/.test(last) ? 2 * x - px : x; const b = own ? oy + num() : /[CS]/.test(last) ? 2 * y - py : y;
      const e = ox + num(); const f = oy + num(); curve(a, b, e, f, ox + num(), oy + num()); px = e; py = f;
    } else if (c === 'Q' || c === 'T') {
      const own = c === 'Q'; const a = own ? ox + num() : /[QT]/.test(last) ? 2 * x - px : x; const b = own ? oy + num() : /[QT]/.test(last) ? 2 * y - py : y; quad(a, b, ox + num(), oy + num());
    } else if (c === 'A') arc(x, y, num(), num(), num(), flag(), flag(), ox + num(), oy + num()).forEach((s) => curve(...s));
    else throw new Error(`Path command ${cmd} is not known.`);
    last = c;
  }
  return out.join('\n');
}

/** A part of an ellipse as curves of 90 degrees at most (the formulas of the SVG standard, F.6.5). */
function arc(x1: number, y1: number, rx0: number, ry0: number, turn: number, big: boolean, sweep: boolean, x2: number, y2: number): [number, number, number, number, number, number][] {
  let rx = Math.abs(rx0); let ry = Math.abs(ry0); if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]]; if (x1 === x2 && y1 === y2) return [];
  const f = turn * Math.PI / 180; const cos = Math.cos(f); const sin = Math.sin(f); const dx = (x1 - x2) / 2; const dy = (y1 - y2) / 2;
  const a = cos * dx + sin * dy; const b = cos * dy - sin * dx; const l = (a / rx) ** 2 + (b / ry) ** 2; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const low = (rx * b) ** 2 + (ry * a) ** 2; const k = (big === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - low) / low)); const ca = k * rx * b / ry; const cb = -k * ry * a / rx;
  const cx = cos * ca - sin * cb + (x1 + x2) / 2; const cy = sin * ca + cos * cb + (y1 + y2) / 2; const from = Math.atan2((b - cb) / ry, (a - ca) / rx); let all = Math.atan2((-b - cb) / ry, (-a - ca) / rx) - from;
  if (sweep && all < 0) all += 2 * Math.PI; if (!sweep && all > 0) all -= 2 * Math.PI;
  const parts = Math.max(1, Math.ceil(Math.abs(all) / (Math.PI / 2) - 1e-9)); const step = all / parts; const t = 4 / 3 * Math.tan(step / 4);
  const on = (u: number, v: number): [number, number] => [cx + cos * rx * u - sin * ry * v, cy + sin * rx * u + cos * ry * v];
  return Array.from({ length: parts }, (_, i) => { const p = from + i * step; const q = p + step; return [...on(Math.cos(p) - t * Math.sin(p), Math.sin(p) + t * Math.cos(p)), ...on(Math.cos(q) + t * Math.sin(q), Math.sin(q) - t * Math.cos(q)), ...on(Math.cos(q), Math.sin(q))]; });
}

export class Page {
  private out: string[] = []; private links: string[] = [];
  constructor(readonly w: number, readonly h: number, private faces: Face[]) {}
  private paint(c: Rgb) { return `${c.map((x) => n(x / 255)).join(' ')} rg`; }
  width(t: string, font: number, size: number) { return [...t].reduce((a, c) => a + this.faces[font].widths[code(c) - 32], 0) * size / 1000; }
  /** One line of text. `y` is the line the letters stand on. */
  text(t: string, x: number, y: number, o: { font: number; size: number; color: Rgb; right?: boolean }) {
    const at = o.right ? x - this.width(t, o.font, o.size) : x; const hex = [...t].map((c) => code(c).toString(16).padStart(2, '0')).join('');
    this.out.push(`BT ${this.paint(o.color)} /F${o.font} ${n(o.size)} Tf ${n(at)} ${n(this.h - y)} Td <${hex}> Tj ET`);
  }
  /** Text over several lines. Gives back where the last line stands. */
  lines(t: string, x: number, y: number, o: { font: number; size: number; color: Rgb; width: number; lead: number }): number {
    const rows = ['']; for (const w of t.split(' ')) { const next = rows.at(-1) ? `${rows.at(-1)} ${w}` : w; if (rows.at(-1) && this.width(next, o.font, o.size) > o.width) rows.push(w); else rows[rows.length - 1] = next; }
    rows.forEach((r, i) => this.text(r, x, y + i * o.lead, o)); return y + (rows.length - 1) * o.lead;
  }
  box(x: number, y: number, w: number, h: number, color: Rgb, r = 0) {
    this.path(r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${x} ${y}h${w}v${h}h${-w}z`, 0, 0, 1, color);
  }
  path(d: string, x: number, y: number, scale: number, color: Rgb) { this.out.push(`q ${n(scale)} 0 0 ${n(-scale)} ${n(x)} ${n(this.h - y)} cm ${this.paint(color)}\n${curves(d)}\nf Q`); }
  link(x: number, y: number, w: number, h: number, url: string) { this.links.push(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${n(x)} ${n(this.h - y - h)} ${n(x + w)} ${n(this.h - y)}] /A << /S /URI /URI (${url.replace(/[\\()]/g, '\\$&')}) >> >>`); }

  async save(title: string, author: string): Promise<Uint8Array<ArrayBuffer>> {
    const enc = new TextEncoder(); const parts: Uint8Array[] = []; const starts: number[] = []; let size = 0;
    const put = (b: string | Uint8Array) => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); size += u.length; };
    const object = (id: number, body: string, data?: Uint8Array) => { starts[id] = size; put(`${id} 0 obj\n${body}\n`); if (data) { put('stream\n'); put(data); put('\nendstream\n'); } put('endobj\n'); };
    const words = (s: string) => `<FEFF${[...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('')}>`;
    put('%PDF-1.7\n'); put(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
    const first = 6; const fonts = this.faces.map((_, i) => `/F${i} ${first + i * 3} 0 R`).join(' ');
    object(1, `<< /Type /Catalog /Pages 2 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> >>`);
    object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(this.w)} ${n(this.h)}] /Resources << /Font << ${fonts} >> >> /Contents 4 0 R /Annots [${this.links.join(' ')}] >>`);
    const content = await deflate(enc.encode(this.out.join('\n'))); object(4, `<< /Length ${content.length} /Filter /FlateDecode >>`, content);
    object(5, `<< /Title ${words(title)} /Author ${words(author)} >>`);
    for (const [i, f] of this.faces.entries()) {
      const id = first + i * 3; const file = await deflate(f.data); const name = `WOJIO${String.fromCharCode(65 + i)}+${f.id}`;
      object(id, `<< /Type /Font /Subtype /TrueType /BaseFont /${name} /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 255 /Widths [${f.widths.join(' ')}] /FontDescriptor ${id + 1} 0 R >>`);
      object(id + 1, `<< /Type /FontDescriptor /FontName /${name} /Flags 32 /FontBBox [${f.box.join(' ')}] /ItalicAngle 0 /Ascent ${f.up} /Descent ${f.down} /CapHeight ${f.cap} /StemV 80 /FontFile2 ${id + 2} 0 R >>`);
      object(id + 2, `<< /Length ${file.length} /Length1 ${f.data.length} /Filter /FlateDecode >>`, file);
    }
    const table = size; put(`xref\n0 ${starts.length}\n0000000000 65535 f \n${starts.slice(1).map((s) => `${String(s).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${starts.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${table}\n%%EOF\n`);
    const all = new Uint8Array(size); let p = 0; for (const x of parts) { all.set(x, p); p += x.length; } return all;
  }
}

async function deflate(data: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([new Uint8Array(data)]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
}
