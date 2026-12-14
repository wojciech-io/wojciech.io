/* r31: interactive inserts for an insight. Each one sits next to the paragraph it explains. All numbers are labelled sample data. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';

function useIn<T extends HTMLElement>(margin = '-15%') {
  const ref = useRef<T>(null);
  const [inn, set] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin }); ref.current && io.observe(ref.current); return () => io.disconnect(); }, [margin]);
  return [ref, inn] as const;
}
const Tag = ({ children }: { children: string }) => <span className="s-tag">{children}</span>;

/* reading progress, Ramp-style thin bar under the nav */
export function ReadBar() {
  const [p, setP] = useState(0);
  useEffect(() => { const f = () => { const el = document.querySelector('.z-art'); if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))); }; addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f); }, []);
  return <div className="s-read" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />;
}

/* 1. engagement vs fit: the same five leads, ranked two ways */
type Lead = { n: string; who: string; sig: string[]; eng: number; fit: number };
const LEADS: Lead[] = [
  { n: 'MS', who: 'Student, writing a thesis', sig: ['4 email opens', '3 blog visits'], eng: 78, fit: 10 },
  { n: 'HO', who: 'Head of Ops, 400-person logistics firm', sig: ['Pricing page once', 'Fits the ICP'], eng: 24, fit: 88 },
  { n: 'CA', who: 'Analyst at a competitor', sig: ['9 page views'], eng: 71, fit: 4 },
  { n: 'CT', who: 'CTO, mid-market SaaS', sig: ['Replied to an SDR', 'Buyer role'], eng: 32, fit: 82 },
  { n: 'MI', who: 'Marketing intern, agency', sig: ['2 ebooks', '1 webinar'], eng: 64, fit: 16 },
];
const LINE = 60;
export function Scorer({ before, after }: { before: { title: string; body: string }; after: { title: string; body: string } }) {
  const [fit, setFit] = useState(false);
  const [ref, inn] = useIn<HTMLElement>();
  const score = (l: Lead) => (fit ? Math.round(l.fit * 0.75 + l.eng * 0.25) : l.eng);
  const order = [...LEADS].sort((a, b) => score(b) - score(a));
  const routed = order.filter((l) => score(l) >= LINE).length;
  return (
    <figure ref={ref} className={`s-box s-score${inn ? ' in' : ''}`}>
      <header className="s-box__h"><div><Tag>Try it</Tag><b>Same five leads, two ways to score them</b></div>
        <div className="s-seg" role="tablist">{[false, true].map((v) => <button key={String(v)} role="tab" aria-selected={fit === v} className={fit === v ? 'on' : ''} onClick={() => setFit(v)}>{v ? after.title : before.title}</button>)}<i style={{ translate: fit ? '100% 0' : '0 0' }} /></div></header>
      <div className="s-score__list" style={{ height: LEADS.length * 64 }}>
        {LEADS.map((l) => { const i = order.indexOf(l); const s = score(l); const hot = s >= LINE; return (
          <div key={l.n} className={`s-lead${hot ? ' hot' : ''}`} style={{ translate: `0 ${i * 64}px` } as CSSProperties}>
            <i className="s-av">{l.n}</i>
            <span className="s-lead__t"><b>{l.who}</b><small>{l.sig.map((x) => <em key={x}>{x}</em>)}</small></span>
            <span className="s-lead__bar"><i style={{ width: inn ? `${s}%` : 0 }} /><u style={{ left: `${LINE}%` }} /></span>
            <b className="s-lead__n">{s}</b>
            <span className="s-lead__r">{hot ? 'Routed to sales' : 'Nurture'}</span>
          </div>); })}
      </div>
      <figcaption className="s-box__f"><b>{routed} of 5 cross the line.</b> {fit ? after.body : before.body}<small>Example leads, made up for this note.</small></figcaption>
    </figure>
  );
}

/* 2. video: custom player with chapters */
const CH: [number, string][] = [[0, 'Who sits in the room'], [1.6, 'Pull the last ten deals'], [3.2, 'Agree the threshold']];
export function Video() {
  const v = useRef<HTMLVideoElement>(null);
  const [play, setPlay] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(5);
  const toggle = () => { const el = v.current; if (!el) return; el.paused ? el.play() : el.pause(); };
  const seek = (s: number) => { const el = v.current; if (!el) return; el.currentTime = s; el.play(); };
  const cur = CH.reduce((a, c, i) => (t >= c[0] ? i : a), 0);
  return (
    <figure className="s-video">
      <div className={`s-video__stage${play ? ' is-play' : ''}`} onClick={toggle}>
        <video ref={v} src="/revolution/h/video/me-1.webm" poster="/revolution/h/video/start-frame.webp" muted loop playsInline preload="metadata"
          onPlay={() => setPlay(true)} onPause={() => setPlay(false)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setD(e.currentTarget.duration || 5)} />
        <button className="s-video__play" aria-label={play ? 'Pause' : 'Play'}>{play ? <svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg>}</button>
        <span className="s-video__k"><Tag>Video</Tag> The scoring workshop, step by step</span>
        <span className="s-video__bar"><i style={{ width: `${(t / d) * 100}%` }} />{CH.map(([s]) => <u key={s} style={{ left: `${(s / d) * 100}%` }} />)}</span>
      </div>
      <ol className="s-video__ch">{CH.map(([s, l], i) => <li key={l}><button className={i === cur && play ? 'on' : ''} onClick={() => seek(s)}><small>0:0{Math.floor(s)}</small>{l}</button></li>)}</ol>
      <figcaption>Placeholder clip. The recorded walkthrough goes here.</figcaption>
    </figure>
  );
}

/* 3. routing: a number in a field, against what happens when it crosses the line (after Ramp's before/after) */
const RUN: [string, string, string][] = [
  ['Score crosses 70', 'Head of Ops, Northwind Freight · 74', 'score'],
  ['Owner assigned', 'Territory rule: DACH mid-market → Lena', 'owner'],
  ['Task at the top of the list', 'Call today, context attached', 'task'],
  ['Slack ping to the owner', '#deals-dach · with the three reasons', 'ping'],
  ['First touch', '2 h 10 min after the crossing', 'done'],
];
const MESS: [string, string, number, number, number][] = [
  ['CRM field', 'lead_score: 74', 6, 14, -4], ['Spreadsheet', 'MQL export, Monday', 58, 6, 3], ['Email', 'Weekly MQL digest · 41 leads', 14, 60, 2],
  ['Marketing automation', 'Score updated nightly', 60, 58, -3], ['Sales list', 'Sorted by last activity', 34, 34, 1],
];
export function Routing() {
  const [after, setAfter] = useState(true);
  const [ref, inn] = useIn<HTMLElement>();
  const [n, setN] = useState(0);
  useEffect(() => { if (!inn || !after) return; setN(0); const id = setInterval(() => setN((x) => (x >= RUN.length + 2 ? 0 : x + 1)), 850); return () => clearInterval(id); }, [inn, after]);
  return (
    <figure ref={ref} className={`s-box s-route${after ? ' is-after' : ''}`}>
      <header className="s-box__h"><div><Tag>How it moves</Tag><b>{after ? 'The score triggers the work' : 'A number nobody acts on'}</b></div>
        <div className="s-seg">{['Score only', 'Score and routing'].map((l, i) => <button key={l} className={after === !!i ? 'on' : ''} onClick={() => setAfter(!!i)}>{l}</button>)}<i style={{ translate: after ? '100% 0' : '0 0' }} /></div></header>
      <div className="s-route__stage">
        {MESS.map(([k, v, x, y, r], i) => <span key={k} className="s-mess" style={{ left: `${x}%`, top: `${y}%`, rotate: `${r}deg`, transitionDelay: `${i * 40}ms` }}><small>{k}</small>{v}</span>)}
        {!after && <svg className="s-route__lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M20 24 C40 30 50 20 66 16 M26 66 C40 50 44 44 46 40 M70 64 C60 50 56 44 48 40" /></svg>}
        <div className="s-run" aria-live="polite">
          <p className="s-run__h"><i />New account crossed the line<small>Today, 09:14</small></p>
          <ol>{RUN.map(([t, d, k], i) => <li key={t} className={`${i < n ? 'ok' : ''}${i === n ? ' now' : ''}`} data-k={k}><b>{t}</b><small>{d}</small></li>)}</ol>
        </div>
      </div>
      <figcaption className="s-box__f">{after ? <><b>Two hours, not six days.</b> The crossing assigns an owner and puts the account first on their list, with the reasons.</> : <><b>Five places, one number, no owner.</b> The score is right and still changes nothing on Monday morning.</>}<small>Sample flow.</small></figcaption>
    </figure>
  );
}

/* 4. what to watch, as a small dashboard */
const BANDS: [string, number][] = [['A', 31], ['B', 14], ['C', 4], ['D', 1]];
export function Dash({ title, items }: { title: string; items: string[] }) {
  const [ref, inn] = useIn<HTMLElement>();
  const [hov, setHov] = useState(-1);
  const tiles = [
    <div key="0" className="s-bands">{BANDS.map(([b, v], i) => <span key={b}><i style={{ height: inn ? `${(v / 31) * 100}%` : 0, transitionDelay: `${i * 90}ms` }} /><b>{v}%</b><small>{b}</small></span>)}</div>,
    <div key="1" className="s-kpi"><b>2.4<small>h</small></b><svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M0 4 L20 8 L40 12 L60 20 L80 22 L100 26" /></svg><small>down from 31 h</small></div>,
    <div key="2" className="s-kpi s-kpi--ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" /><circle cx="20" cy="20" r="16" className="v" style={{ strokeDashoffset: inn ? 100.5 * 0.13 : 100.5 }} /></svg><b>87%</b></div>,
    <div key="3" className="s-kpi"><b>12%</b><p className="s-dis">{['Moved up: renewal talk', 'Moved down: no budget', 'Moved up: new CFO'].map((x) => <em key={x}>{x}</em>)}</p></div>,
    <div key="4" className="s-kpi"><p className="s-drift"><em className="up">Role +4</em><em className="up">Industry +2</em><em className="dn">Email opens −3</em></p></div>,
  ];
  return (
    <figure ref={ref} className={`s-box s-dash${inn ? ' in' : ''}`}>
      <header className="s-box__h"><div><Tag>Dashboard</Tag><b>{title}</b></div><span className="s-live"><i />Sample data</span></header>
      <div className="s-dash__grid">{items.map((x, i) => <section key={x} className={`s-tile${hov === i ? ' on' : ''}${i === 3 ? ' is-key' : ''}`} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(-1)}><small>{String(i + 1).padStart(2, '0')}</small><p>{x}</p>{tiles[i]}</section>)}</div>
    </figure>
  );
}

/* the numbered steps light up as you read them */
export function useStepSpy() {
  useEffect(() => {
    const els = [...document.querySelectorAll('.z-art .x-steps li')];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-35% 0px -45% 0px' });
    els.forEach((e) => io.observe(e)); return () => io.disconnect();
  }, []);
}
