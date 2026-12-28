import './broken.css';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PROBLEMS, SOLUTION, type Chart, type Figure, type Problem } from './data/broken';
import { BK_DEFS, BK_MODELS } from './data/broken-models';

/* Six problems by name. The visitor picks one and its scene opens: the figure today and after the fix in one measure, the
   object of the problem on a lit stage, a small chart and a card with the one decision. On a computer the names are a list
   beside the stage; on a phone the scene opens under its name. All six scenes are in the page from the start, so every
   language gets them from the build and the first one reads with scripts off. The figures are an example and the scene says so. */

const Fig = ({ f }: { f: Figure }) => <><b>{f[0]}</b><span>{f[1]}</span></>;

const curve = (d: number[], max: number) => d.map((v, i) => {
  const x = i * 50, y = 100 - (100 * v) / max;
  if (!i) return `M0 ${y.toFixed(1)}`;
  const py = 100 - (100 * d[i - 1]) / max;
  return `C${x - 29} ${py.toFixed(1)} ${x - 21} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`;
}).join(' ');

function Plot({ c }: { c: Chart }) {
  if (c.k === 'line') {
    const last = c.today[c.today.length - 1], top = (v: number) => `${100 - (100 * v) / c.max}%`;
    return (
      <div className="bk-ln">
        <div className="bk-ln__y"><span>{c.max}</span><span>{c.max / 2}</span><span>0</span></div>
        <div className="bk-ln__p">
          <svg viewBox="0 0 300 100" preserveAspectRatio="none">
            <path className="is-rule" d="M0 0H300M0 50H300M0 100H300" />
            <path className="is-area" d={`${curve(c.today, c.max)}V100H0Z`} />
            {c.limit && <path className="is-limit" d={`M0 ${100 - (100 * c.limit) / c.max}H300`} />}
            <path className="is-today" d={curve(c.today, c.max)} />
            {c.fixed && <path className="is-fixed" d={curve(c.fixed, c.max)} />}
          </svg>
          <i className={c.limit ? 'is-over' : undefined} style={{ top: top(last) }} />
          {c.fixed && <i className="is-lime" style={{ top: top(c.fixed[c.fixed.length - 1]) }} />}
          {c.limit && <em style={{ top: top(c.limit) }}>Limit</em>}
        </div>
      </div>
    );
  }
  if (c.k === 'dots') {
    const row = (n: number, lime?: boolean) => (
      <svg viewBox="0 0 100 15.4" className={lime ? 'is-lime' : undefined}>
        {Array.from({ length: 100 }, (_, i) => <rect key={i} className={i < n ? 'is-on' : undefined} x={Math.floor(i / 4) * 4} y={(i % 4) * 4} width="3" height="3" rx=".5" />)}
      </svg>
    );
    return (
      <div className="bk-rw">
        <div><span>Today</span>{row(c.today)}<b>{c.today}</b></div>
        <div><span>After the fix</span>{row(c.fixed, true)}<b>{c.fixed}</b></div>
      </div>
    );
  }
  if (c.k === 'bars') {
    return (
      <div className="bk-rw is-bars">
        {c.rows.map(([l, v, s], i) => (
          <div key={l}><span>{l}</span><div>
            <p><i className={i ? (c.lime ? 'is-lime' : 'is-grey') : undefined} style={{ width: `${(100 * v) / c.rows[0][1]}%` }} /><b>{s}</b></p>
            {c.fixed && <p><i className="is-lime" style={{ width: `${(100 * c.fixed[0]) / c.rows[0][1]}%` }} /><b>{c.fixed[1]}</b></p>}
          </div></div>
        ))}
      </div>
    );
  }
  return (
    <div className="bk-mg">
      <div>{c.rows.map((l) => <span key={l}>{l}</span>)}</div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 14C50 14 50 38 100 38M0 50H100M0 86C50 86 50 62 100 62" />
      </svg>
      <b>{c.into}</b>
    </div>
  );
}

const Scene = ({ p }: { p: Problem }) => (
  <figure className="brk__st">
    <div className="brk__sc">
      <div className="brk__cmp">
        <p className="brk__q">{p.ask}</p>
        <dl>
          <div><dt>Today</dt><dd><Fig f={p.today} /></dd></div>
          <div className="is-fixed"><dt>After the fix</dt><dd><Fig f={p.fixed} /></dd></div>
        </dl>
      </div>
      <div className="brk__ob" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BK_MODELS[p.model] }} />
    </div>
    <div className="brk__ps">
      <div className="bk-pn">
        <div className="bk-pn__h"><b>{p.plot}</b>{p.note && <small>{p.note}</small>}</div>
        <div className="bk-ch" aria-hidden="true"><Plot c={p.chart} /></div>
      </div>
      <div className="bk-pn is-card">
        <div className="bk-pn__h"><b>{p.card}</b><small>{p.meta}</small></div>
        <p>{p.msg}</p>
        <span className="bk-act">{p.act}</span>
      </div>
    </div>
    <figcaption>Sample data</figcaption>
  </figure>
);

const isPhone = () => matchMedia('(max-width: 899px)').matches;

export function Broken({ ask }: { ask?: ReactNode }) {
  const [k, setK] = useState(0);
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (location.hash === '#broken') document.getElementById('broken')?.scrollIntoView(); }, []);
  const pick = (i: number) => {
    if (i === k) return;
    setK(i);
    /* phone: the scene above closes and the page moves, so keep the picked name in view */
    if (isPhone()) requestAnimationFrame(() => box.current?.querySelectorAll('.brk__i')[i]?.scrollIntoView({ block: 'nearest' }));
  };

  return (
    <section className="brk wrap" id="broken" aria-labelledby="brk-h" ref={box}>
      <svg className="brk__defs" width="0" height="0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<defs>${BK_DEFS}</defs>` }} />
      <div className="brk__top">
        <h2 className="h2" id="brk-h">What is <mark>broken?</mark></h2>
        <p className="brk__lead">Find your problem.<span>Each one shows today and after the fix.</span></p>
      </div>
      {PROBLEMS.map((p, i) => (
        <article key={p.slug} className={i === k ? 'brk__i is-on' : 'brk__i'} style={{ '--i': i } as CSSProperties}>
          <div className="brk__it">
            <h3>
              <button type="button" id={`brk-t-${p.slug}`} aria-expanded={i === k} aria-controls={`brk-a-${p.slug}`} onClick={() => pick(i)}>
                <span>{p.t}</span>
                <span className="brk__d" aria-hidden="true"><span><Fig f={p.today} /></span><span><Fig f={p.fixed} /></span></span>
              </button>
            </h3>
            <div className="brk__a" id={`brk-a-${p.slug}`}>
              <p>{p.fix}</p>
              <a className="brk__go" id={`brk-go-${p.slug}`} href={SOLUTION(p.slug)} aria-labelledby={`brk-t-${p.slug} brk-go-${p.slug}`}>How I fix it</a>
            </div>
          </div>
          <Scene p={p} />
        </article>
      ))}
      {ask && <div className="brk__ask"><p>Something else? Write it in your own words.</p>{ask}</div>}
    </section>
  );
}
