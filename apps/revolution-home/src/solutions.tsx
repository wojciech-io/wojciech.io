/* The six problem pages (solutions/<slug>.html) and their index (solutions.html). Content: data/solutions.ts.
   Built from the parts of the other inner pages (q-* in pages3.css); what is new is in solutions.css (s-*). */
import './solutions.css';
import { Cover } from './covers';
import { NextPic } from './next-card';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { SOLUTIONS, ROLES, INDEX, bookHref, type RoleId, type Solution, type ProofItem } from './data/solutions';
import { PROOFS } from './data/proofs';
import { ProofPanel } from './proof-panel';
import { AppUI } from './ui';
import { Ph } from './ph';
import { Closing } from './closing';
import { SceneFilm } from './scene-film';
import { SixBlocks } from './six-blocks';
import { proofPicture } from './data/proof-pictures';
import { hasReasonArt, ReasonArt } from './reason-art';

/* phone: a title this short would leave the second line empty (solutions.css) */
const CUT: Record<string, string> = { 'crm-is-a-mess': '7em', 'nobody-trusts-the-number': '7em', 'ad-budget-leaks': '8.3em' };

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

/* the picture names nothing the words do not say, so it is decoration */
function ProofPic({ href }: { href: string }) {
  const p = proofPicture(href);
  if (!p) return null;
  if (p.kind === 'cover') return <Cover id={p.id} className="s-pp" sizes="(max-width: 599px) 92vw, (max-width: 899px) 46vw, 440px" />;
  const at = { '--x': p.x, '--y': p.y, '--w': p.w } as CSSProperties;
  return (
    <span className="cv s-pp s-pp--cut" style={at} aria-hidden="true">
      {[p.light, p.dark].map((t, k) => <img key={t} className={k ? 'cv__d' : 'cv__l'} src={`/revolution/h/${p.src}${t}.webp`} width="1200" height={p.h} alt="" loading="lazy" decoding="async" />)}
    </span>
  );
}
function ProofCard({ p, i }: { p: ProofItem; i: number }) {
  return (
    <a className="s-proofc" href={p.href} {...ext(p.href)} style={{ ['--i' as string]: i + 1 }}>
      <ProofPic href={p.href} />
      <b>{p.title}</b>
      <span>{p.line}</span>
      <small>{p.kind === p.status ? p.kind : `${p.kind} · ${p.status}`}</small>
    </a>
  );
}

function ExtraBlock({ s }: { s: Solution }) {
  const e = s.extra;
  if (!e) return null;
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
      <Closing h="Have a system worth fixing?"><a className="q-btn q-btn--ink" href={bookHref(slug)} target="_blank" rel="noopener" {...track(slug)}>Book a call</a><a className="q-btn q-btn--ghost" href="contact.html">Write a brief</a></Closing>
    </In>
  );
}

/* ---------- one problem ---------- */
export function SolutionPage() {
  const s = SOLUTIONS.find((x) => x.slug === document.body.dataset.solution) ?? SOLUTIONS[0];
  const role = readRole(); // picked on the index; the links and the booking keep it
  const others = SOLUTIONS.filter((x) => x.slug !== s.slug);
  const q = role ? `?role=${role}` : '';
  return (
    <main id="main" className="q-pg s-pg">
      <header className="s-top" style={CUT[s.slug] ? { ['--cut' as string]: CUT[s.slug] } : undefined}>
        <div className="wrap s-top__tx">
          <nav className="x-crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><i aria-hidden="true">/</i><a href={`solutions.html${q}`}>{INDEX.crumb}</a><i aria-hidden="true">/</i><b aria-current="page">{s.label}</b></nav>
          <h1 className="q-h1 s-h1">{s.h1}</h1>
          <p className="q-lede">{s.lede}</p>
          <div className="q-acts"><a className="q-btn q-btn--lime" href={bookHref(s.slug)} target="_blank" rel="noopener" {...track(s.slug)}>Book a call</a><Jump className="q-btn q-btn--ghost" to="build">See what I build</Jump></div>
        </div>
        <SceneFilm name={s.slug} />
      </header>

      <In className="wrap q-sec">
        <div className="sec__top q-top"><h2 className="h2">{s.where.h}</h2></div>
        {s.where.items
          ? <div className={`q-steps${hasReasonArt(s.slug) ? ' s-why' : ''}`}><ol>{s.where.items.map(([t, d], i) => <li key={t} style={{ ['--i' as string]: i }}><ReasonArt slug={s.slug} i={i} /><span className="num">{String(i + 1).padStart(2, '0')}</span><b>{t}</b><p>{d}</p></li>)}</ol></div>
          : <p className="s-stm">{s.where.x}</p>}
      </In>

      <In className="wrap q-sec q-fqs" id="build">
        <div className="q-sec__l"><p className="q-kick">The system</p><h2 className="h2">{s.builds.h}</h2><Screen s={s} /></div>
        <ol className="s-builds">{s.builds.items.map((x, i) => <li key={x} style={{ ['--i' as string]: i }}><span className="num">{String(i + 1).padStart(2, '0')}</span>{x}</li>)}</ol>
        <div className="s-proof">
          <div className={`s-pgrid s-pgrid--${s.proof.length}`}>
            <div className="s-proof__h"><h2 className="h2"><mark>Proof</mark></h2><p>Each case and app shows its status. Screens run on sample data.</p></div>
            {s.proof.map((p, i) => <ProofCard key={p.href} p={p} i={i} />)}
          </div>
        </div>
      </In>

      <ExtraBlock s={s} />

      <In className="wrap q-sec q-fqs" id="faq">
        <div className="q-sec__l"><p className="q-kick">Questions</p><h2 className="h2">Before <mark>we talk</mark></h2></div>
        <Faq items={s.faq} />
      </In>

      <In className="wrap q-sec q-rel">
        <h2 className="q-h3">Other problems</h2>
        <div className="q-rel__grid s-others">{others.map((x, i) => (
          <a key={x.slug} className="q-relc" href={`solutions/${x.slug}.html${q}`} style={{ ['--i' as string]: i }}><NextPic href={`solutions/${x.slug}.html`} /><small>{x.n} · {x.label}</small><b>{x.menu}</b></a>))}
          <a className="q-relc" href={`solutions.html${q}`} style={{ ['--i' as string]: others.length }}><NextPic href="solutions.html" /><small>{INDEX.crumb}</small><b>See all six problems</b></a></div>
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
        <div className="wrap s-ih__tx">
        <nav className="x-crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><i aria-hidden="true">/</i><b aria-current="page">{INDEX.crumb}</b></nav>
        <h1 className="q-h1 s-h1">{INDEX.h1}</h1>
        <p className="q-lede">{INDEX.lede}</p>
        <RolePick role={role} pick={pick} />
        </div>
        <SixBlocks q={q} />
      </header>
      <In className="wrap q-sec s-list-sec">
        <ol className="s-list">{SOLUTIONS.map((s, i) => (
          <li key={s.slug} style={{ ['--i' as string]: i }}>
            <a className="s-card" href={`solutions/${s.slug}.html${q}`}>
              <Cover id={`page-${s.slug}`} className="s-card__pic" sizes="(max-width: 899px) 92vw, 672px" />
              <div className="s-card__tx">
                <h2>{s.label}</h2>
                <span className="s-card__q">“{s.question}”</span>
                <span className="s-card__b">{s.build}</span>
                {pre && <span className="s-card__r"><b>{pre.prefix}:</b> {s.roles[pre.id]}</span>}
              </div>
            </a>
          </li>))}</ol>
      </In>
      <In className="wrap q-sec">
        <Closing h="Not sure which one it is?"><a className="q-btn q-btn--ink" href="https://cal.com/wojciech-luszczynski/30-minutes" target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location="solutions_index">Book a call</a><a className="q-btn q-btn--ghost" href="contact.html">Write a brief</a></Closing>
      </In>
    </main>
  );
}
