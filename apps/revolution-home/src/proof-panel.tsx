import { useEffect, useRef, useState } from 'react';
import { type Proof, type State } from './data/proofs';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* counts a number up to its value, keeping what is around it ("30%", "1,200", "< 45 days") */
function Num({ v }: { v: string }) {
  const m = v.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const [shown, setShown] = useState(v);
  const from = useRef<number | null>(null);
  useEffect(() => {
    if (!m || calm()) { setShown(v); return; }
    const to = parseFloat(m[2].replace(/,/g, '')), start = from.current ?? 0, t0 = performance.now(), dec = (m[2].split('.')[1] ?? '').length;
    let raf = 0;
    const fmt = (x: number) => (m[2].includes(',') ? Math.round(x).toLocaleString('en-US') : x.toFixed(dec));
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 4);
      setShown(m[1] + fmt(start + (to - start) * e) + m[3]);
      if (p < 1) raf = requestAnimationFrame(step); else from.current = to;
    };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{shown}</>;
}

/* ---------- one proof panel: header, control, body by state, the reading, a foot ---------- */
function Dots({ d }: { d: NonNullable<State['dots']> }) {
  const cells = [...Array(d.a).fill('a'), ...Array(d.n).fill('n'), ...Array(d.o).fill(d.fail ? 'f' : 'o')];
  return <div className="q-dots" aria-hidden="true">{cells.map((c, i) => <i key={i} className={c} style={{ ['--i' as string]: i - d.a - d.n }} />)}</div>;
}
function Approval({ p }: { p: Proof }) {
  const base = useRef(p.draft!);
  const [txt, setTxt] = useState(p.draft!);
  const [v, setV] = useState(3), [ok, setOk] = useState(3);
  const dirty = v !== ok;
  const read = dirty ? `The edit made version ${v}. The old approval does not carry over, so nothing is written to the CRM.` : ok === 3 ? p.states[0].read : `Version ${ok} is approved for one action: the CRM note.`;
  return (
    <div className="q-ap">
      <div className="q-ap__top"><span className={`q-chip${dirty ? ' is-hot' : ' is-on'}`}>{dirty ? 'Needs approval' : 'Approved'}</span><span className="q-ap__v">v{dirty ? v : ok} · CRM note</span></div>
      <label className="q-ap__l" htmlFor="q-ta">Draft reply</label>
      <textarea id="q-ta" rows={4} value={txt} onChange={(e) => { setTxt(e.target.value); if (!dirty && e.target.value !== base.current) setV(ok + 1); }} />
      <p className="q-read" aria-live="polite">{read}</p>
      {dirty && <button type="button" className="q-btn q-btn--lime" onClick={() => { setOk(v); base.current = txt; }}>Approve v{v}</button>}
    </div>
  );
}
export function ProofPanel({ p }: { p: Proof }) {
  const [i, setI] = useState(p.start ?? 0);
  const [walk, setWalk] = useState<number | null>(null);
  const s = p.states[i];
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const replay = () => {
    timers.current.forEach(clearTimeout); timers.current = [];
    if (calm()) return;
    setWalk(0);
    s.rows!.forEach((_, k) => timers.current.push(window.setTimeout(() => setWalk(k + 1), 520 * (k + 1))));
    timers.current.push(window.setTimeout(() => setWalk(null), 520 * (s.rows!.length + 1) + 200));
  };
  const act = () => (p.states.length === 1 ? replay() : setI((i + 1) % p.states.length));
  const read = walk !== null && s.walk ? s.walk[walk] ?? s.read : s.read;
  return (
    <figure className="q-proof" aria-label={p.aria}>
      <div className="q-proof__card">
        <div className="q-proof__hd">
          <span><b>{p.t}</b><small>{p.k}</small></span>
          {p.mode === 'toggle' && <button type="button" className="q-sw" aria-pressed={i === 1} onClick={() => setI(i ? 0 : 1)}><i aria-hidden="true" />{p.toggle}</button>}
        </div>
        {p.mode === 'tabs' && <div className="q-tabs" role="group" aria-label={p.t}>{p.states.map((x, k) => <button key={x.label} type="button" aria-pressed={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x.label}</button>)}</div>}
        {p.mode === 'approval' ? <Approval p={p} /> : <>
          {s.line && <p className="q-proof__line">{s.line}</p>}
          {s.rows && <ul className="q-rows" key={'r' + i}>{s.rows.map((r, k) => {
            const lit = walk === null || k < walk;
            return <li key={k} className={`${r.hot ? 'is-hot' : ''}${walk !== null && k === walk - 1 ? ' is-new' : ''}${lit ? '' : ' is-wait'}`} style={{ ['--i' as string]: k }}>
              {r.k && <span className="q-rows__k">{r.k}</span>}
              <span className="q-rows__b"><b>{r.b}</b>{r.sub && <small>{r.sub}</small>}</span>
              {r.s && <span className={`q-chip${r.on && lit ? ' is-on' : ''}${r.hot ? ' is-hot' : ''}`}>{lit ? r.s : '…'}</span>}
            </li>;
          })}</ul>}
          {s.bars && <ol className="q-bars">{s.bars.map((b, k) => (
            <li key={b.k} className={b.hot ? 'is-hot' : ''}>
              <span className="q-bars__k">{b.k}{b.note && <small>{b.note}</small>}</span>
              <span className="q-bars__t"><i style={{ width: `${Math.max(b.w, 1.5)}%`, transitionDelay: `${k * 60}ms` }} /></span>
              <b className="num">{b.n}</b>
            </li>))}</ol>}
          {s.stats && <div className={`q-stats q-stats--${s.stats.length}`}>{s.stats.map((x, k) => (
            <div key={k} className={x.late ? 'is-late' : ''}><b className="num"><Num v={x.n} /></b><span>{x.l}</span>{x.tag && <em>{x.tag}</em>}</div>))}</div>}
          {s.dots && <Dots d={s.dots} />}
          {s.legend && <p className="q-legend"><span className="a">{s.legend[0]}</span><span className="n">{s.legend[1]}</span><span className={s.dots?.fail ? 'f' : 'o'}>{s.legend[2]}</span></p>}
          {s.meter !== undefined && <span className="q-meter" aria-hidden="true"><i style={{ width: `${s.meter * 100}%` }} /></span>}
          <p className="q-read" aria-live="polite">{read}</p>
          {(s.foot || s.go) && <div className="q-proof__ft">
            {s.foot && <span className="q-proof__fk">{s.foot[0]}</span>}
            {s.foot && <span className={`q-chip${i === p.states.length - 1 || p.states.length === 1 ? ' is-on' : ' is-ink'}`}>{s.foot[1]}</span>}
            {s.go && <button type="button" className="q-btn" onClick={act}>{s.go}</button>}
          </div>}
        </>}
      </div>
      {p.cap && <figcaption>{p.cap}</figcaption>}
    </figure>
  );
}
