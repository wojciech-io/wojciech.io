// The keyboard on /models/compare/: which keys are down, which one is lit, and where the picture has to slide.
import at from '../data/model-keys.json';

export interface Pressed { maker: string; name: string; lead: boolean }
const SPOTS: Record<string, number[]> = at;
export const spotOf = (maker: string): number[] | undefined => SPOTS[maker];
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** One entry for each key: two models of one maker share it, and it is lit if either of them wins. */
const byKey = (picks: Pressed[]) => [...new Set(picks.map((p) => p.maker))].filter(spotOf).map((maker) => { const own = picks.filter((p) => p.maker === maker); return { maker, names: own.map((p) => p.name), lead: own.some((p) => p.lead) }; });
/** The point of the picture that has to stand in the middle: between the keys that are down. */
export const middle = (picks: Pressed[]): [number, number] => { const s = byKey(picks).map((k) => spotOf(k.maker)!); const mid = (i: number) => +((Math.min(...s.map((p) => p[i])) + Math.max(...s.map((p) => p[i]))) / 2).toFixed(4); return s.length ? [mid(0), mid(1)] : [0.5, 0.48]; };

/** The room with the winner's key lit, the other keys cut from their own pictures on top, and a name over each. */
export function keysHtml(picks: Pressed[]): string {
  const keys = byKey(picks); const lead = keys.find((k) => k.lead) ?? keys[0]; if (!lead) return '';
  const put = (maker: string) => { const [x, y] = spotOf(maker)!; return `--kx:${x};--ky:${y}`; };
  return `<i style="--l:url(/models/keys/light-${lead.maker}.webp);--d:url(/models/keys/dark-${lead.maker}.webp)"></i>`
    + keys.filter((k) => k !== lead).map((k) => `<i class="is-2" style="${put(k.maker)};--l:url(/models/keys/ink-${k.maker}.webp);--d:url(/models/keys/dark-${k.maker}.webp)"></i>`).join('')
    + keys.map((k) => `<p class="m-keys__t${k === lead ? ' is-on' : ''}" style="${put(k.maker)}">${k.names.map((n) => `<b>${esc(n)}</b>`).join('')}</p>`).join('');
}

let turn = 0;
/** Presses other keys: the new pictures fade in over the old ones once the first of them has loaded, and the keyboard slides. */
export function press(root: ParentNode, picks: Pressed[]): void {
  const keys = root.querySelector<HTMLElement>('[data-keys]'); const room = keys?.querySelector<HTMLElement>('[data-keys-in]'); const html = keysHtml(picks); if (!keys || !room || !html || keys.dataset.now === html) return;
  keys.dataset.now = html; const mine = ++turn; const box = document.createElement('div'); box.innerHTML = html;
  const dark = document.documentElement.dataset.theme === 'dark'; const files = [...box.querySelectorAll<HTMLElement>('i')].map((i) => i.style.getPropertyValue(dark ? '--d' : '--l').replace(/^url\(["']?|["']?\)$/g, ''));
  Promise.all(files.map((src) => new Promise<void>((done) => { const pic = new Image(); pic.onload = pic.onerror = () => done(); pic.src = src; }))).then(() => {
    if (mine !== turn) return;
    const [x, y] = middle(picks); keys.style.setProperty('--x', String(x)); keys.style.setProperty('--y', String(y));
    const old = [...room.children]; const now = [...box.children]; room.append(...now); const gone = () => old.forEach((e) => e.remove());
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { gone(); return; }
    old.filter((e) => e.tagName === 'P').forEach((e) => e.remove());
    // `finished` waits for the browser to draw, so where nothing is drawn the old pictures would stay under the new ones for good
    const late = new Promise((done) => { setTimeout(done, 1000); });
    Promise.race([Promise.all(now.map((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }).finished)), late]).then(gone, gone);
  });
}
