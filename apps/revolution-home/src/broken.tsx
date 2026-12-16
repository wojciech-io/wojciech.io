import './broken.css';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PROBLEMS, ROLES, SOLUTION, type RoleId } from './data/broken';
import { Ph } from './ph';

/* Pick what is broken: six problems in a fixed order, and an "I am" switch.
   The role (?role=, kept in sessionStorage for /solutions) opens on that role's problem until you pick one yourself,
   and lifts that role's line in every panel. All six panels share one grid cell, so the section never changes height. */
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
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { if (location.hash === '#broken') document.getElementById('broken')?.scrollIntoView(); }, []);
  const pickRole = (id: RoleId) => {
    const next = role === id ? null : id;
    setRole(next);
    if (next && !touched.current) setAt(ROLES.find((r) => r.id === next)!.def);
    try { next ? sessionStorage.setItem(KEY, next) : sessionStorage.removeItem(KEY); } catch {}
    const u = new URL(location.href); next ? u.searchParams.set('role', next) : u.searchParams.delete('role'); history.replaceState(history.state, '', u);
  };
  const pick = (i: number, focus = false) => { touched.current = true; setAt(i); if (focus) tabs.current[i]?.focus(); };
  const keys = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); pick((at + d + PROBLEMS.length) % PROBLEMS.length, true); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(e.key === 'Home' ? 0 : PROBLEMS.length - 1, true); }
  };
  return (
    <section className="brk wrap" id="broken" aria-labelledby="brk-h">
      <div className="brk__top">
        <div>
          <p className="brk__eye">Pick what is broken</p>
          <h2 className="h2" id="brk-h">What is <mark>broken?</mark></h2>
        </div>
        <div className="brk__role" role="group" aria-labelledby="brk-iam">
          <span id="brk-iam">I am</span>
          {ROLES.map((r) => <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => pickRole(r.id)}>{r.t}</button>)}
        </div>
      </div>
      <div className="brk__body">
        <div className="brk__tabs" role="tablist" aria-label="Problems" aria-orientation="vertical" onKeyDown={keys}>
          {PROBLEMS.map((p, i) => (
            <button key={p.slug} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`brk-tab-${p.slug}`} aria-controls={`brk-p-${p.slug}`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}>
              <i translate="no">{p.n}</i><span>{p.t}</span>
            </button>))}
        </div>
        <div className="brk__panels">
          {PROBLEMS.map((p, i) => (
            <div key={p.slug} role="tabpanel" id={`brk-p-${p.slug}`} aria-labelledby={`brk-tab-${p.slug}`} className={`brk__p ${i === at ? 'is-on' : 'is-off'}`} aria-hidden={i !== at} inert={i !== at}>
              <p className="brk__q">“{p.q}”</p>
              <div className="brk__do">
                <p className="brk__k">What I build</p>
                <p>{p.build}</p>
                <a className="brk__go" href={SOLUTION(p.slug)}>How I fix it<i aria-hidden="true"><Ph n="arrow-right" /></i></a>
              </div>
              <ul className={`brk__who${role ? ' has-role' : ''}`}>
                {ROLES.map((r) => <li key={r.id} className={role === r.id ? 'is-me' : ''}><b>{r.pre}</b><span>{p.lines[r.id]}</span></li>)}
              </ul>
            </div>))}
        </div>
      </div>
      {ask && <div className="brk__ask"><p>Something else? Write it in your own words.</p>{ask}</div>}
    </section>
  );
}
