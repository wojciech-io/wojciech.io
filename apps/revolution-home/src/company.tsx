/* One page per company under work/ (data/companies.ts). Built from the parts of the other inner pages (q-* in
   pages3.css); what is new is in company.css (co-*). Title and period come from the role in about.ts,
   the recommendations from its `references`, so neither is written twice. */
import './company.css';
import { NextPic } from './next-card';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { COMPANIES, companyHref } from './data/companies';
import { references, roles } from './data/about';
import { TALL } from './data/case-pictures';
import { Cover } from './covers';
import { Ph } from './ph';
import { Closing } from './closing';
import { tag } from './track';
import { Numbers } from './career';
import { LogoLink } from './logo-link';
import { SceneFilm } from './scene-film';
import { FILMS, SUBJECT } from './data/films';

const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ext = (h: string) => (/^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});

/* entry once, when a block comes into view (as on the other inner pages) */
function In({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (calm() || !('IntersectionObserver' in window)) { set(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <section ref={ref} className={`${className}${seen ? ' in' : ''}`}>{children}</section>;
}

export function CompanyPage() {
  const at = Math.max(0, COMPANIES.findIndex((x) => x.slug === document.body.dataset.company));
  const c = COMPANIES[at];
  const role = roles.find((r) => r.key === c.key)!;
  const next = COMPANIES[(at + 1) % COMPANIES.length];
  const said = (c.refs ?? []).map((n) => references.find((r) => r.name === n)).filter((r): r is (typeof references)[number] => !!r);
  const book = tag('Book a call', `company_${c.slug}`);
  const meta = (
    <dl className="q-meta">
      <div><dt>Role</dt><dd>{role.title}</dd></div>
      <div><dt>Period</dt><dd className="co-years">{role.period}</dd></div>
      <div><dt>Sector</dt><dd>{c.sector}</dd></div>
    </dl>
  );
  return (
    <main id="main" className="q-pg co-pg">
      {FILMS[c.slug] ? <header className={`co-hero${SUBJECT[c.slug] ? ' is-tall' : ''}`} style={SUBJECT[c.slug] ? { ['--subject' as string]: `${SUBJECT[c.slug]}vw` } : undefined}>
        <SceneFilm name={c.slug} lines={false} />
        <div className="wrap co-hero__tx">
          <nav className="x-crumbs" aria-label="Breadcrumb"><a href="cases.html">Cases</a><i aria-hidden="true">/</i><b aria-current="page">{c.name}</b></nav>
          <h1 className="q-h1">{c.h1}</h1>
          <p className="q-lede">{c.line ?? c.lede}</p>
        </div>
        <div className="wrap co-hero__who">
          <p>{role.logos[0] && <LogoLink l={role.logos[0]}><img src={role.logos[0].src} alt={role.logos[0].alt} /></LogoLink>}<span>{role.title}</span><span className="co-years">{role.period}</span><span>{c.sector}</span></p>
          {c.brands && <p><small>Brands</small>{c.brands.map((l) => <LogoLink key={l.src} l={l}><img src={l.src} alt={l.alt} style={{ height: l.h }} /></LogoLink>)}</p>}
        </div>
      </header> : <header className="wrap co-hd">
        <div className="q-lh__tx">
          <nav className="x-crumbs" aria-label="Breadcrumb"><a href="cases.html">Cases</a><i aria-hidden="true">/</i><b aria-current="page">{c.name}</b></nav>
          <h1 className="q-h1">{c.h1}</h1>
          <p className="q-lede">{c.lede}</p>
          {meta}
        </div>
        <figure className="co-pic">
          <Cover id={`work-${c.key}`} sizes="(min-width: 900px) 46vw, 100vw" />
          <figcaption>{role.logos.length
            ? role.logos.slice(0, 2).map((l) => <LogoLink key={l.src} l={l}><img className={TALL.includes(c.key) || l.tall ? 'is-tall' : undefined} src={l.src} alt={l.alt} /></LogoLink>)
            : <b>{c.name}</b>}</figcaption>
        </figure>
      </header>}

      <In className="wrap q-sec q-fqs">
        <div className="q-sec__l"><h2 className="h2">What I <mark>did</mark></h2></div>
        <div>
          {c.stats && <Numbers of={c.stats} />}
          <dl className="co-did">{c.did.map(([h, x], i) => <div key={h} style={{ ['--i' as string]: i }}><dt>{h}</dt><dd>{x}</dd></div>)}</dl>
        </div>
      </In>

      {said.length > 0 && <In className="wrap q-sec">
        <h2 className="h2 co-h2">People I <mark>worked with</mark></h2>
        <div className="co-said">{said.map((r) => (
          <figure key={r.name}>
            <blockquote>“{r.text}”</blockquote>
            <figcaption>
              {r.img && <img src={r.img} alt="" width="48" height="60" loading="lazy" decoding="async" />}
              <span><b>{r.name}</b><small>{r.role}</small><small>{r.rel}</small></span>
              <a href={r.li} target="_blank" rel="noopener" aria-label={`${r.name}, LinkedIn`}>LinkedIn <Ph n="arrow-up-right" /></a>
            </figcaption>
          </figure>))}</div>
      </In>}

      <In className="wrap q-sec q-rel">
        <h2 className="q-h3">Next up</h2>
        <div className="q-rel__grid">
          {(c.read ?? []).map(([k, h, href]) => <a key={href} className="q-relc" href={href} {...ext(href)}><NextPic href={href} /><small>{k}</small><b>{h}</b></a>)}
          {!c.read && <a className="q-relc" href="cases.html"><NextPic href="cases.html" /><small>Cases</small><b>Problems I fixed and what changed</b></a>}
          <a className="q-relc" href={companyHref(next.slug)} {...tag('Case', `company_${c.slug}`)}><NextPic href={companyHref(next.slug)} /><small>{next.name}</small><b>{next.h1}</b></a>
        </div>
      </In>

      <In className="wrap q-sec">
        <Closing h="Have a system worth fixing?"><a className="q-btn q-btn--ink" href={CAL} target="_blank" rel="noopener" {...book}>Book a call</a><a className="q-btn q-btn--ghost" href="contact.html">Write a brief</a></Closing>
      </In>
    </main>
  );
}
