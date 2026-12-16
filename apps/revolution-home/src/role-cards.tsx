/* Where I worked (About): what the project was, how the work ran, and with what. Six cards with the process drawn as one
   quiet column, one step lit; the earlier roles are a list. Hover or focus plays the process from the first step to the
   last; where there is no hover it plays once, when the card is on the screen. With reduced motion every step is lit. */
import './role-cards.css';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { roles } from './data/about';
import { COMPANIES, hrefOfRole } from './data/companies';
import { EARLIER, WORK, type Pic, type Work } from './data/role-work';
import { tag } from './track';
import { Ph } from './ph';

const role = (k: string) => roles.find((r) => r.key === k)!;
const project = (k: string) => COMPANIES.find((c) => c.key === k)!.h1;

/* One drawing per step, on a 64 x 24 grid. `d` is drawn as a line, `p` pops in; --k sets the order. */
const k = (n: number) => ({ '--k': n }) as CSSProperties;
const L = ({ d, n = 0, q }: { d: string; n?: number; q?: boolean }) => <path className={q ? 'q' : 'd'} pathLength={1} d={d} style={k(n)} />;
const PIC: Record<Pic, ReactNode> = {
  bars: <>{[8, 12, 10, 16, 20].map((h, i) => <rect key={i} className="b" x={20 + i * 9} y={22 - h} width="5" height={h} rx="1.5" style={k(i)} />)}</>,
  ring: <><circle className="q" cx="51" cy="12" r="9" /><path className="d hot" pathLength={1} d="M51 3a9 9 0 1 1-8.6 6.3" style={k(0)} /><circle className="b" cx="51" cy="12" r="2.5" style={k(2)} /></>,
  call: <><circle className="q" cx="26" cy="12" r="6" /><circle className="b" cx="26" cy="12" r="2" style={k(0)} /><L d="M36 12h12" n={1} /><L d="M45 8l4 4-4 4" n={2} /><circle className="q" cx="57" cy="12" r="4" /></>,
  week: <>{[0, 1, 2, 3, 4].map((i) => <rect key={i} className={i === 4 ? 'b' : 'q'} x={14 + i * 10} y="7" width="7" height="10" rx="1.5" style={k(i)} />)}</>,
  visit: <><rect className="q" x="28" y="3" width="32" height="18" rx="2.5" /><path className="q" d="M28 8h32" /><path className="b" d="M42 11l8 3.4-3.5 1.2-1.3 3.4z" style={k(1)} /></>,
  play: <><rect className="q" x="28" y="3" width="32" height="18" rx="2.5" /><path className="b" d="M41 8v8l7-4z" style={k(1)} /></>,
  mail: <><rect className="q" x="20" y="7" width="20" height="14" rx="2" /><rect className="s" x="30" y="4" width="28" height="17" rx="2.5" /><L d="M30.5 6l13.5 8 13.5-8" n={1} /></>,
  paid: <><rect className="q" x="32" y="4" width="28" height="16" rx="2.5" /><L d="M41 12.5l3.5 3.5 7-7.5" n={1} /></>,
  page: <><rect className="q" x="32" y="2" width="28" height="20" rx="2.5" /><rect className="b" x="36" y="6" width="8" height="8" rx="1.5" style={k(0)} /><L d="M48 8h8" n={1} /><L d="M48 12h5" n={2} /><L d="M36 18h20" n={3} /></>,
  cart: <><rect className="q" x="20" y="4" width="18" height="16" rx="2.5" /><rect className="s" x="42" y="4" width="18" height="16" rx="2.5" /><L d="M47 12.5l2.8 2.8 5.2-5.8" n={2} /></>,
  margin: <><path className="q" d="M14 21h46" /><L d="M15 17l11-3 11 1 11-6 11-5" n={0} /><circle className="b" cx="59" cy="4" r="2.5" style={k(3)} /></>,
  markets: <>{[0, 1, 2, 3, 4].map((i) => <circle key={i} className="b" cx={19 + i * 10} cy="12" r="3" style={k(i)} />)}</>,
  loop: <><path className="d hot" pathLength={1} d="M59 12a8.5 8.5 0 1 1-2.6-6.1" style={k(0)} /><L d="M57 2v4.5h-4.5" n={2} /></>,
  quote: <><rect className="q" x="24" y="3" width="36" height="15" rx="2.5" /><path className="q" d="M32 18v4l5-4" /><L d="M30 8h24" n={0} /><L d="M30 13h15" n={1} /></>,
  log: <>{[0, 1, 2].map((i) => <g key={i}><circle className="b" cx="30" cy={5 + i * 7} r="1.8" style={k(i)} /><L d={`M36 ${5 + i * 7}h${[24, 16, 20][i]}`} n={i} /></g>)}</>,
  map: <><rect className="q" x="16" y="8" width="10" height="8" rx="1.5" /><rect className="q" x="34" y="1.5" width="10" height="8" rx="1.5" /><rect className="q" x="34" y="14.5" width="10" height="8" rx="1.5" /><rect className="b" x="51" y="8" width="10" height="8" rx="1.5" style={k(3)} /><L d="M26 12h4v-6.5h4" n={0} /><L d="M30 12v6.5h4" n={0} /><L d="M44 5.5h3.5v6.5h3.5" n={1} /></>,
  idea: <><circle className="q" cx="51" cy="12" r="9" /><L d="M51 6.5v11" n={0} /><L d="M45.5 12h11" n={1} /></>,
  people: <>{[0, 1, 2, 3].map((i) => <g key={i}><circle className="b" cx={22 + i * 12} cy="8" r="2.8" style={k(i)} /><L d={`M${17.5 + i * 12} 19c.6-5 8.4-5 9 0`} n={i} /></g>)}</>,
  door: <><rect className="q" x="42" y="2" width="18" height="20" rx="2.5" /><L d="M24 12h24" n={0} /><L d="M44 8l4 4-4 4" n={1} /></>,
  spark: <><L d="M16 12h10l4-8 7 16 5-12 3 4h15" n={0} /></>,
  turn: <><rect className="q" x="24" y="6" width="36" height="12" rx="6" /><circle className="b knob" cx="54" cy="12" r="4" style={k(1)} /></>,
  grow: <><L d="M30 20l9-7 6 4 13-13" n={0} /><L d="M51 3.5h7.5v7.5" n={2} /></>,
};

const DIR: Pic[] = ['call', 'door', 'map', 'log', 'quote', 'page'];
const STEP = 430;
function Card({ w }: { w: Work }) {
  const r = role(w.key);
  const n = w.steps.length;
  const [at, setAt] = useState<number | null>(null); /* null: resting on the lit step */
  const t = useRef(0);
  const ref = useRef<HTMLAnchorElement>(null);
  const stop = useCallback(() => { clearInterval(t.current); setAt(null); }, []);
  const play = useCallback(() => {
    clearInterval(t.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setAt(n - 1); return; }
    let i = 0; setAt(0);
    t.current = window.setInterval(() => { i += 1; setAt(i); if (i >= n - 1) clearInterval(t.current); }, STEP);
  }, [n]);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still && matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: .7 });
    io.observe(el); return () => io.disconnect();
  }, [play]);
  useEffect(() => () => clearInterval(t.current), []);
  const hover = (f: () => void) => (e: { pointerType: string }) => { if (e.pointerType !== 'touch') f(); };
  return (
    <li>
      <a ref={ref} className={`rw${at === null ? '' : ' is-run'}`} href={hrefOfRole(w.key)} {...tag('Case', `about_role_${w.key}`)} onPointerEnter={hover(play)} onPointerLeave={hover(stop)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) play(); }} onBlur={stop}>
        <span className="rw__top"><b>{r.company}</b><small dir="ltr">{r.period}</small><span>{r.title}</span></span>
        <span className="rw__h">{project(w.key)}</span>
        <ol className="rw__st">
          {w.steps.map(([s, p], i) => (
            <li key={s} className={`${i === w.at ? 'is-at' : ''}${at !== null && i <= at ? ' is-in' : ''}${at !== null && i > at ? ' is-off' : ''}`}>
              <i className="rw__dot" aria-hidden="true" />
              <span className="rw__tx"><span>{s}</span>{i === w.at && <small>{w.note}</small>}</span>
              <svg className={DIR.includes(p) ? 'is-dir' : undefined} viewBox="0 0 64 24" width="64" height="24" aria-hidden="true">{PIC[p]}</svg>
            </li>))}
        </ol>
        <span className="rw__ft"><span><b>Worked with</b><span>{w.with}</span></span><Ph n="arrow-right" s={16} /></span>
      </a>
    </li>
  );
}

export function RoleCards() {
  return (
    <>
      <ul className="rw-grid">{WORK.map((w) => <Card key={w.key} w={w} />)}</ul>
      <h3 className="rw-sub">Before that</h3>
      <ul className="rw-list">{EARLIER.map((e) => { const r = role(e.key); return (
        <li key={e.key}><a href={hrefOfRole(e.key)} {...tag('Case', `about_role_${e.key}`)}>
          <small dir="ltr">{r.period}</small>
          <span className="rw-list__co"><b>{r.company}</b><span>{r.title}</span></span>
          <span className="rw-list__do"><b>{project(e.key)}</b><span>{e.steps}</span></span>
          <Ph n="arrow-right" s={16} />
        </a></li>); })}</ul>
    </>
  );
}
