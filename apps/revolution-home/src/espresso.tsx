/* AI Espresso (Wojciech, 16.12.2026: "generyczna, nie widać zaszytych wydań, utraciła swój charakter i ideę"). The idea:
   three AI stories with the first coffee. So the page opens on lime with three espressos, each with a maker's mark in the foam, and the
   middle is the inbox itself: every June issue in the list, the open one beside it with its three stories, each shown on
   the page it came from. Data: data/espresso.ts. The sign-up form stays in pages3.tsx. */
import './espresso.css';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { ISSUES, type Item } from './data/espresso';
import { ESP_MARKS } from './data/espresso-marks';
import { FOLLOW, SignUp } from './signup';
import { Ph } from './ph';
import { Podcast } from './podcast';

type MarkT = ComponentType<{ n: string; c?: string }>;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pic = (f: string) => `/revolution/h/espresso/${f}`;

/** The story's own source page, or the maker's mark where no page could be captured. */
function Source({ it, on, Mark }: { it: Item; on: boolean; Mark: MarkT }) {
  return (
    <div className={`es-src${on ? ' is-on' : ''}${it.shot ? '' : ' es-src--mk'}`} translate="no">
      {it.shot ? <img src={pic(`${it.shot}.webp`)} alt="" width="1200" height="675" loading="lazy" decoding="async" />
        : <>{ESP_MARKS[it.mk!] ? <i className="mark"><svg viewBox="0 0 24 24"><path d={ESP_MARKS[it.mk!]} /></svg></i> : /^(AWS|HubSpot|OpenAI|Vercel|Claude|GitHub|Gemini)$/.test(it.mk!) && <Mark n={it.mk!} />}{it.mk !== 'AWS' && <b>{it.mk}</b>}</>}
      {it.from && <span className="es-src__from">{it.from}</span>}
    </div>);
}

function Inbox({ Mark }: { Mark: MarkT }) {
  const box = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null);
  const [k, setK] = useState(0);
  const [i, setI] = useState(0);
  /* the open issue leafs through its three stories while it is on screen; the first click or key hands it over */
  const [play, setPlay] = useState(false);
  const mine = useRef(false);
  useEffect(() => {
    if (calm()) return;
    const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting && !mine.current), { threshold: .45 });
    io.observe(box.current!); return () => io.disconnect();
  }, []);
  useEffect(() => { if (!play) return; const t = setTimeout(() => setI((i + 1) % 3), 5000); return () => clearTimeout(t); }, [play, i, k]);
  const take = () => { mine.current = true; setPlay(false); };
  const open = (n: number) => {
    take(); setK(n); setI(0);
    const l = list.current!, b = l.children[n] as HTMLElement;
    if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });
  };
  const is = ISSUES[k];
  return (
    <div className="es-box" ref={box}>
      <div className="es-bar"><b translate="no">AI Espresso</b><span>June 2026</span></div>
      <div className="es-in">
        <ol className="es-list" ref={list} aria-label="Issues">{ISSUES.map((x, n) => (
          <li key={x.day}><button type="button" aria-pressed={n === k} onClick={() => open(n)}>
            <span className="es-day num">{x.day}</span><span className="es-list__t"><small>{x.tag}</small><b>{x.title}</b></span>
          </button></li>))}</ol>
        <article className="es-read" key={is.day} aria-label={is.title}>
          <header><p><time dateTime={`2026-06-${is.day}`}>{is.date}</time><span>{is.tag}</span></p><h3>{is.title}</h3></header>
          <div className="es-shots" aria-hidden="true">{is.items.map((it, n) => <Source key={n} it={it} on={n === i} Mark={Mark} />)}</div>
          <ol className="es-items">{is.items.map((it, n) => (
            <li key={n} className={n === i ? 'is-on' : ''}>
              <button type="button" aria-expanded={n === i} onClick={() => { take(); setI(n); }}><span className="num">{n + 1}</span><b>{it.h}</b></button>
              {it.line && <div className="es-more"><div><p>{it.line}</p><p className="es-why">{it.why}</p></div></div>}
              {n === i && play && <i className="es-run" key={`${k}-${i}`} aria-hidden="true" />}
            </li>))}</ol>
        </article>
      </div>
    </div>);
}

/**
 * The double opt-in link (apps/subscribe/functions/api/confirm.ts) lands here as ?confirmed=1; older emails go to
 * /subscribe/?confirmed=1, which _redirects forwards with the query. Read after the first render, so the
 * prerendered markup and hydration stay the same, then dropped from the address so a reload or a shared link
 * shows the form again.
 */
function useConfirmed() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get('confirmed') !== '1') return;
    setOn(true);
    history.replaceState(history.state, '', location.pathname + location.hash);
  }, []);
  return on;
}

export function NewsletterPage({ Mark }: { Mark: MarkT }) {
  const confirmed = useConfirmed();
  return (
    <main id="main" className="q-pg es">
      <header className="es-top">
        <div className="wrap es-top__in">
          <div className="es-top__tx">
            <p className="es-brand">AI Espresso</p>
            <h1 className="q-h1">AI moved <mark>overnight</mark></h1>
            <p className="q-lede">Three changes that affect GTM work, in your inbox on weekday mornings. Under three minutes.</p>
            {confirmed
              ? <div className="q-nlok" role="status"><b>You’re in. Thanks for confirming.</b><span>A short welcome note is on its way. The next issue lands on a weekday morning.</span></div>
              : <SignUp id="nl-top" />}
            <p className="q-small">Prefer Substack? <a href="https://substack.com/@wojciechluszczynski" target="_blank" rel="noopener">Read it there</a>.</p>
          </div>
          <a className="es-cup" href="#issues" aria-label="Read the June issues">
            <img src={pic('cups.webp')} srcSet={`${pic('cups-900.webp')} 900w, ${pic('cups.webp')} 1600w`} sizes="(min-width: 1436px) 890px, (min-width: 900px) 62vw, 114vw" alt="" width="1600" height="1600" fetchPriority="high" />
          </a>
        </div>
      </header>

      <Podcast at="newsletter" />

      <section className="wrap es-sec" id="issues">
        <div className="es-sec__h"><h2 className="h2">Taste it <mark>first</mark></h2><p className="q-p">Sixteen June issues. Three stories in each, with links to the source pages.</p></div>
        <Inbox Mark={Mark} />
      </section>

      <section className="wrap es-sec">
        <div className="es-sec__h"><h2 className="h2">Tools I <mark>follow</mark></h2><p className="q-p">The sources behind each issue.</p></div>
        <ul className="es-follow">{FOLLOW.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener"><Mark n={n} /><span>{n === 'GA4' ? 'Google Analytics' : n === 'Lemlist' ? 'lemlist' : n}</span></a></li>)}</ul>
      </section>

      <section className="wrap es-sec">
        <div className="q-book q-book--nl es-end">
          <img className="es-end__i" src={pic('cup-lime.webp')} alt="" width="800" height="800" loading="lazy" decoding="async" />
          <div><h2>Wake up briefed.</h2><p>Three things that matter in AI. Under three minutes.</p></div>
          <SignUp id="nl-end" />
        </div>
      </section>
    </main>
  );
}
