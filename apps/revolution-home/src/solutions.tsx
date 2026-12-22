/* The six problem pages (solutions/<slug>.html) and their index (solutions.html). Content: data/solutions.ts.
   Built from the parts of the other inner pages (q-* in pages3.css); what is new is in solutions.css (s-*). */
import './solutions.css';
import { Cover } from './covers';
import { Obj } from './obj';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SOLUTIONS, ROLES, INDEX, PATHS, bookHref, type RoleId, type Solution, type ProofItem, type Extra } from './data/solutions';
import { PROOFS } from './data/proofs';
import { ProofPanel } from './proof-panel';
import { AppUI } from './ui';
import { Ph } from './ph';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ext = (h: string) => (/^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});
const Tick = () => <Ph n="check" s={14} />;
/** Every booking link carries the tags ConsentAnalytics reads (clicks on <a data-mp-cta>). */
const track = (slug: string) => ({ 'data-mp-cta': 'Book a call', 'data-mp-location': `solutions_${slug}` });

/* ---------- the role: ?role= first, then what this visit picked before ---------- */
const KEY = 'rev-role';
const isRole = (v: string | null): v is RoleId => ROLES.some((r) => r.id === v);
function readRole(): RoleId | null {
  const q = new URLSearchParams(location.search).get('role');
  if (isRole(q)) return q;
  try { const s = sessionStorage.getItem(KEY); return isRole(s) ? s : null; } catch { return null; }
}
function useRole() {
  const [role, set] = useState<RoleId | null>(readRole);
  const pick = (r: RoleId | null) => {
    set(r);
    try { if (r) sessionStorage.setItem(KEY, r); else sessionStorage.removeItem(KEY); } catch { /* storage off: the URL still carries it */ }
    const u = new URL(location.href);
    if (r) u.searchParams.set('role', r); else u.searchParams.delete('role');
    history.replaceState(history.state, '', u);
  };
  return [role, pick] as const;
}
function RolePick({ role, pick }: { role: RoleId | null; pick: (r: RoleId | null) => void }) {
  return (
    <div className="s-pick" role="group" aria-label="I am">
      <span className="s-pick__l">I am</span>
      <div className="q-tabs">{ROLES.map((r) => (
        <button key={r.id} type="button" aria-pressed={role === r.id} className={role === r.id ? 'on' : ''} onClick={() => pick(role === r.id ? null : r.id)}>{r.label}</button>))}</div>
    </div>
  );
}

/* ---------- entry once, when a block comes into view (as on the other inner pages) ---------- */
function In({ className = '', children, id, label }: { className?: string; children: ReactNode; id?: string; label?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (calm() || !('IntersectionObserver' in window)) { set(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <section ref={ref} id={id} aria-label={label} className={`${className}${seen ? ' in' : ''}`}>{children}</section>;
}
function Faq({ items }: { items: [string, string][] }) {
  const [on, setOn] = useState<number | null>(0);
  return <div className="q-faq">{items.map(([q, a], i) => (
    <div key={q} className={`x-faq${on === i ? ' on' : ''}`}><h3 className="s-faq__q"><button type="button" aria-expanded={on === i} onClick={() => setOn(on === i ? null : i)}>{q}<i aria-hidden="true">+</i></button></h3><div><p>{a}</p></div></div>))}</div>;
}
/* under <base href="/revolution/"> a bare #id would leave the page */
function Jump({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return <a className={className} href={`#${to}`} onClick={(e) => { e.preventDefault(); document.getElementById(to)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }}>{children}</a>;
}

/* ---------- the product screen, always on sample data ---------- */
function Screen({ s }: { s: Solution }) {
  const sc = s.screen;
  const body = 'proof' in sc ? <ProofPanel p={PROOFS[sc.proof]} /> : <div className="q-tools__ui"><AppUI app={sc.app} id={sc.view} /></div>;
  return (
    <figure className="s-screen" aria-label={`${s.label}: a product screen on sample data`}>
      <p className="s-screen__hd"><span className="q-chip">Sample data</span><span>{sc.cap}</span></p>
      {body}
    </figure>
  );
}

function ProofCard({ p, i }: { p: ProofItem; i: number }) {
  return (
    <a className="q-relc s-proofc" href={p.href} {...ext(p.href)} style={{ ['--i' as string]: i }}>
      <small>{p.kind === p.status ? p.kind : `${p.kind} · ${p.status}`}</small>
      <b>{p.title}</b>
      <span>{p.line}</span>
    </a>
  );
}

function Paths({ s, e }: { s: Solution; e: Extract<Extra, { t: 'paths' }> }) {
  const cards = [{ ...PATHS.audit, when: e.audit }, { ...PATHS.build, when: e.build }];
  return (
    <In className="wrap q-sec s-paths-sec" id="paths">
      <p className="q-kick">How we can work</p>
      <h2 className="h2">Which path <mark>fits</mark></h2>
      <div className="s-paths">{cards.map((c, i) => (
        <article key={c.label} className="s-path" style={{ ['--i' as string]: i }}>
          <p className="s-path__k">{c.label}</p>
          <Obj n={i ? 'layers' : 'gauge'} className="s-path__pic" />
          <h3>{c.h}</h3>
          <p className="s-path__when">{c.when}</p>
          <ul className="q-ticks">{c.items.map((x) => <li key={x}><Tick />{x}</li>)}</ul>
          <p className="s-path__keep"><span>You keep</span><b>{c.keep}</b></p>
          <a className={`q-btn ${i ? 'q-btn--ink' : 'q-btn--ghost'}`} href={bookHref(s.slug)} target="_blank" rel="noopener" {...track(s.slug)}>{c.cta}</a>
        </article>))}</div>
    </In>
  );
}
function ExtraBlock({ s }: { s: Solution }) {
  const e = s.extra;
  if (!e) return null;
  if (e.t === 'paths') return <Paths s={s} e={e} />;
  if (e.t === 'keep') return (
    <In className="wrap q-sec q-fqs">
      <div className="q-sec__l"><p className="q-kick">{e.kick}</p><h2 className="h2">{e.h}</h2></div>
      <ul className="q-ticks s-big-ticks">{e.items.map((x) => <li key={x}><Tick />{x}</li>)}</ul>
    </In>
  );
  return (
    <In className="wrap q-sec q-fqs">
      <div className="q-sec__l"><p className="q-kick">{e.kick}</p><h2 className="h2">{e.h}</h2></div>
      <div className="s-prose">{e.x.map((p) => <p key={p}>{p}</p>)}{e.link && <a className="q-link" href={e.link[1]}>{e.link[0]}</a>}</div>
    </In>
  );
}

function Book({ slug }: { slug: string }) {
  return (
    <In className="wrap q-sec">
      <div className="q-book">
        <div><h2>Is there a system worth fixing?</h2><p>Thirty minutes on your pipeline. You get a written next step the same day.</p></div>
        <span className="q-book__acts"><a className="q-btn q-btn--ink" href={bookHref(slug)} target="_blank" rel="noopener" {...track(slug)}>Book a call</a><a className="q-btn q-btn--ghost" href="contact.html">Write a brief</a></span>
      </div>
    </In>
  );
}

/* ---------- one problem ---------- */
export function SolutionPage() {
  const s = SOLUTIONS.find((x) => x.slug === document.body.dataset.solution) ?? SOLUTIONS[0];
  const [role, pick] = useRole();
  const others = SOLUTIONS.filter((x) => x.slug !== s.slug);
  const q = role ? `?role=${role}` : '';
  return (
    <main id="main" className="q-pg s-pg">
      <header className="wrap q-lh s-hd">
        <div className="q-lh__tx">
          <nav className="x-crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><i aria-hidden="true">/</i><a href={`solutions.html${q}`}>{INDEX.crumb}</a><i aria-hidden="true">/</i><b aria-current="page">{s.label}</b></nav>
          <p className="q-kick"><span className="num">{s.n}</span> · {s.label}</p>
          <h1 className="q-h1 s-h1">{s.h1}</h1>
          <blockquote className="s-ask"><p>“{s.question}”</p></blockquote>
          <p className="q-lede">{s.build}</p>
          <div className="q-acts"><a className="q-btn q-btn--lime" href={bookHref(s.slug)} target="_blank" rel="noopener" {...track(s.slug)}>Book a call</a><Jump className="q-btn q-btn--ghost" to="build">See what I build</Jump></div>
        </div>
        <Screen s={s} />
      </header>

      <In className="wrap q-sec">
        <div className="sec__top q-top"><h2 className="h2">{s.where.h}</h2></div>
        {s.where.items
          ? <div className="q-steps"><ol>{s.where.items.map(([t, d], i) => <li key={t} style={{ ['--i' as string]: i }}><span className="num">{String(i + 1).padStart(2, '0')}</span><b>{t}</b><p>{d}</p></li>)}</ol></div>
          : <p className="s-stm">{s.where.x}</p>}
      </In>

      <In className="wrap q-sec q-fqs" id="build">
        <div className="q-sec__l"><p className="q-kick">The system</p><h2 className="h2">{s.builds.h}</h2><p className="q-p">{s.build}</p></div>
        <ol className="s-builds">{s.builds.items.map((x, i) => <li key={x} style={{ ['--i' as string]: i }}><span className="num">{String(i + 1).padStart(2, '0')}</span>{x}</li>)}</ol>
      </In>

      <In className="wrap q-sec q-rel s-proof">
        <p className="q-kick">Proof</p>
        <h2 className="h2">Where I built <mark>this</mark></h2>
        <p className="q-p">Each case and app shows its status. Screens run on sample data.</p>
        <div className="q-rel__grid">{s.proof.map((p, i) => <ProofCard key={p.href} p={p} i={i} />)}</div>
      </In>

      <In className="wrap q-sec q-fqs s-roles-sec" id="role">
        <div className="q-sec__l"><p className="q-kick">By role</p><h2 className="h2">What changes <mark>for you</mark></h2><RolePick role={role} pick={pick} /></div>
        <ul className="s-roles" aria-live="polite">{ROLES.map((r) => (
          <li key={r.id} className={role === r.id ? 'on' : role ? 'off' : ''}><span>{r.prefix}</span><p>{s.roles[r.id]}</p></li>))}</ul>
      </In>

      <ExtraBlock s={s} />

      <In className="wrap q-sec q-fqs" id="faq">
        <div className="q-sec__l"><p className="q-kick">Questions</p><h2 className="h2">Before <mark>we talk</mark></h2></div>
        <Faq items={s.faq} />
      </In>

      <In className="wrap q-sec q-rel">
        <h2 className="q-h3">Other problems</h2>
        <div className="q-rel__grid s-others">{others.map((x, i) => (
          <a key={x.slug} className="q-relc" href={`solutions/${x.slug}.html${q}`} style={{ ['--i' as string]: i }}><small>{x.n} · {x.label}</small><b>{x.menu}</b></a>))}</div>
      </In>

      <Book slug={s.slug} />
    </main>
  );
}

/* ---------- the index ---------- */
export function SolutionsIndex() {
  const [role, pick] = useRole();
  const pre = ROLES.find((r) => r.id === role);
  const q = role ? `?role=${role}` : '';
  return (
    <main id="main" className="q-pg s-pg">
      <header className="s-ih">
        <img className="s-ih__pic" src="/revolution/h/solutions/leak.webp" srcSet="/revolution/h/solutions/leak-800.webp 800w, /revolution/h/solutions/leak.webp 1400w" sizes="(min-width: 900px) 56vw, 100vw" alt="" width="1400" height="1400" fetchPriority="high" />
        <div className="wrap s-ih__tx">
        <nav className="x-crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><i aria-hidden="true">/</i><b aria-current="page">{INDEX.crumb}</b></nav>
        <p className="q-kick">{INDEX.kick}</p>
        <h1 className="q-h1 s-h1">{INDEX.h1}</h1>
        <p className="q-lede">{INDEX.lede}</p>
        <RolePick role={role} pick={pick} />
        </div>
      </header>
      <In className="wrap q-sec s-list-sec">
        <ol className="s-list">{SOLUTIONS.map((s, i) => (
          <li key={s.slug} style={{ ['--i' as string]: i }}>
            <a className="s-card" href={`solutions/${s.slug}.html${q}`}>
              <Cover id={`page-${s.slug}`} className="s-card__pic" sizes="(max-width: 899px) 92vw, 280px" />
              <div className="s-card__tx">
                <h2>{s.label}</h2>
                <span className="s-card__q">“{s.question}”</span>
                <span className="s-card__b">{s.build}</span>
                {pre && <span className="s-card__r"><b>{pre.prefix}:</b> {s.roles[pre.id]}</span>}
              </div>
              <span className="s-card__go">How I fix it</span>
            </a>
          </li>))}</ol>
      </In>
      <In className="wrap q-sec">
        <div className="q-book">
          <div><h2>Not sure which one it is?</h2><p>Thirty minutes on your pipeline. You get a written next step the same day.</p></div>
          <span className="q-book__acts"><a className="q-btn q-btn--ink" href="https://cal.com/wojciech-luszczynski/30-minutes" target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="solutions_index">Book a call</a><a className="q-btn q-btn--ghost" href="contact.html">Write a brief</a></span>
        </div>
      </In>
    </main>
  );
}
