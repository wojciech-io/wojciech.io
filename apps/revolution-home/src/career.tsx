/* Where I worked (About). One stage plays one job at a time in three beats: the question, what I built, how it ran.
   Under it the rail of all eleven jobs and, in the same columns, what each of them covered. The stage moves on by itself
   while it is on screen; a pointer or the keyboard on it holds the story, choosing a job or Pause stops it.
   With reduced motion nothing plays and every scene stands in its last state. */
import './career.css';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { roles } from './data/about';
import { COMPANIES, hrefOfRole } from './data/companies';
import { DISCIPLINES, STORIES } from './data/career';
import { SCENES } from './career-scenes';
import { tag } from './track';
import { Ph } from './ph';

const BEAT = [2600, 3400, 4400];
const JOBS = STORIES.map((s) => ({ ...s, role: roles.find((r) => r.key === s.key)!, co: COMPANIES.find((c) => c.key === s.key)! }));
const N = JOBS.length;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const v = (o: Record<string, string | number | undefined>) => o as CSSProperties;
/* two project names whose words mean something else elsewhere on the site (data retention, the search button) */
const SAY: Record<string, string> = { Retention: 'Keeping customers', Search: 'Search results' };
const FOTO = '/revolution/h/foto/';

function Logo({ i }: { i: number }) {
  const j = JOBS[i], l = j.role.logos[0];
  const img = l && <img className={`cr-logo is-${j.key}`} src={l.src} alt={j.role.company} />;
  /* a wide logo is too small to read in a narrow column, there its name is set in type */
  if (j.key === 'webwave') return <>{img}<b className="cr-wm is-narrow" translate="no">{j.role.company}</b></>;
  return j.short || !l ? <b className="cr-wm" translate="no">{j.short ?? j.role.company}</b> : img;
}
function Photo({ p, small, dir = '', c }: { p: string; small?: boolean; dir?: string; c?: string }) {
  const f = `${FOTO}${dir}${p}`;
  return <img className={c} src={`${f}-720.webp`} srcSet={small ? undefined : `${f}-720.webp 720w, ${f}-1200.webp 1200w`} sizes="(min-width: 900px) 64vw, 100vw" alt="" loading="lazy" decoding="async" />;
}

export function Career() {
  const [at, setAt] = useState(0);
  const [beat, setBeat] = useState(2);          /* the prerendered page shows the first story finished */
  const [run, setRun] = useState(false);        /* the beats of this story are playing */
  const [auto, setAuto] = useState(true);       /* and the next story follows */
  const [hold, setHold] = useState(false);
  const [live, setLive] = useState(false);      /* on screen */
  const [met, setMet] = useState<number[]>([0]); /* photos load with their story and one ahead */
  const [row, setRow] = useState<number | null>(null);
  const [col, setCol] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null);
  const begun = useRef(false);
  const sw = useRef<[number, number] | null>(null);

  const go = useCallback((i: number) => {
    const n = (i + N) % N;
    begun.current = true;
    setAt(n); setBeat(calm() ? 2 : 0); setRun(!calm());
    setMet((m) => Array.from(new Set([...m, n, (n + 1) % N])));
  }, []);
  const pick = (i: number) => { setAuto(false); go(i); };

  useEffect(() => {
    if (!stage.current) return;
    if (calm()) { setAuto(false); return; }
    const io = new IntersectionObserver(([e]) => {
      setLive(e.isIntersecting);
      if (e.isIntersecting && !begun.current) go(0);
    }, { threshold: .4 });
    io.observe(stage.current); return () => io.disconnect();
  }, [go]);

  useEffect(() => {
    if (!live || !run || (beat === 2 && (!auto || hold))) return;
    const t = setTimeout(() => (beat < 2 ? setBeat(beat + 1) : go(at + 1)), BEAT[beat]);
    return () => clearTimeout(t);
  }, [live, run, beat, at, auto, hold, go]);

  /* keep the chosen job in sight on the sideways rail of a phone, without moving the page */
  useEffect(() => {
    const r = rail.current, b = r?.children[at] as HTMLElement | undefined; if (!r || !b || r.scrollWidth <= r.clientWidth + 2) return;
    const d = b.getBoundingClientRect(), o = r.getBoundingClientRect();
    r.scrollBy({ left: d.left + d.width / 2 - o.left - o.width / 2, behavior: calm() ? 'auto' : 'smooth' });
  }, [at]);

  const rtl = () => (document.documentElement.dir === 'rtl' ? -1 : 1);
  const keys = (e: KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? at + rtl() : e.key === 'ArrowLeft' ? at - rtl() : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : null;
    if (to === null) return;
    e.preventDefault(); const n = (to + N) % N; pick(n); (rail.current?.children[n] as HTMLElement)?.focus({ preventScroll: true });
  };
  /* a job chosen far down the table brings the stage back into view */
  const show = (i: number) => {
    pick(i);
    const s = stage.current, r = s?.getBoundingClientRect(); if (s && r && r.bottom < innerHeight * .5) s.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  };
  const cell = (t: EventTarget) => { const c = (t as HTMLElement).closest<HTMLElement>('[data-c]'); return c ? Number(c.dataset.c) : null; };
  const seen = col ?? at;

  return (
    <div className="cr" ref={root} style={v({ '--i': at })} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHold(true); }} onPointerLeave={() => setHold(false)}
      onFocus={(e) => { if ((e.target as HTMLElement).matches(':focus-visible')) setHold(true); }} onBlur={() => setHold(false)}>
      <div className="cr-stage" ref={stage} onTouchStart={(e) => { sw.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={(e) => { const s = sw.current; sw.current = null; if (!s) return; const x = e.changedTouches[0].clientX - s[0], y = e.changedTouches[0].clientY - s[1]; if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.6) pick(at + (x < 0 ? 1 : -1) * rtl()); }}>
        <div className="cr-view" aria-hidden="true">
          {JOBS.map((j, i) => { const S = SCENES[j.key]; const on = i === at; return (
            <div key={j.key} className={`cr-sc is-${j.key}${on ? ' on' : ''}`} data-b={on ? beat : 2}>
              {met.includes(i) && <div className="cr-ph" style={v({ '--at': j.at ?? '50% 50%', '--zoom': j.zoom ?? 1 })}><Photo p={j.co.photo} small={j.co.small} /><Photo p={j.co.photo} small={j.co.small} dir="kolor/" c="kol" /></div>}
              <div className="cr-set"><S /></div>
            </div>); })}
        </div>
        <div className="cr-tx">
          {JOBS.map((j, i) => { const on = i === at; return (
            <div key={j.key} id={`cr-p-${j.key}`} role="tabpanel" aria-labelledby={`cr-t-${j.key}`} className={`cr-p${on ? ' on' : ''}`} inert={!on}>
              <p className="cr-who"><b>{j.role.company}</b><small dir="ltr">{j.role.period}</small><span>{j.role.title}</span></p>
              <h3>{j.co.h1}</h3>
              <ol className="cr-beats">{j.beats.map((t, b) => (
                <li key={t} className={`${b === beat ? 'is-at' : ''}${b < beat ? ' is-done' : ''}${on && run && live ? ' is-run' : ''}`} style={v({ '--t': `${BEAT[b]}ms` })}>
                  <button type="button" aria-current={on && b === beat ? 'step' : undefined} onClick={() => { setAuto(false); setRun(false); setBeat(b); }}><i aria-hidden="true" /><span>{t}</span></button>
                </li>))}</ol>
              <ul className="cr-did">{j.co.did.map(([h]) => <li key={h}>{SAY[h] ?? h}</li>)}</ul>
              <a className="cr-more" href={hrefOfRole(j.key)} {...tag('Case', `about_role_${j.key}`)}>See the whole job<Ph n="arrow-right" s={16} /></a>
            </div>); })}
        </div>
      </div>

      <div className="cr-low">
        <i className="cr-col" aria-hidden="true" />
        <div className="cr-ctl">
          <button type="button" aria-label="Previous job" onClick={() => pick(at - 1)}><Ph n="arrow-left" s={16} /></button>
          <button type="button" aria-label="Next job" onClick={() => pick(at + 1)}><Ph n="arrow-right" s={16} /></button>
          <button type="button" className="cr-play" aria-label="Play the stories one after another" aria-pressed={auto} onClick={() => { if (!auto) { if (beat === 2) go(at + 1); else setRun(true); } setAuto(!auto); }}><Ph n={auto ? 'pause-fill' : 'play-fill'} s={14} /></button>
        </div>
        <div className="cr-rail" role="tablist" aria-label="Jobs" ref={rail} onKeyDown={keys}>
          {JOBS.map((j, i) => (
            <button key={j.key} id={`cr-t-${j.key}`} type="button" role="tab" aria-selected={i === at} aria-controls={`cr-p-${j.key}`} tabIndex={i === at ? 0 : -1}
              className={`${i === at ? 'on' : ''}${row !== null ? (DISCIPLINES[row][1].includes(j.key) ? ' hot' : ' dim') : col === i ? ' hot' : ''}`}
              onClick={() => pick(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setCol(i); }} onPointerLeave={() => setCol(null)}>
              <span><Logo i={i} /></span><small dir="ltr">{j.role.period}</small>
            </button>))}
        </div>
        <ul className={`cr-mx${row !== null ? ' is-row' : ''}${col !== null ? ' is-col' : ''}`} aria-label="What each job covered" onPointerLeave={() => { setRow(null); setCol(null); }}
          onPointerOver={(e) => { if (e.pointerType === 'mouse') setCol(cell(e.target)); }} onClick={(e) => { const c = cell(e.target); if (c !== null) show(c); }}>
          {DISCIPLINES.map(([d, ks], y) => (
            <li key={d} className={`${ks.includes(JOBS[seen].key) ? 'lit' : ''}${row === y ? ' hot' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setRow(y); }}>
              <button type="button" aria-pressed={row === y} onClick={() => setRow(row === y ? null : y)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setRow(y); }} onBlur={() => setRow(null)}>{d}</button>
              {JOBS.map((j, x) => { const on = ks.includes(j.key); return (
                <div key={j.key} data-c={x} className={`${on ? 'on' : ''}${on && x < N - 1 && ks.includes(JOBS[x + 1].key) ? ' join' : ''}${x === seen ? ' at' : ''}`}>{on && <i role="img" aria-label={j.role.company} />}</div>); })}
            </li>))}
        </ul>
      </div>
    </div>
  );
}
