/* The objects of the covers as small drawings: one thing each, in white or graphite, with lime on the part that matters.
   Plain SVG text with no imports, so the React pages (obj.tsx) and the Astro pages (Obj.astro) draw the same thing.
   Every colour is a class in keys.css, which is how one drawing works in both themes. There is no text inside: a letter
   here would end up in the translation tables. */
export type ObjName = 'layers' | 'ball' | 'lock' | 'toggle' | 'button' | 'gauge' | 'funnel' | 'receipt' | 'chat' | 'cup' | 'bars' | 'keys' | 'letter' | 'chain';

type U = (k: string) => string;
const slab = (y: number, cls: string, side: string, u: U, k: string) => {
  const d = `M100 ${y - 46}c5 0 9 1 14 4l58 32c8 4 8 11 0 15l-58 32c-9 5-19 5-28 0l-58-32c-8-4-8-11 0-15l58-32c5-3 9-4 14-4z`;
  return `<g filter="${u('f')}"><path d="${d}" transform="translate(0 9)" class="${side}"/><path d="${d}" fill="${u(k)}" class="${cls}"/></g>`;
};
const key = (x: number, y: number, side: string, cls: string, u: U, k: string) => {
  const d = `M${x} ${y - 34}c4 0 7 1 11 3l38 22c7 4 7 10 0 14l-38 22c-7 4-15 4-22 0l-38-22c-7-4-7-10 0-14l38-22c4-2 7-3 11-3z`;
  return `<path d="${d}" transform="translate(0 16)" class="${side}"/><path d="${d}" fill="${u(k)}" class="${cls}"/>`;
};
const TICKS = 34, HOT = 26;
const gauge = () => Array.from({ length: TICKS + 1 }, (_, i) => {
  const a = Math.PI * (1.08 - 1.16 * i / TICKS), r = i === HOT ? 92 : 82;
  const p = (n: number) => `${(100 + n * Math.cos(a)).toFixed(1)} ${(122 - n * Math.sin(a)).toFixed(1)}`;
  return `<path d="M${p(58)}L${p(r)}" class="${i === HOT ? 'o-si' : i < HOT ? 'o-st' : 'o-sq'}"${i < HOT ? ` style="--p:${Math.round(i / HOT * 100)}%"` : ''} stroke-width="4.6"/>`;
}).join('');

const DRAW: Record<ObjName, (u: U) => string> = {
  layers: (u) => slab(138, 'o-el', 'o-ls', u, 'l') + slab(102, 'o-e', 'o-s', u, 'g') + slab(66, 'o-e', 'o-s', u, 'g'),
  ball: (u) => `<circle cx="100" cy="98" r="68" fill="${u('b')}" filter="${u('f')}"/><path d="M74 100l18 18 36-38" class="o-sk" stroke-width="11"/>`,
  lock: (u) => `<path d="M66 100V70a34 34 0 0 1 68 0v30" stroke="${u('g')}" stroke-width="20"/><g filter="${u('f')}"><rect x="38" y="88" width="124" height="92" rx="22" fill="${u('l')}" class="o-el"/></g><circle cx="100" cy="126" r="12" class="o-k"/><rect x="95" y="128" width="10" height="30" rx="5" class="o-k"/>`,
  toggle: (u) => `<rect x="18" y="58" width="164" height="84" rx="42" fill="${u('l')}" class="o-el" filter="${u('f')}"/><circle cx="140" cy="100" r="33" fill="${u('k')}" filter="${u('f')}"/>`,
  button: (u) => `<circle cx="100" cy="102" r="82" fill="${u('g')}" class="o-e" filter="${u('f')}"/><circle cx="100" cy="106" r="62" class="o-ls"/><circle cx="100" cy="98" r="62" fill="${u('b')}"/><rect x="82" y="80" width="36" height="36" rx="7" class="o-k"/>`,
  gauge: () => `${gauge()}<path d="M82 136l18-42 18 42M88.500 122h23" class="o-si" stroke-width="7"/>`,
  funnel: (u) => `<g filter="${u('f')}"><path d="M22 34c0-5 4-8 9-8h138c5 0 9 3 9 8 0 22-26 24-34 44H56c-8-20-34-22-34-44z" fill="${u('g')}" class="o-e"/><path d="M58 84h84c-3 20-16 22-20 40H78c-4-18-17-20-20-40z" fill="${u('l')}"/><path d="M79 130h42c-1 18-8 24-8 44H87c0-20-7-26-8-44z" fill="${u('g')}" class="o-e"/></g>`,
  receipt: (u) => `<g transform="rotate(-6 100 100)"><path d="M42 20h116v152l-11.600 9-11.600-9-11.600 9-11.600-9-11.600 9-11.600-9-11.600 9-11.600-9-11.600 9-11.600-9z" class="o-p" filter="${u('f')}"/><path d="M58 46h38M124 46h18" class="o-sk" stroke-width="7"/><path d="M58 70h28M124 70h18M58 94h34M124 94h18" class="o-sg" stroke-width="7"/><rect x="50" y="116" width="100" height="36" rx="9" fill="${u('l')}"/><path d="M62 134h26M118 134h20" class="o-sk" stroke-width="8"/></g>`,
  chat: (u) => `<path d="M74 26h88a20 20 0 0 1 20 20v38a20 20 0 0 1-20 20H74a20 20 0 0 1-20-20V46a20 20 0 0 1 20-20z" fill="${u('g')}" class="o-e" filter="${u('f')}"/><path d="M76 56h84M76 76h52" class="o-si" stroke-width="7"/><path d="M38 92h62a20 20 0 0 1 20 20v32a20 20 0 0 1-20 20H18v-52a20 20 0 0 1 20-20z" fill="${u('l')}" class="o-el" filter="${u('f')}"/><path d="M50 128l13 13 26-27" class="o-sk" stroke-width="9"/>`,
  cup: (u) => `<circle cx="96" cy="104" r="84" fill="${u('g')}" class="o-e" filter="${u('f')}"/><rect x="138" y="26" width="22" height="54" rx="11" transform="rotate(45 149 53)" class="o-l"/><circle cx="96" cy="104" r="59" fill="${u('b')}" filter="${u('f')}"/><circle cx="96" cy="104" r="47" fill="${u('c')}"/>`,
  bars: (u) => `<g filter="${u('f')}"><path d="M22 172v-44a12 12 0 0 1 12-12h22a12 12 0 0 1 12 12v44z" fill="${u('g')}" class="o-e"/><path d="M76 172V96a12 12 0 0 1 12-12h22a12 12 0 0 1 12 12v76z" fill="${u('g')}" class="o-e"/><path d="M130 172V42a12 12 0 0 1 12-12h24a12 12 0 0 1 12 12v130z" fill="${u('l')}" class="o-el"/></g>`,
  keys: (u) => `<g transform="translate(8 10) scale(.92)"><g filter="${u('f')}">${key(100, 56, 'o-s', 'o-e', u, 'g')}${key(44, 94, 'o-s', 'o-e', u, 'g')}${key(156, 94, 'o-ls', 'o-el', u, 'l')}${key(100, 132, 'o-s', 'o-e', u, 'g')}</g><path d="M158 80l-13 15h12l-3 12 13-15h-12z" class="o-k"/></g>`,
  letter: (u) => `<g filter="${u('f')}"><rect x="16" y="46" width="168" height="116" rx="16" fill="${u('g')}" class="o-e"/></g><path d="M20 56a16 16 0 0 1 12-10h136a16 16 0 0 1 12 10l-68 56a19 19 0 0 1-24 0z" fill="${u('l')}" class="o-el" filter="${u('f')}"/>`,
  chain: (u) => `<g stroke-width="22"><g filter="${u('f')}"><path d="M84 128l-12 12a29 29 0 0 1-41-41l22-22a29 29 0 0 1 38-3" stroke="${u('g')}"/></g><g filter="${u('f')}"><path d="M120 76l12-12a29 29 0 0 1 41 41l-22 22a29 29 0 0 1-38 3" stroke="${u('l')}"/></g></g><path d="M92 40l-6-18M112 36l4-19M98 164l4 19M76 168l-8 17" class="o-si" stroke-width="6"/>`,
};

const stops = (id: string, k: string, tag: string, at: string, list: [string, string][]) => `<${tag} id="${id}${k}" ${at}>${list.map(([c, o]) => `<stop class="${c}" offset="${o}"/>`).join('')}</${tag}>`;
const V = 'x1="0" y1="0" x2="0" y2="1"';

/** The drawing as SVG text. `id` must be new for every one on the page: the gradients are named after it. */
export function objectSvg(name: ObjName, id: string): string {
  const u: U = (k) => `url(#${id}${k})`;
  const all: Record<string, string> = {
    g: stops(id, 'g', 'linearGradient', V, [['o1', '0'], ['o2', '1']]),
    k: stops(id, 'k', 'linearGradient', V, [['o3', '0'], ['o4', '1']]),
    l: stops(id, 'l', 'linearGradient', V, [['o5', '0'], ['o6', '.42'], ['o7', '1']]),
    b: stops(id, 'b', 'radialGradient', 'cx=".34" cy=".2" r=".85"', [['o5', '0'], ['o6', '.42'], ['o7', '1']]),
    c: stops(id, 'c', 'radialGradient', 'cx=".38" cy=".34" r=".6"', [['o8', '0'], ['o9', '1']]),
    f: `<filter id="${id}f" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow class="o-f" dx="0" dy="10" stdDeviation="9"/></filter>`,
  };
  const body = DRAW[name](u);
  const defs = Object.keys(all).filter((k) => body.includes(u(k))).map((k) => all[k]).join('');
  return `<svg class="obj" viewBox="0 0 200 200" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${defs && `<defs>${defs}</defs>`}${body}</svg>`;
}
