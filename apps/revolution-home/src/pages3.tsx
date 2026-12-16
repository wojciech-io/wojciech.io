/* r44: the pages that still carried the old design, rebuilt in the system of the new Home.
   GTM, Marketing and Growth (one template, data/lens.ts), the case, note and app pages under work/, insights/
   and apps/ (one template, data/notes.json + data/proofs.ts), AI Espresso, Privacy, Cookies and 404.
   Copy comes from the previous pages. Classes are q-*, styles in pages3.css. */
import { forgetHero, HERO_KEY } from './hero-test';
import './pages3.css';
import { Fragment, useEffect, useRef, useState, type ComponentType, type FormEvent, type ReactNode } from 'react';
import { LENSES, type Lens } from './data/lens';
import NOTES from './data/notes.json';
import { PROOFS, type Proof, type State } from './data/proofs';
import { APPS } from './showcase';
import { AppUI } from './ui';
import { Ph } from './ph';
import { mp } from './track';
import { CASE_SCENES } from './case-scene';

type MarkT = ComponentType<{ n: string }>;
const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ext = (h?: string) => (h && /^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});
const Arrow = () => <Ph n="arrow-right" s={15} className="q-arr" />;
const Tick = () => <Ph n="check" s={14} />;

/* entry once, when a block comes into view; the motion itself is CSS on the prototype's curves */
function useIn<T extends HTMLElement>(margin = '-12%') {
  const ref = useRef<T>(null);
  const [seen, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (calm() || !('IntersectionObserver' in window)) { set(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: `0px 0px ${margin} 0px` });
    io.observe(el); return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}
function In({ as: Tag = 'section', className = '', children, id, label }: { as?: 'section' | 'div' | 'header' | 'article'; className?: string; children: ReactNode; id?: string; label?: string }) {
  const [ref, seen] = useIn<HTMLElement>();
  const T = Tag as 'section';
  return <T ref={ref as never} id={id} aria-label={label} className={`${className}${seen ? ' in' : ''}`}>{children}</T>;
}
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
function Faq({ items }: { items: [string, string][] }) {
  const [on, setOn] = useState<number | null>(0);
  return <div className="q-faq">{items.map(([q, a], i) => (
    <div key={q} className={`x-faq${on === i ? ' on' : ''}`}><button type="button" aria-expanded={on === i} onClick={() => setOn(on === i ? null : i)}>{q}<i aria-hidden="true">+</i></button><div><p>{a}</p></div></div>))}</div>;
}
/* a link that may be an in-page anchor: under <base href="/revolution/"> a bare #id would leave the page */
function Go({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  if (href.startsWith('#')) return <a className={className} href={href} onClick={(e) => { e.preventDefault(); document.getElementById(href.slice(1))?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }}>{children}</a>;
  return <a className={className} href={href} {...ext(href)}>{children}</a>;
}
/* an interactive demo of apps/revolution-demos, mounted into its host by its own module */
function Demo({ id, label }: { id: string; label?: string }) {
  useEffect(() => {
    const src = `/revolution/assets/demos/${id}.js`;
    if (document.querySelector(`script[src="${src}"]`)) return;
    const s = document.createElement('script'); s.type = 'module'; s.src = src; document.body.appendChild(s);
  }, [id]);
  return (
    <section className="q-demo" id="demo" aria-label={label}>
      <div className="wrap"><div className="q-demo__frame"><div data-rev-demo={id}><p className="q-demo__ns">This interactive demo needs JavaScript. All of its data is made up.</p></div></div></div>
    </section>
  );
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

/* ---------- the hero rail: steps that light up one after the other ---------- */
function Rail({ k, steps, note, who }: Lens['rail'] & { who: string }) {
  const [ref, seen] = useIn<HTMLDivElement>('0%');
  const [at, setAt] = useState(0), [hold, setHold] = useState<number | null>(null);
  useEffect(() => {
    if (!seen || hold !== null || calm()) return;
    const t = setTimeout(() => setAt((at + 1) % steps.length), 1900); return () => clearTimeout(t);
  }, [seen, at, hold, steps.length]);
  const on = hold ?? at;
  return (
    <div ref={ref} className={`q-rail${seen ? ' in' : ''}`} onPointerLeave={() => setHold(null)}>
      <div className="q-rail__hd"><b>{k}</b><span className="q-chip">Sample flow</span></div>
      <ol>{steps.map(([t, d], i) => (
        <li key={t} className={i === on ? 'on' : i < on ? 'done' : ''} style={{ ['--i' as string]: i }} onPointerEnter={() => setHold(i)}>
          <span className="q-rail__n num">{String(i + 1).padStart(2, '0')}</span>
          <span className="q-rail__t"><b>{t}</b><small>{d}</small></span>
          <i className="q-rail__bar" aria-hidden="true" />
        </li>))}</ol>
      <p className="q-rail__note"><img src="/revolution/h/me.webp" alt="" width="40" height="40" /><span>{note}<small>Wojciech Luszczynski · {who}</small></span></p>
    </div>
  );
}

/* ---------- GTM: the cost of one run against a monthly seat ---------- */
const LINES: [string, string, string][] = [['Model usage', 'Varies with research depth', '$2–4'], ['Search API', 'About 50 queries', '~$0.15'], ['Browser automation', 'Self-hosted', '$0'], ['Scoring tool', 'Structured JSON in and out', '$0']];
function Cost() {
  const [runs, setRuns] = useState(8);
  const lo = runs * 2, hi = runs * 4;
  return (
    <In className="wrap q-sec q-cost" id="cost">
      <div className="q-sec__l">
        <p className="q-kick">Run cost</p>
        <h2 className="h2">What one 50-account <mark>run costs</mark></h2>
        <p className="q-p">Two to four dollars, almost all of it model usage. The line items are from my own note on Claude Code against Clay.</p>
      </div>
      <div className="q-cost__grid">
        <div className="q-card">
          <p className="q-card__h"><b>One run, 50 accounts</b></p>
          <dl className="q-lines">{LINES.map(([a, b, c], i) => <div key={a} style={{ ['--i' as string]: i }}><dt>{a}<small>{b}</small></dt><dd className="num">{c}</dd></div>)}
            <div className="q-lines__tot"><dt>Total per run</dt><dd className="num">$2–4</dd></div></dl>
        </div>
        <div className="q-card">
          <p className="q-card__h"><b>Against a monthly seat</b></p>
          <label className="q-range"><span>Runs per month <b className="num">{runs}</b></span><input type="range" min={1} max={30} value={runs} onChange={(e) => setRuns(+e.target.value)} /></label>
          <div className="q-vs">
            <div><span>Agent stack</span><span className="q-vs__t"><i className="is-lime" style={{ width: `${Math.max(1.5, hi / 2400 * 100)}%` }} /></span><b className="num">${lo}–{hi}</b></div>
            <div><span>Clay seat</span><span className="q-vs__t"><i style={{ width: '100%' }} /></span><b className="num">$800 to $2,400</b></div>
          </div>
          <p className="q-small">Per-run figures from <a href="https://wojciech.io/insights/claude-code-vs-clay/" target="_blank" rel="noopener">my note on Claude Code against Clay</a>. The agent figure is API and search only. It leaves out the roughly 20 hours the build took and the upkeep. For a team without that capacity, the seat is the right answer.</p>
        </div>
      </div>
    </In>
  );
}
/* ---------- Marketing: the tools it runs on, as the live app screens ---------- */
function Tools() {
  const list = APPS.filter((a) => ['adsai', 'woody'].includes(a.k));
  const [k, setK] = useState(0);
  const a = list[k];
  return (
    <In className="wrap q-sec q-tools" id="tools">
      <div className="q-sec__l">
        <p className="q-kick">In production</p>
        <h2 className="h2">Tools I run <mark>it with</mark></h2>
        <p className="q-p">Every screen is the running tool on made-up sample data.</p>
        <div className="q-tabs q-tabs--lg" role="group" aria-label="Tools">{list.map((x, i) => <button key={x.k} type="button" aria-pressed={i === k} className={i === k ? 'on' : ''} onClick={() => setK(i)}><img src={`/revolution/h/screen/${x.icon}-icon.svg`} alt="" width="22" height="22" />{x.name}</button>)}</div>
        <p className="q-p q-tools__d" key={a.k}>{a.sum}</p>
        <a className="y-pill" href={`app.html?app=${a.k}`}>How {a.name} works<Arrow /></a>
      </div>
      <div className="q-tools__ui" key={'u' + a.k}><AppUI app={a.k} id={a.shots[0].id} /></div>
    </In>
  );
}
/* ---------- Growth: count a cohort when it is final ---------- */
const COHORT: Proof = {
  t: 'October cohort', k: 'Sample data · 200 sign-ups', aria: '200 sign-ups: 36 activated, 84 did not with the window over, 80 still inside the window', mode: 'tabs',
  states: [
    { label: 'Wait until the window closes', stats: [{ n: '30%', l: '36 of 120 with a closed window' }], dots: { a: 36, n: 84, o: 80, fail: false }, legend: ['36 activated', '84 did not, window over', '80 still inside the window'], read: 'The 80 newer users wait as their own group until their window closes.' },
    { label: 'Count them as failures', stats: [{ n: '18%', l: '36 of all 200' }], dots: { a: 36, n: 84, o: 80, fail: true }, legend: ['36 activated', '84 did not, window over', '80 still inside the window'], read: 'Counting the open windows as failures moves the rate by 12 points.' },
  ],
};
function Cohort() {
  return (
    <In className="wrap q-sec q-cost" id="count">
      <div className="q-sec__l">
        <p className="q-kick">Counting</p>
        <h2 className="h2">Count a cohort <mark>when it is final</mark></h2>
        <p className="q-p">October brought 200 sign-ups. Eighty are still inside their 8-week window. What you do with them moves the rate by 12 points.</p>
        <p className="q-small">Sample data. The method is in <a href="insights/measure-mature-cohorts.html">Measure activation with a mature denominator</a>.</p>
      </div>
      <ProofPanel p={COHORT} />
    </In>
  );
}

/* ---------- the case, on a dark slab ---------- */
function Case({ c }: { c: Lens['case'] }) {
  return (
    <In className="wrap q-sec" id="case">
      <div className="q-case">
        <p className="q-kick">Case</p>
        <h2 className="q-case__h">{c.h}</h2>
        <p className="q-case__d">{c.d}</p>
        <div className="q-case__grid">
          <div className="q-case__out">
            {c.bar && <div className="q-cbar"><p>{c.bar.label}</p>
              <div><span>Before</span><span className="q-cbar__t"><i style={{ width: `${c.bar.before[1]}%` }} /></span><b>{c.bar.before[0]}</b></div>
              <div className="is-after"><span>After</span><span className="q-cbar__t"><i style={{ width: `${c.bar.after[1]}%` }} /></span><b>{c.bar.after[0]}</b></div></div>}
            <div className="q-case__stats">{c.stats.map(([n, l]) => <div key={l}><b className="num">{n}</b><span>{l}</span></div>)}</div>
            {c.notes.length > 0 && <ul className="q-ticks q-ticks--dark">{c.notes.map((n) => <li key={n}><Tick />{n}</li>)}</ul>}
          </div>
          <div className="q-case__sys">
            <p className="q-case__k">System: {c.system.h.charAt(0).toLowerCase() + c.system.h.slice(1)}</p>
            <ol>{c.system.steps.map(([t, d], i) => <li key={t} style={{ ['--i' as string]: i }}><span className="num">{String(i + 1).padStart(2, '0')}</span><b>{t}</b>{d && <small>{d}</small>}</li>)}</ol>
            {c.system.foot && <p className="q-case__foot">{c.system.foot}</p>}
          </div>
        </div>
        <div className="q-case__two">
          <div><p className="q-case__k">Problem</p><p>{c.problem.d}</p><ul className="q-ticks q-ticks--dark">{c.problem.pts.map((x) => <li key={x}><i aria-hidden="true" />{x}</li>)}</ul></div>
          <div><p className="q-case__k">Handed over</p><ul className="q-ticks q-ticks--dark">{c.handed.pts.map((x) => <li key={x}><Tick />{x}</li>)}</ul>{c.handed.d && <p>{c.handed.d}</p>}</div>
        </div>
      </div>
    </In>
  );
}
function Book({ h }: { h: string }) {
  return (
    <In className="wrap q-sec">
      <div className="q-book">
        <div><h2>{h}</h2><p>Thirty minutes on your pipeline. You get a written next step the same day.</p></div>
        <span className="q-book__acts"><a className="q-btn q-btn--ink" href={CAL} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="lens_book">Book a call<Arrow /></a><a className="q-btn q-btn--ghost" href="contact.html">Write a brief</a></span>
      </div>
    </In>
  );
}
function Related({ items, h = 'Read next' }: { items: [string, string, string][]; h?: string }) {
  return (
    <In className="wrap q-sec q-rel">
      <h2 className="q-h3">{h}</h2>
      <div className="q-rel__grid">{items.map(([c, t, href], i) => (
        <a key={href} className="q-relc" href={href} {...ext(href)} {...mp(href, 'lens_related')} style={{ ['--i' as string]: i }}><small>{c}</small><b>{t}</b><Arrow /></a>))}</div>
    </In>
  );
}

/* ---------- GTM, Marketing, Growth ---------- */
export function LensPage({ Mark }: { Mark: MarkT }) {
  const L = LENSES[(document.body.dataset.lens ?? 'gtm') as Lens['key']] ?? LENSES.gtm;
  return (
    <main className="q-pg">
      <header className="wrap q-lh">
        <div className="q-lh__tx">
          <nav className="x-crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><i aria-hidden="true">/</i><b aria-current="page">{L.title}</b></nav>
          <p className="q-kick">{L.kick}</p>
          <h1 className="q-h1">{L.h1[0]} <mark>{L.h1[1]}</mark></h1>
          <p className="q-lede">{L.lede}</p>
          <div className="q-acts"><a className="q-btn q-btn--lime" href={CAL} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="lens_hero">Book a call<Arrow /></a><Go className="q-btn q-btn--ghost" href="#case">See the case</Go></div>
        </div>
        <Rail {...L.rail} who={L.title} />
      </header>

      <In className="wrap q-sec">
        <div className="sec__top q-top"><h2 className="h2">{L.builds.h[0]} <mark>{L.builds.h[1]}</mark></h2></div>
        <div className={`q-builds q-builds--${L.builds.items.length}`}>{L.builds.items.map((b, i) => (
          <article key={b.t} className="q-build" style={{ ['--i' as string]: i }}>
            <span className="q-build__n num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{b.t}</h3>
            <p>{b.d}</p>
            <ul className="q-ticks">{b.pts.map((x) => <li key={x}><Tick />{x}</li>)}</ul>
            <div className="q-build__ft">
              <span className="q-build__tools" aria-label={`Built with ${b.tools.join(', ')}`}>{b.tools.map((t) => <span key={t} title={t}><Mark n={t} /></span>)}</span>
              {b.link && <a className="q-link" href={b.link[1]} {...mp(b.link[1], 'lens_link')}>{b.link[0]}<Arrow /></a>}
            </div>
          </article>))}</div>
      </In>

      {L.proof === 'cost' ? <Cost /> : L.proof === 'cohort' ? <Cohort /> : <Tools />}
      <Case c={L.case} />

      <In className="wrap q-sec q-fqs">
        <div className="q-sec__l"><p className="q-kick">Questions</p><h2 className="h2">Before <mark>we talk</mark></h2></div>
        <Faq items={L.faq} />
      </In>
      <Related items={L.related} h="Go deeper" />
      <Book h={L.cta} />
    </main>
  );
}

/* ---------- case, note and app pages under work/, insights/, apps/ ---------- */
type Blk = { t: string; x?: string; h?: string; cap?: string; notes?: string[]; img?: string; items?: string[] | [string, string][]; last?: string; doc?: string; from?: string; copy?: boolean; cta?: [string, string]; n?: string; id?: string; label?: string };
type Note = { kind: string; area: string; title: string; lede: [string, string]; description?: string; meta?: [string, string][]; acts?: [string, string][]; read?: string; img?: string; imgAlt?: string; blocks: Blk[]; next: { c: string; h: string; m: string; href: string }[] };
const KIND: Record<string, [string, string]> = { work: ['Cases', 'cases.html'], insights: ['Insights', 'insights.html'], apps: ['Library', 'library.html'] };
function Check({ b }: { b: Blk }) {
  const items = b.items as string[];
  const [on, setOn] = useState<boolean[]>(() => items.map(() => false));
  const [copied, setCopied] = useState(false);
  const n = on.filter(Boolean).length;
  return (
    <In className="wrap q-sec">
      <div className="q-check">
        <div className="q-doc">
          <p className="q-doc__hd"><span>Wojciech Luszczynski</span><span>wojciech.io</span></p>
          <h3>{b.doc}</h3>
          <ol>{items.map((x, i) => (
            <li key={x}><label><input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((v, k) => (k === i ? !v : v)))} /><span className="q-doc__box" aria-hidden="true"><Tick /></span><span>{x}</span></label></li>))}</ol>
          <p className="q-doc__pr" aria-live="polite"><span>{n} of {items.length} checked</span><i style={{ width: `${n / items.length * 100}%` }} /></p>
          <p className="q-doc__ft">{b.from}</p>
        </div>
        <div className="q-check__tx">
          <h2>{b.h}</h2>
          <p>{b.x}</p>
          <span className="q-acts">
            {b.copy && <button type="button" className="q-btn q-btn--ink" onClick={() => { navigator.clipboard?.writeText(items.map((x) => `[ ] ${x}`).join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? 'Copied' : `Copy the ${items.length === 5 ? 'five' : items.length} checks`}</button>}
            {b.cta && <a className={`q-btn ${b.copy ? 'q-btn--ghost' : 'q-btn--ink'}`} href={b.cta[1]} {...ext(b.cta[1])}>{b.cta[0]}<Arrow /></a>}
          </span>
        </div>
      </div>
    </In>
  );
}
export function NotePage() {
  const key = document.body.dataset.note ?? '';
  const N = (NOTES as unknown as Record<string, Note>)[key];
  if (!N) return <NotFound />;
  const P = PROOFS[key];
  const [kindLabel, kindHref] = KIND[N.kind] ?? KIND.work;
  const demo = N.blocks.find((b) => b.t === 'demo');
  const meta = N.meta ?? [];
  const status = meta.find(([k]) => k === 'Status')?.[1];
  const rest = N.blocks.filter((b) => b.t !== 'demo');
  // body text in one column: runs of h2, p, list and pull
  const groups: (Blk | Blk[])[] = [];
  for (const b of rest) {
    const prose = ['h2', 'p', 'list', 'pull'].includes(b.t);
    const last = groups[groups.length - 1];
    if (prose && Array.isArray(last)) last.push(b); else groups.push(prose ? [b] : b);
  }
  const Scene = CASE_SCENES[key];
  const visual = Scene ? <Scene /> : P ? <ProofPanel p={P} /> : N.img ? <figure className="q-shot"><span className="q-shot__bar" aria-hidden="true"><i /><i /><i /><b>{N.title}</b><em>Sample data</em></span><img src={N.img} alt={N.imgAlt ?? ''} /></figure> : null;
  return (
    <main className={`q-pg q-note q-note--${N.kind}`}>
      <header className={`wrap q-nh${visual ? ' has-viz' : ''}`}>
        <div className="q-nh__tx">
          <nav className="x-crumbs" aria-label="Breadcrumb"><a href={kindHref}>{kindLabel}</a><i aria-hidden="true">/</i><b aria-current="page">{N.area}</b></nav>
          {status && (Scene
            ? <p className={`q-status${/proposal/i.test(status) ? '' : ' is-on'}`}><i aria-hidden="true" /><span>{status}</span></p>
            : <span className={`q-chip q-status${/use|live/i.test(status) ? ' is-on' : ''}`}>{status}</span>)}
          <h1 className="q-nh__h1">{N.title}</h1>
          <p className="q-lede q-lede--two"><span>{N.lede[0]}</span> {N.lede[1]}</p>
          {N.read && <p className="q-by"><img src="/revolution/h/me.webp" alt="" width="40" height="40" /><span><b>Wojciech Luszczynski</b><small>{N.read}</small></span></p>}
          {meta.filter(([k]) => k !== 'Status').length > 0 && <dl className="q-meta">{meta.filter(([k]) => k !== 'Status').map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
          {N.acts && <div className="q-acts">{N.acts.map(([t, h], i) => <Go key={t} className={Scene && i > 1 ? 'q-more' : `q-btn ${i ? 'q-btn--ghost' : 'q-btn--lime'}`} href={h}>{t}{!i && <Arrow />}</Go>)}</div>}
        </div>
        {visual && <div className="q-nh__viz">{visual}</div>}
      </header>
      {demo && <Demo id={demo.id!} label={demo.label} />}

      {groups.map((g, i) => {
        if (Array.isArray(g)) return (
          <In key={i} className="wrap q-sec q-prose"><div>{g.map((b, k) =>
            b.t === 'h2' ? <h2 key={k}>{b.x}</h2>
              : b.t === 'pull' ? <blockquote key={k} className="q-pull"><p>{b.x}</p></blockquote>
              : b.t === 'list' ? <ul key={k} className="q-ticks">{(b.items as string[]).map((x) => <li key={x}><Tick />{x}</li>)}</ul>
              : <p key={k}>{b.x}</p>)}</div></In>);
        const b = g;
        if (b.t === 'stm') return <In key={i} className="wrap q-sec q-stm"><p className="q-kick">{b.cap ?? 'Problem'}</p><p className="q-stm__x">{b.x}</p></In>;
        if (b.t === 'feat') return (
          <In key={i} className="wrap q-sec"><div className={`q-feat${b.img ? ' has-img' : ''}`}>
            <div><p className="q-kick">{b.cap ?? 'Solution'}</p><h2 className="q-h3">{b.h}</h2>{b.x && <p className="q-p">{b.x}</p>}{b.notes && <ul className="q-ticks">{b.notes.map((x) => <li key={x}><Tick />{x}</li>)}</ul>}</div>
            {b.img && <img src={b.img} alt="" loading="lazy" decoding="async" />}
          </div></In>);
        if (b.t === 'steps') return (
          <In key={i} className="wrap q-sec"><div className="q-steps">
            <h2 className="q-h3">{b.h}</h2>
            <ol>{(b.items as [string, string][]).map(([w, d], k) => <li key={w} style={{ ['--i' as string]: k }}><span className="num">{String(k + 1).padStart(2, '0')}</span><b>{w}</b><p>{d}</p></li>)}</ol>
            {b.last && <p className="q-small">{b.last}</p>}
          </div></In>);
        if (b.t === 'check') return <Check key={i} b={b} />;
        if (b.t === 'big') return <In key={i} className="wrap q-sec q-stm"><p className="q-big num">{b.n}</p><p className="q-stm__x">{b.x}</p></In>;
        return null;
      })}

      {N.next.length > 0 && <Related items={N.next.map((x) => [x.c, x.h, x.href])} h="Next up" />}
      <Book h="Is there a system worth fixing?" />
    </main>
  );
}

/* ---------- AI Espresso ---------- */
const ISSUE: [string, string, string, string, string][] = [
  ['Routing', 'GitHub ships Opus 4.8 fast mode to Copilot.', 'It lands the same week Anthropic retires fast mode for 4.6.', 'Teams will pick models per task and per budget. The routing layer is the new architecture.', 'github.blog'],
  ['Seats', 'OpenAI folds Codex into ChatGPT Business seats.', 'One per-user price now covers ChatGPT and Codex.', 'Flat pricing makes agent coding a default, not a line item someone has to justify.', 'help.openai.com'],
  ['Supply chain', 'GitHub locks the Actions cache for untrusted triggers.', 'Forked pull requests get read-only cache.', 'Agentic CI runs more outside code. Cache isolation is now part of the threat model.', 'github.blog'],
];
const ARCHIVE: [string, string, string][] = [
  ['Fast mode becomes architecture.', 'Routing', 'June 29'], ['Agents become an operational resource.', 'Lifecycle', 'June 28'], ['Production needs runtime, memory, a gate.', 'Runtime', 'June 27'],
  ['Top models arrive through gates.', 'Access', 'June 26'], ['The workspace is set. Now the rules.', 'Control', 'June 25'], ['Agents get hands, now meters.', 'Telemetry', 'June 24'],
  ['Agents become company infrastructure.', 'Infra', 'June 23'], ['An agent is not enough without a checker.', 'Trust', 'June 21'], ['Control becomes the product.', 'Ops', 'June 20'],
  ['The agent stack turns enterprise.', 'Auth', 'June 18'], ['Discovery, auth, and runtime replace glue.', 'Runtime', 'June 17'], ['The agent really costs now.', 'Ops', 'June 16'],
  ['Cost, control, runtime.', 'Runtime', 'June 12'], ['Agent workflow grows up.', 'Workflow', 'June 11'], ['Agents get memory and limits.', 'Security', 'June 10'],
];
const FOLLOW: [string, string][] = [['Claude', 'https://www.anthropic.com/claude'], ['OpenAI', 'https://openai.com/'], ['Gemini', 'https://gemini.google.com/'], ['Perplexity', 'https://www.perplexity.ai/'], ['GitHub', 'https://github.com/'], ['AWS', 'https://aws.amazon.com/'], ['Cloudflare', 'https://www.cloudflare.com/'], ['HubSpot', 'https://www.hubspot.com/'], ['Salesforce', 'https://www.salesforce.com/'], ['Pipedrive', 'https://www.pipedrive.com/'], ['Apollo', 'https://www.apollo.io/'], ['Lemlist', 'https://www.lemlist.com/'], ['Smartlead', 'https://www.smartlead.ai/'], ['Slack', 'https://slack.com/'], ['Notion', 'https://www.notion.com/'], ['n8n', 'https://n8n.io/'], ['Make', 'https://www.make.com/'], ['Zapier', 'https://zapier.com/'], ['ElevenLabs', 'https://elevenlabs.io/'], ['PostHog', 'https://posthog.com/'], ['Mixpanel', 'https://mixpanel.com/'], ['GA4', 'https://marketingplatform.google.com/about/analytics/'], ['Tag Manager', 'https://marketingplatform.google.com/about/tag-manager/'], ['BigQuery', 'https://cloud.google.com/bigquery'], ['Looker', 'https://cloud.google.com/looker'], ['Google Ads', 'https://ads.google.com/'], ['Semrush', 'https://www.semrush.com/'], ['LinkedIn', 'https://www.linkedin.com/'], ['Meta', 'https://www.meta.com/'], ['Supabase', 'https://supabase.com/'], ['Astro', 'https://astro.build/'], ['Sentry', 'https://sentry.io/']];
export function SignUp({ id }: { id: string }) {
  const t0 = useRef(Date.now());
  const [st, setSt] = useState<'idle' | 'busy' | 'ok'>('idle');
  const [err, setErr] = useState('');
  const [bad, setBad] = useState<'email' | 'consent' | null>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (st === 'busy') return;
    const f = e.currentTarget, v = (f.elements.namedItem('email') as HTMLInputElement).value.trim();
    setErr(''); setBad(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setErr('Please enter a valid email address.'); setBad('email'); (f.elements.namedItem('email') as HTMLInputElement).focus(); return; }
    if (!(f.elements.namedItem('consent') as HTMLInputElement).checked) { setErr('Please tick the consent box. It is required to send you the newsletter.'); setBad('consent'); return; }
    setSt('busy');
    try {
      // the live endpoint answers on wojciech.io only; a local preview shows the next step and sends nothing
      if (/(^|\.)wojciech\.io$/.test(location.hostname)) {
        const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v, consent: true, website: (f.elements.namedItem('website') as HTMLInputElement).value || '', elapsed: Date.now() - t0.current }) });
        if (!r.ok) throw new Error();
      }
      setSt('ok');
    } catch { setErr('Something went wrong. Try again.'); setSt('idle'); }
  };
  if (st === 'ok') return <div className="q-nlok" role="status" tabIndex={-1}><b>One click left. Check your inbox.</b><span>We sent a confirmation link. Click it and the next issue is yours.</span><small>Nothing after a minute or two? Look in spam or the promotions tab.</small></div>;
  return (
    <form className="q-nlf" noValidate onSubmit={submit} aria-busy={st === 'busy'}>
      <div className="q-nlf__row">
        <input type="email" name="email" required placeholder="you@company.com" aria-label="Email address" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false} aria-invalid={bad === 'email' || undefined} aria-describedby={id + '-s'} />
        <button className="q-btn q-btn--lime" type="submit" disabled={st === 'busy'}>Subscribe free<Arrow /></button>
      </div>
      <input className="q-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="q-nlf__c"><input type="checkbox" name="consent" required aria-invalid={bad === 'consent' || undefined} aria-describedby={id + '-s'} /><span>I agree to get AI Espresso by email. <a href="https://wojciech.io/terms/" target="_blank" rel="noopener">Terms</a> and <a href="privacy.html">Privacy</a>. Unsubscribe anytime.</span></label>
      <p className="q-nlf__s" id={id + '-s'} role="status" aria-live="polite">{err}</p>
    </form>
  );
}
export function NewsletterPage({ Mark, Cup }: { Mark: MarkT; Cup: ComponentType }) {
  const [open, setOpen] = useState(0);
  const [hold, setHold] = useState(false);
  const [topic, setTopic] = useState('All');
  useEffect(() => { if (hold || calm()) return; const t = setTimeout(() => setOpen((open + 1) % ISSUE.length), 4200); return () => clearTimeout(t); }, [open, hold]);
  const topics = ['All', ...Array.from(new Set(ARCHIVE.map((a) => a[1])))];
  const list = ARCHIVE.filter((a) => topic === 'All' || a[1] === topic);
  return (
    <main className="q-pg q-nl">
      <header className="wrap q-nlh">
        <div className="q-nlh__tx">
          <p className="q-nlh__brand"><Cup /><b>AI Espresso</b></p>
          <h1 className="q-h1">AI moved <mark>overnight</mark></h1>
          <p className="q-lede">Three changes that touch GTM work, in your inbox on weekday mornings. Under three minutes.</p>
          <SignUp id="nl-top" />
          <p className="q-small">Prefer Substack? <a href="https://substack.com/@wojciechluszczynski" target="_blank" rel="noopener">Read it there</a>.</p>
        </div>
        <div className="q-phone" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
          <div className="q-phone__bar"><span className="num">7:02</span><b>AI Espresso</b><span>30 June</span></div>
          <ol>{ISSUE.map(([tp, h, sub, why, src], i) => (
            <li key={tp} className={i === open ? 'on' : ''}>
              <button type="button" aria-expanded={i === open} onClick={() => setOpen(i)}><span className="q-chip">{tp}</span><b>{h}</b></button>
              <div className="q-phone__more"><div><p>{sub}</p><p className="q-phone__why"><small>Why it matters</small>{why}</p><span className="q-phone__src">{src}</span></div></div>
            </li>))}</ol>
        </div>
      </header>

      <In className="wrap q-sec">
        <div className="sec__top q-top"><h2 className="h2">Three things. <mark>One swipe each.</mark></h2><p className="q-p">The issue lands before the first call. Less scrolling, more signal.</p></div>
        <div className="q-swipe">{ISSUE.map(([tp, h, sub, why, src], i) => (
          <article key={tp} className="q-story" style={{ ['--i' as string]: i }}>
            <p className="q-story__n"><span className="num">{String(i + 1).padStart(2, '0')}</span><span className="q-chip">{tp}</span></p>
            <h3>{h}</h3><p>{sub}</p>
            <p className="q-story__why"><small>Why it matters</small>{why}</p>
            <span className="q-story__src">{src}</span>
          </article>))}</div>
      </In>

      <In className="wrap q-sec q-arch">
        <div className="q-sec__l"><p className="q-kick">Archive</p><h2 className="h2">Pick a topic. <mark>Skip the rest.</mark></h2><p className="q-p">Browse the June issues by topic.</p></div>
        <div>
          <div className="y-chips" role="group" aria-label="Topics">{topics.map((t) => <button key={t} type="button" aria-pressed={t === topic} className={t === topic ? 'on' : ''} onClick={() => setTopic(t)}>{t}</button>)}</div>
          <ol className="q-arch__list" key={topic}>{list.map(([h, tp, d], i) => <li key={h} style={{ ['--i' as string]: i }}><b>{h}</b><span className="q-chip">{tp}</span><time>{d}</time></li>)}</ol>
        </div>
      </In>

      <In className="wrap q-sec">
        <div className="sec__top q-top"><h2 className="h2">Tools I <mark>follow</mark></h2><p className="q-p">The sources behind each issue.</p></div>
        <ul className="q-follow">{FOLLOW.map(([n, u], i) => <li key={n} style={{ ['--i' as string]: i }}><a href={u} target="_blank" rel="noopener"><Mark n={n} /><span>{n === 'GA4' ? 'Google Analytics' : n === 'Lemlist' ? 'lemlist' : n}</span></a></li>)}</ul>
      </In>

      <In className="wrap q-sec">
        <div className="q-book q-book--nl">
          <div><h2>Wake up briefed.</h2><p>Three things that matter in AI. Under three minutes.</p></div>
          <SignUp id="nl-end" />
        </div>
      </In>
    </main>
  );
}

/* ---------- Privacy and Cookies ---------- */
const PRIVACY: [string, string, ReactNode][] = [
  ['who', 'Who runs this site', <p key="1">Wojciech Łuszczyński, a self-employed GTM architect based in Berlin. Write to <a href="mailto:hello@wojciech.io">hello@wojciech.io</a> about anything on this page.</p>],
  ['collect', 'What I collect', <ul key="2" className="q-ticks"><li><Tick /><span><b>Anonymous analytics</b> (PostHog, EU hosting, and Google Analytics), only after you accept analytics. No ads, no selling of data.</span></li><li><Tick /><span><b>Error reports</b> (Sentry) when the site breaks, so I can fix it. They contain the page address and the browser type.</span></li><li><Tick /><span><b>The Book a call form</b>: your name, work email, company, team size, the problem you picked and the question you typed. If you book a time, also the meeting time and link.</span></li><li><Tick /><span><b>Your email</b>, if you subscribe to the AI Espresso newsletter. You can unsubscribe with one click.</span></li><li><Tick /><span><b>The questions you type on the home page</b>. Anthropic’s Claude gets them to write the answer.</span></li></ul>],
  ['basis', 'Why, and on what basis', <dl key="3" className="q-basis"><div><dt>Your consent</dt><dd>Analytics. You can withdraw consent at any time through the Cookies link in the footer.</dd></div><div><dt>My legitimate interest</dt><dd>Error reports and basic security, to keep the site working. To stop spam, the form keeps your IP address for up to 24 hours.</dd></div><div><dt>Your request</dt><dd>The newsletter, booking a call, and preparing for it: I read your answers and write you a short brief about your company.</dd></div></dl>],
  ['others', 'Who else handles it', <Fragment key="7"><p>Cloudflare stores the form answers. Resend delivers the emails. Cal.com runs the calendar. I also see the list in a private Google Sheet.</p><p>Anthropic’s Claude helps write the brief. It gets your company, your answers and your public homepage, not your name or email. If you put personal details into the question, they go along with it.</p><p>The brief has its own private link, which works for 30 days. Anyone you share the link with can open it.</p></Fragment>],
  ['logos', 'Company names and logos', <p key="4">Names and logos of companies and brands on this site belong to their owners. I show them only to say where I worked or whose products I have used, as a plain statement of my professional history. It is not a partnership, a sponsorship or an endorsement by them, and they have not reviewed this site. Each logo links to its owner’s own website. If you are a rights holder and want a mark changed or removed, write to me and I will do it promptly.</p>],
  ['rights', 'Your rights', <p key="5">You can ask for access to, correction of, or deletion of your data, and you can object to processing. If you are in the EU you can also complain to your data protection authority.</p>],
  ['retention', 'Retention', <Fragment key="6"><p>Analytics data is kept in aggregate form. Newsletter addresses are kept until you unsubscribe. Booking data stays with Cal.com under their own terms.</p><p>I keep your form answers and the brief in my database for 12 months, then they are deleted. Write to <a href="mailto:hello@wojciech.io">hello@wojciech.io</a> and I will delete them sooner. Our emails and the calendar booking stay in my mailbox and calendar.</p></Fragment>],
];
function Storage() {
  const read = () => {
    let consent = 'Not set', theme = 'Not set', hero = 'Not set';
    try { consent = localStorage.getItem('cookie-consent') ?? 'Not set'; theme = localStorage.getItem('ws-theme') ?? 'Not set, follows your system'; hero = localStorage.getItem(HERO_KEY)?.toUpperCase() ?? 'Not set'; } catch { consent = theme = hero = 'Storage is blocked'; }
    const names = document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^(_ga|ph_)/.test(n));
    return { consent: consent === 'accepted' ? 'Accepted' : consent === 'declined' ? 'Declined' : consent, theme: theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : theme, hero, cookies: names.length ? names.join(', ') : 'None' };
  };
  const [s, set] = useState(read);
  const [msg, setMsg] = useState('');
  return (
    <div className="q-store">
      <dl>{([['Analytics choice', s.consent], ['Theme', s.theme], ['Home page version', s.hero], ['Analytics cookies', s.cookies]] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <button type="button" className="q-btn q-btn--ink" onClick={() => { try { localStorage.removeItem('cookie-consent'); } catch {} forgetHero(); set(read()); setMsg('Your analytics choice is forgotten. The banner asks again on your next visit.'); }}>Forget my analytics choice</button>
      <p className="q-small" role="status" aria-live="polite">{msg}</p>
    </div>
  );
}
const COOKIES: [string, string, ReactNode][] = [
  ['stored', 'What is stored in your browser', <ul key="1" className="q-ticks"><li><Tick /><span><b>Your choice about analytics</b> (local storage). Without it the banner would ask on every visit.</span></li><li><Tick /><span><b>Your theme</b>, light or dark (local storage).</span></li><li><Tick /><span><b>Which version of the home page you saw</b> (local storage), only after you accept analytics. I compare three openings, and you keep seeing the same one.</span></li><li><Tick /><span><b>Analytics cookies</b> from PostHog and Google Analytics, set only after you accept analytics.</span></li></ul>],
  ['now', 'What this browser holds right now', <Storage key="2" />],
  ['not', 'What is not', <p key="3">No advertising cookies, no cross-site tracking, no profile sold to anyone.</p>],
  ['change', 'Change your mind', <p key="4">Clear this site’s storage in your browser settings, or use the cookie banner again after clearing it. Declining analytics does not change what the site does.</p>],
  ['logos', 'Logos and brand names', <p key="5">Company names and logos shown here belong to their owners and appear only to describe my work history. See the <a href="privacy.html">privacy page</a> for details.</p>],
];
export function LegalPage({ kind }: { kind: 'privacy' | 'cookies' }) {
  const S = kind === 'privacy' ? PRIVACY : COOKIES;
  const [on, setOn] = useState(S[0][0]);
  useEffect(() => {
    const f = () => { let cur = S[0][0]; for (const [id] of S) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * .35) cur = id; } setOn(cur); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [S]);
  return (
    <main className="q-pg q-legal">
      <header className="wrap q-legal__hd">
        <nav className="x-crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><i aria-hidden="true">/</i><span>Legal</span><i aria-hidden="true">/</i><b aria-current="page">{kind === 'privacy' ? 'Privacy' : 'Cookies'}</b></nav>
        <h1 className="q-h1">{kind === 'privacy' ? 'Privacy' : 'Cookies'}</h1>
        <p className="q-lede">{kind === 'privacy' ? 'Last updated 16 December 2026.' : 'Last updated 15 December 2026.'}</p>
      </header>
      <div className="wrap q-legal__grid">
        <aside className="q-legal__toc"><p className="q-kick">On this page</p><ol>{S.map(([id, h]) => <li key={id}><a href={`#${id}`} className={on === id ? 'on' : ''} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); }}>{h}</a></li>)}</ol>
          <a className="q-link" href={kind === 'privacy' ? 'cookies.html' : 'privacy.html'}>{kind === 'privacy' ? 'Cookies' : 'Privacy'}<Arrow /></a></aside>
        <article className="q-prose q-legal__body">{S.map(([id, h, body]) => <Fragment key={id}><h2 id={id}>{h}</h2>{body}</Fragment>)}</article>
      </div>
    </main>
  );
}

/* ---------- 404 ---------- */
const WHERE: [string, string, string][] = [
  ['Apps and demos', 'Systems I built, with real screens you can click.', 'library.html'],
  ['GTM', 'CRM, outbound and paid in one pipeline.', 'gtm.html'],
  ['Marketing', 'Positioning and demand you can trace to revenue.', 'marketing.html'],
  ['Growth', 'Experiments, activation and retention, measured in revenue.', 'growth.html'],
  ['Insights', '65 notes on AI systems, GTM architecture and revenue system design.', 'insights.html'],
  ['AI Espresso', 'Three AI changes for GTM work, every weekday.', 'newsletter.html'],
];
export function NotFound() {
  return (
    <main className="q-pg q-nf">
      <header className="wrap q-nf__hd">
        <p className="q-nf__code num" aria-hidden="true">404</p>
        <h1 className="q-h1">This page <mark>leads nowhere</mark></h1>
        <p className="q-lede">The link is old or mistyped. Everything else still runs: pick one of the pages below or book a call.</p>
        <div className="q-acts"><a className="q-btn q-btn--lime" href="./index.html">Homepage<Arrow /></a><a className="q-btn q-btn--ghost" href={CAL} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="not_found">Book a call</a></div>
      </header>
      <In className="wrap q-sec">
        <h2 className="q-h3">Where to next</h2>
        <ol className="q-where">{WHERE.map(([t, d, h], i) => <li key={h} style={{ ['--i' as string]: i }}><a href={h} {...mp(h, 'not_found')}><span className="num">{String(i + 1).padStart(2, '0')}</span><b>{t}</b><small>{d}</small><Arrow /></a></li>)}</ol>
      </In>
    </main>
  );
}
