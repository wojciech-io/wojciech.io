import './broken.css';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PROBLEMS, ROLES, SOLUTION, type RoleId } from './data/broken';
import { BrokenScene } from './broken-scenes';

/* Six problems as one list, one open at a time, each with a product scene that shows the fix at work.
   The role (?role=, kept in sessionStorage for /solutions) opens on that role's problem until you pick one yourself,
   and adds that role's line to the open problem. Wide: the scene stands in the right column and the section keeps its
   height. Phone: the scene opens under the problem, and the row you tapped stays under your finger.
   Wide, in view and untouched, the list walks through the problems by itself: a line runs along the open row
   (broken.css, brk-run) and its end opens the next one. Any pick of yours stops the walk for good. */
const KEY = 'ws-role';
const isRole = (v: string | null): v is RoleId => !!v && ROLES.some((r) => r.id === v);
const startRole = (): RoleId | null => {
  const q = new URLSearchParams(location.search).get('role');
  if (isRole(q)) return q;
  try { const s = sessionStorage.getItem(KEY); return isRole(s) ? s : null; } catch { return null; }
};
const startProblem = (role: RoleId | null) => {
  const q = new URLSearchParams(location.search).get('problem');
  const i = PROBLEMS.findIndex((p) => p.slug === q);
  return i >= 0 ? i : role ? ROLES.find((r) => r.id === role)!.def : 0;
};

export function Broken({ ask }: { ask?: ReactNode }) {
  const [role, setRole] = useState<RoleId | null>(startRole);
  const [at, setAt] = useState(() => startProblem(role));
  const touched = useRef(new URLSearchParams(location.search).has('problem'));
  const [auto, setAuto] = useState(() => !touched.current);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  /* where the rows stood before a pick: wide screens slide them to their new place, phones keep the tapped one still */
  const was = useRef<{ tops: number[]; keep: number } | null>(null);
  const note = (keep: number) => { was.current = { tops: rows.current.map((b) => b!.getBoundingClientRect().top), keep }; };
  useEffect(() => { if (location.hash === '#broken') document.getElementById('broken')?.scrollIntoView(); }, []);
  useEffect(() => {
    if (!auto || !root.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .35 });
    io.observe(root.current);
    return () => io.disconnect();
  }, [auto]);
  const walk = (i: number) => { if (auto && i === at) { note(-1); setAt((at + 1) % PROBLEMS.length); } };
  const pickRole = (id: RoleId) => {
    const next = role === id ? null : id;
    setAuto(false);
    setRole(next);
    note(-1);
    if (next && !touched.current) setAt(ROLES.find((r) => r.id === next)!.def);
    try { next ? sessionStorage.setItem(KEY, next) : sessionStorage.removeItem(KEY); } catch {}
    const u = new URL(location.href); next ? u.searchParams.set('role', next) : u.searchParams.delete('role'); history.replaceState(history.state, '', u);
  };
  const pick = (i: number, focus = false) => { touched.current = true; setAuto(false); if (i !== at) { note(i); setAt(i); } if (focus) rows.current[i]?.focus({ preventScroll: true }); };
  useLayoutEffect(() => {
    const w = was.current; was.current = null;
    if (!w) return;
    const moved = rows.current.map((b, i) => w.tops[i] - b!.getBoundingClientRect().top);
    if (matchMedia('(max-width: 899px)').matches) { if (w.keep >= 0 && moved[w.keep]) scrollBy({ top: -moved[w.keep], behavior: 'instant' }); return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    rows.current.forEach((b, i) => { if (Math.abs(moved[i]) > 1) b!.parentElement!.animate([{ transform: `translateY(${moved[i]}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' }); });
  }, [at, role]);
  const keys = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    const from = rows.current.indexOf(document.activeElement as HTMLButtonElement);
    if (d && from >= 0) { e.preventDefault(); setAuto(false); rows.current[(from + d + PROBLEMS.length) % PROBLEMS.length]?.focus(); }
  };
  return (
    <section ref={root} className={`brk wrap${auto && seen ? ' is-run' : ''}`} id="broken" aria-labelledby="brk-h">
      <div className="brk__top">
        <h2 className="h2" id="brk-h">What is <mark>broken?</mark></h2>
        <div className="brk__role" role="group" aria-labelledby="brk-iam">
          <span id="brk-iam">I am</span>
          {/* the same switch as the filter of the cases below, so it reads as something to press */}
          <div className="hs-filter">{ROLES.map((r) => <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => pickRole(r.id)}>{r.t}</button>)}</div>
        </div>
      </div>
      <ol className="brk__body" onKeyDown={keys}>
        {PROBLEMS.map((p, i) => (
          <li key={p.slug} className={`brk__it${i === at ? ' is-on' : ''}`}>
            <h3><button ref={(el) => { rows.current[i] = el; }} type="button" id={`brk-t-${p.slug}`} aria-expanded={i === at} aria-controls={`brk-p-${p.slug}`} onClick={() => pick(i)} onAnimationEnd={(e) => { if (e.animationName === 'brk-run') walk(i); }}>{p.t}</button></h3>
            <div className="brk__open" id={`brk-p-${p.slug}`} role="region" aria-labelledby={`brk-t-${p.slug}`}>
              <div className="brk__txt">
                <p>{p.build}</p>
                {/* every role's line is in the page, so each one is translated and can be found by search engines */}
                {ROLES.map((r) => <p key={r.id} className="brk__mine" hidden={role !== r.id}><b>{r.pre}</b><span>{p.lines[r.id]}</span></p>)}
                <a className="brk__go" href={SOLUTION(p.slug)}>How I fix it</a>
              </div>
              <div className="brk__stage"><BrokenScene slug={p.slug} on={i === at} /></div>
            </div>
          </li>))}
      </ol>
      {ask && <div className="brk__ask"><p>Something else? Write it in your own words.</p>{ask}</div>}
    </section>
  );
}
