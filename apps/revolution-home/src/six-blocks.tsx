/* The opening of Solutions: six blocks, one for each problem, and one of them broken. The picture is a render
   (scripts/render-broken-blocks.py) and the names are text on it, so they work in every language and each block is a link to its page.
   One round breaks the blocks one after another; pointing at a block, or tabbing to it, breaks that one and ends the round.
   The wide layers load one block ahead. A phone gets one still picture. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { SOLUTIONS } from './data/solutions';

/** The heights of the front faces in the render, of 7.2 on a wide screen and of 4.6 on a phone. */
const H = [5.62, 4.9, 4.22, 3.55, 2.9, 2.32], HM = [3.55, 3.18, 2.84, 2.52, 2.22, 1.96];
const FIRST = 1, LAST = 5, BACK = 340, TURN = 3400;
type Layer = 'rest' | 'base' | 'piece';
const src = (n: number, l: Layer, s = '') => `/revolution/h/solutions/block-${n + 1}-${l}${s}.webp`;
const set = (n: number, l: Layer) => `${src(n, l, '-820')} 820w, ${src(n, l)} 1640w`;
const SIZES = '(min-width: 1440px) 820px, 57vw';
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const top = (h: number, of: number) => pct(1 - h / of);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => matchMedia('(min-width: 900px)').matches;

const load = (n: number) => Promise.all((['rest', 'base', 'piece'] as const).map((l) => {
  const i = new Image(); i.sizes = SIZES; i.srcset = set(n, l); i.src = src(n, l); return i.decode().catch(() => {});
}));

/** Where the piece comes from: its place in the block, seen from where the render left it. The last one leans the other way. */
function flight(n: number): CSSProperties {
  const l = n === LAST, bw = 127.5 / 820, x = (55 / 820) + bw * (n + .5 + (l ? -.02 : .72)), y = (7.2 - H[n] - 1.275 * (l ? .45 : .12)) / 7.2;
  return { transformOrigin: `${pct(x)} ${pct(y)}`, ['--dx' as string]: pct(bw * (l ? .08 : -.62)), ['--dy' as string]: pct(1.275 / 7.2 * (l ? .95 : .62)), ['--ro' as string]: l ? '20deg' : '-20deg' };
}

export function SixBlocks({ q }: { q: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(FIRST);
  const [step, setStep] = useState<'' | 'is-moved' | 'is-back'>('');
  const now = useRef(FIRST), want = useRef(FIRST), mine = useRef(false), timer = useRef(0);

  const go = useCallback(async (n: number) => {
    if (!wide() || want.current === n) return;
    want.current = n; clearTimeout(timer.current);
    await Promise.all([load(now.current), load(n)]);
    if (want.current !== n || !box.current) return;
    if (now.current === n) { setStep('is-moved'); return; }
    setStep('is-back');
    timer.current = window.setTimeout(() => { now.current = n; setOn(n); setStep('is-moved'); }, calm() ? 0 : BACK);
  }, []);
  const take = (n: number) => { mine.current = true; void go(n); };

  useEffect(() => {
    if (calm() || !wide() || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let seen = false, left = SOLUTIONS.length;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 });
    io.observe(box.current!);
    const t = setInterval(() => {
      if (mine.current || !left) { clearInterval(t); return; }
      if (seen && !document.hidden) { left--; void go((now.current + 1) % SOLUTIONS.length); }
    }, TURN);
    return () => { io.disconnect(); clearInterval(t); clearTimeout(timer.current); };
  }, [go]);

  const layer = (l: Layer) => <img key={`${l}${on}`} className={`is-${l}`} src={src(on, l)} srcSet={set(on, l)} sizes={SIZES} alt="" width="1640" height="1440" style={l === 'piece' ? flight(on) : undefined} />;
  return (
    <div className="s-brk" ref={box}>
      <div className={`s-brk__p ${step}`}>
        {step && layer('base')}
        <picture key={on}>
          <source media="(max-width: 899px)" srcSet="/revolution/h/solutions/block-phone.webp" width="780" height="920" />
          <img className="is-rest" src={src(on, 'rest')} srcSet={set(on, 'rest')} sizes={SIZES} alt="" width="1640" height="1440" fetchPriority="high" />
        </picture>
        {step && layer('piece')}
      </div>
      <ol>{SOLUTIONS.map((s, i) => (
        <li key={s.slug}><a className={i === on ? 'is-on' : undefined} href={`solutions/${s.slug}.html${q}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') take(i); }} onFocus={() => take(i)}
          style={{ ['--i' as string]: i, ['--t' as string]: top(H[i], 7.2), ['--tm' as string]: top(HM[i], 4.6) }}><span aria-hidden="true">{i + 1}</span><b>{s.label}</b></a></li>))}</ol>
    </div>
  );
}
