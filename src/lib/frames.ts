// A film as single pictures drawn on a canvas, so it moves with the scroll. A phone that saves battery refuses to play a
// video on its own; it never refuses this. The file is made by scripts/pack-frames.mjs.
const KEEP = 14;

/** Splits a packed film into its pictures. */
export function unpack(file: ArrayBuffer): Blob[] {
  const view = new DataView(file); const count = view.getUint32(0, true); let at = 4 + count * 4;
  return Array.from({ length: count }, (_, i) => { const size = view.getUint32(4 + i * 4, true); const part = new Blob([file.slice(at, at + size)], { type: 'image/webp' }); at += size; return part; });
}

export class Reel {
  private parts: Blob[] = []; private ready = new Map<number, ImageBitmap>(); private busy = new Set<number>();
  private want = 0; private drawn = -1; private asked?: Promise<void>; private pen: CanvasRenderingContext2D | null;
  constructor(private canvas: HTMLCanvasElement, private url: string) { this.pen = canvas.getContext('2d'); }
  get length() { return this.parts.length; }
  /** Fetches the film once. Until it is there the poster behind the canvas shows. */
  load(): Promise<void> {
    return (this.asked ??= fetch(this.url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => { this.parts = unpack(b); this.show(this.want); }).catch(() => { this.asked = undefined; }));
  }
  /** `part`: how far into the film, from 0 to 1. */
  seek(part: number) { this.want = part; if (this.parts.length) this.show(part); }
  private show(part: number) {
    const i = Math.round(Math.min(1, Math.max(0, part)) * (this.parts.length - 1));
    this.draw(i);
    for (const k of [i, i + 1, i - 1, i + 2, i + 3, i - 2]) if (k >= 0 && k < this.parts.length) void this.decode(k);
  }
  private async decode(i: number) {
    if (this.ready.has(i) || this.busy.has(i)) return;
    this.busy.add(i);
    try {
      this.ready.set(i, await createImageBitmap(this.parts[i]));
      const now = Math.round(Math.min(1, Math.max(0, this.want)) * (this.parts.length - 1)); this.draw(now);
      if (this.ready.size > KEEP) for (const [k, bitmap] of [...this.ready].sort((a, b) => Math.abs(b[0] - now) - Math.abs(a[0] - now)).slice(0, this.ready.size - KEEP)) { bitmap.close(); this.ready.delete(k); }
    } catch { /* a picture that cannot be read leaves the one before it */ } finally { this.busy.delete(i); }
  }
  /* the picture asked for, or the nearest one that is ready */
  private draw(i: number) {
    const near = [...this.ready.keys()].sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0];
    if (near === undefined || near === this.drawn || !this.pen) return;
    const bitmap = this.ready.get(near)!;
    if (this.canvas.width !== bitmap.width || this.canvas.height !== bitmap.height) { this.canvas.width = bitmap.width; this.canvas.height = bitmap.height; }
    this.pen.drawImage(bitmap, 0, 0); this.drawn = near; this.canvas.dataset.frame = String(near);
  }
}
