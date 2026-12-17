/* The apps section: the switcher and a short text on the left, the app's window on the right, the way from data to your
   yes under it. The windows speak the language of the embedded demos (apps/revolution-demos/src/shared): one scene with
   one number and one visual, the decision on a card over it, ink and greys, lime only on the main button and the logo,
   a soft orange only for what is missing or late. Approving shows what changed, and the state before stays as a ghost.
   All four apps stay in the layout at once (one grid cell each), and both states of each text too, so neither a switch
   nor a decision moves the page. */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { APPS } from './showcase';
import { CAUSES, INTO, SPEND, SPRITE, WINDOWS, type Pair } from './data/app-windows';
import { DUE, LEADS, path, TODAY } from './data/hero-story';
import './apps.css';

type Copy = { h: string; p: string };
/* the strip under the card: each app's way from data to your yes, in four steps, each with its own small drawing in ink.
   The step that waits for you is outlined; once you approve in the window above, it fills and the rest of the way lights up. */
type Step = { v: string; t: string; d: string };
const FLOW: Record<string, Step[]> = {
  relora: [
    { v: 'notes', t: 'Call notes', d: '9 people, 4 companies' },
    { v: 'draft', t: 'Draft', d: 'Written the same hour' },
    { v: 'ok', t: 'You approve', d: 'Before anything is sent' },
    { v: 'send', t: 'Sent', d: 'From your own inbox' },
  ],
  adsai: [
    { v: 'split', t: 'Spend today', d: '€680 across 4 campaigns' },
    { v: 'leak', t: 'Outside your segments', d: '€166 of it' },
    { v: 'ok', t: 'You approve', d: 'Pause Generic software' },
    { v: 'back', t: 'Back to your segments', d: '€190 a day' },
  ],
  growth: [
    { v: 'drop', t: 'Return within 90 days', d: '24.8% to 18.0% in a year' },
    { v: 'rank', t: 'Causes', d: '4, ranked by size' },
    { v: 'ok', t: 'You approve', d: 'Cap Meta prospecting at 80%' },
    { v: 'test', t: 'Test', d: '90 days, from Mon 7 Dec' },
  ],
  woody: [
    { v: 'sources', t: 'Sources', d: 'Built from 11 sources' },
    { v: 'texts', t: 'Drafts', d: 'Newsletter, FAQ, blog, LinkedIn' },
    { v: 'voice', t: 'Voice fit', d: '96 out of 100' },
    { v: 'ok', t: 'You approve', d: 'Published only after your yes' },
  ],
};
/* the small drawings, 40 by 40, in currentColor */
const VIS: Record<string, ReactNode> = {
  notes: <><rect x="11" y="9" width="18" height="22" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M15 15h10M15 19h10M15 23h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  draft: <><path d="M10 14h14M10 19h18M10 24h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".45" /><path d="m24 29 7-7 2.5 2.5-7 7H24z" fill="currentColor" /></>,
  ok: <path d="m12 20.5 5.5 5.5L28.5 15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  send: <path d="M10 19.5 30 11l-7 19-4-8z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  split: <><rect x="8" y="17" width="10" height="6" rx="1" fill="currentColor" /><rect x="19" y="17" width="7" height="6" rx="1" fill="currentColor" opacity=".55" /><rect x="27" y="17" width="5" height="6" rx="1" fill="currentColor" opacity=".3" /></>,
  leak: <><rect x="8" y="17" width="15" height="6" rx="1" fill="currentColor" opacity=".3" /><rect x="24.6" y="17.6" width="7.8" height="4.8" rx=".8" fill="none" stroke="currentColor" strokeWidth="1.4" /></>,
  back: <><path d="M20 30V12m-6 6 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
  drop: <path d="M9 13c5 1 7 3 10 6s6 4 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  rank: <><rect x="9" y="12" width="22" height="3.5" rx="1" fill="currentColor" /><rect x="9" y="18" width="15" height="3.5" rx="1" fill="currentColor" opacity=".7" /><rect x="9" y="24" width="12" height="3.5" rx="1" fill="currentColor" opacity=".5" /><rect x="9" y="30" width="10" height="3.5" rx="1" fill="currentColor" opacity=".35" /></>,
  test: <><path d="M9 20h22" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" /><circle cx="9" cy="20" r="2.5" fill="currentColor" /><path d="M31 15v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  sources: <><rect x="13" y="10" width="16" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".4" /><rect x="10" y="13" width="16" height="20" rx="2" fill="var(--card)" stroke="currentColor" strokeWidth="1.6" /></>,
  texts: <><rect x="9" y="11" width="9.5" height="8" rx="1.5" fill="currentColor" /><rect x="21.5" y="11" width="9.5" height="8" rx="1.5" fill="currentColor" opacity=".6" /><rect x="9" y="22" width="9.5" height="8" rx="1.5" fill="currentColor" opacity=".6" /><rect x="21.5" y="22" width="9.5" height="8" rx="1.5" fill="currentColor" opacity=".6" /></>,
  voice: <><path d="M10 13h20M10 18h20M10 28h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".4" /><path d="M10 23h16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></>,
};
const COPY: Record<string, Copy> = {
  relora: {
    h: 'Replies, drafted from your notes',
    p: 'You talk to nine people at four companies. Relora reads your notes, drafts each answer and sends nothing until you approve it.',
  },
  adsai: {
    h: 'Every euro, mapped to a segment',
    p: 'AdsAI shows where today’s budget lands, finds the spend outside the segments you sell to and proposes one fix at a time.',
  },
  growth: {
    h: 'Why fewer patients come back',
    p: 'Growth B2C splits a drop in returning patients into causes, then turns the biggest one into a test you can approve.',
  },
  woody: {
    h: 'Texts in your brand voice',
    p: 'Woody writes the newsletter, the FAQ and the posts, scores each one against your voice and publishes only what you approve.',
  },
};

const I = ({ n }: { n: string }) => <svg className="aw-i" aria-hidden="true"><use href={`#ax-i-${n}`} /></svg>;
const Chev = () => <I n="chev" />;
const Logo = ({ k }: { k: string }) => <span className="aw-logo"><svg aria-hidden="true"><use href={`#ax-m-${k}`} /></svg></span>;
const pct = (v: number) => `${+v.toFixed(2)}%`;
const at = (o: Record<string, string | number>) => o as CSSProperties;
/* both states of a text share one cell; the one that is not true now is hidden from everyone */
const Two = ({ t, ok, c = '' }: { t: Pair; ok: boolean; c?: string }) => t[0] === t[1] ? <span className={c}>{t[0]}</span>
  : <span className={`aw-two ${c}`}><span aria-hidden={ok}>{t[0]}</span><span aria-hidden={!ok}>{t[1]}</span></span>;

/* Relora: how warm Daniel is since 19 October, and where it goes from today, with and without an answer */
const W = 790, warm = (v: number) => (92 - v) * 2.75, dp = LEADS[0];
const ahead = (v: number) => `M${TODAY} ${warm(dp.w)} C${TODAY + 48} ${warm(dp.w + (v > dp.w ? 2 : -4))} ${DUE - 52} ${warm(v + (v > dp.w ? 0 : 6))} ${DUE} ${warm(v)}`;
const dot = (x: number, v: number) => at({ left: pct(x / W * 100), top: pct(warm(v) / 2.3) });
function Warmth() {
  return (
    <div className="aw-warm">
      <div className="aw-plot">
        <svg className="aw-past" viewBox={`0 0 ${W} 230`} preserveAspectRatio="none" aria-hidden="true"><path d={path(dp.k, 1, warm)} /></svg>
        <svg className="aw-cool" viewBox={`0 0 ${W} 230`} preserveAspectRatio="none" aria-hidden="true"><path d={ahead(dp.fc)} /></svg>
        <svg className="aw-hold" viewBox={`0 0 ${W} 230`} preserveAspectRatio="none" aria-hidden="true"><path d={ahead(dp.hold)} /></svg>
        <i className="aw-now" style={at({ left: pct(TODAY / W * 100) })} />
        <i className="aw-dot" style={dot(TODAY, dp.w)} />
        <b className="aw-end aw-e48" style={dot(DUE, dp.fc)}>{dp.fc}</b><b className="aw-end aw-e87" style={dot(DUE, dp.hold)}>{dp.hold}</b>
      </div>
      <div className="aw-axis"><span style={at({ left: '27%' })}>2 Nov</span><span style={at({ left: '54%' })}>16 Nov</span><span style={at({ left: '81%' })}>Today</span><span>9 Dec</span></div>
    </div>);
}

/* AdsAI: every campaign on the left, where its euros land on the right. 300 units high, 10 between two blocks. */
const E = 270 / 680, sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const stack = (v: number[]) => v.map((x, i) => ({ y: sum(v.slice(0, i)) * E + i * 10, h: x * E }));
const FROM = stack(SPEND.map((c) => sum(c.to))), TO = stack(INTO.map((_, j) => sum(SPEND.map((c) => c.to[j]))));
const BANDS = SPEND.flatMap((c, i) => c.to.map((v, j) => {
  const y = FROM[i].y + sum(c.to.slice(0, j)) * E, z = TO[j].y + sum(SPEND.slice(0, i).map((o) => o.to[j])) * E, h = v * E;
  return { i, j, v, d: `M0 ${y.toFixed(1)}C50 ${y.toFixed(1)} 50 ${z.toFixed(1)} 100 ${z.toFixed(1)}V${(z + h).toFixed(1)}C50 ${(z + h).toFixed(1)} 50 ${(y + h).toFixed(1)} 0 ${(y + h).toFixed(1)}Z` };
})).filter((b) => b.v).sort((a, b) => Number(a.i === 1) * (1 + Number(a.j === 3)) - Number(b.i === 1) * (1 + Number(b.j === 3)));
const row = (r: { y: number; h: number }) => at({ top: pct(r.y / 3), height: pct(r.h / 3) });
function Spend({ ok }: { ok: boolean }) {
  return (
    <div className="aw-spend">
      <ul>{SPEND.map((c, i) => <li key={c.n} className={i === 1 ? 'aw-hot' : undefined} style={row(FROM[i])}><span>{c.n}</span>{i === 1 ? <Two t={['€190', '€0']} ok={ok} c="aw-v" /> : <b className="aw-v">€{sum(c.to)}</b>}</li>)}</ul>
      <div className="aw-band"><svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
        {BANDS.map((b) => <path key={`${b.i}${b.j}`} d={b.d} className={b.i === 1 ? (b.j === 3 ? 'aw-gen aw-out' : 'aw-gen') : b.j === 3 ? 'aw-out' : undefined} />)}
      </svg></div>
      <ul>{INTO.map((n, j) => <li key={n} className={j === 3 ? 'aw-hot' : undefined} style={row(TO[j])}>{j === 3 ? <Two t={['€166', '€36']} ok={ok} c="aw-v" /> : <Two t={[`€${sum(SPEND.map((c) => c.to[j]))}`, `€${sum(SPEND.map((c) => c.to[j])) - SPEND[1].to[j]}`]} ok={ok} c="aw-v" />}<span>{n}</span></li>)}</ul>
    </div>);
}

/* Growth: the way down from 24.8% to 18.0%, one step per cause, each as high as what it took */
const DROP = sum(CAUSES.map((c) => c[1]));
function Causes({ ok }: { ok: boolean }) {
  return (
    <ol className="aw-causes">{CAUSES.map(([n, v], i) => (
      <li key={n} className={i ? undefined : 'aw-hot'} style={at({ '--o': sum(CAUSES.slice(0, i).map((c) => c[1])) / DROP, '--h': v / DROP, '--i': i })}>
        <span className="aw-cn">{n}</span>
        <span className="aw-ct"><i />{i ? <b>−{v.toFixed(1)}</b> : <Two t={['−2.5', 'In test']} ok={ok} c="aw-cv" />}</span>
      </li>))}
    </ol>);
}

/* Woody: the text itself; the one line that does not sound like the brand is lit */
const OFF = 'Kindly provide a record of previously utilised parts.', FIX = 'Which parts did the last visit use?';
function Text({ ok }: { ok: boolean }) {
  return (
    <div className="aw-text">
      <h5>Book a field job right the first time, in four questions</h5>
      <ol><li>Where exactly is the job, and how do we get in?</li><li>What is broken, and since when?</li><li>Who is on site to sign off?</li>
        <li className="aw-hot"><Two t={[OFF, FIX]} ok={ok} /></li></ol>
    </div>);
}

/* what the decision rests on, per app */
const WHY: Record<string, ReactNode> = {
  relora: <><p className="aw-field">Hi Daniel, yes. The plan for 12 technicians is attached. Thursday at 10 works for a call with both dispatch leads.</p><p className="aw-src"><span>Call notes</span><span>Quote v2</span><span>Calendar</span></p></>,
  adsai: <><p>Most of its clicks come from searches outside your three segments.</p><p className="aw-diff"><s>€190</s><Chev /><b>€0 a day</b></p></>,
  growth: <><p>Prospecting spend doubled in May. The drop followed.</p><p className="aw-diff"><s>100%</s><Chev /><b>80%</b></p><p className="aw-fine">90 days, from Mon 7 Dec</p></>,
  woody: <div className="aw-lines"><p><s>{OFF}</s></p><p>{FIX}</p></div>,
};
const TILE: Record<string, ReactNode> = { relora: 'DP', adsai: <I n="pause" />, growth: <I n="flask" />, woody: <I n="mail" /> };

/* without `set` the window is a picture of itself: nothing in it can be pressed */
function Window({ k, ok, set }: { k: string; ok: boolean; set?: (v: boolean) => void }) {
  const w = WINDOWS[k], go = useRef<HTMLButtonElement>(null), undo = useRef<HTMLButtonElement>(null);
  /* the pressed button leaves, so the keyboard goes on to the one that takes its place */
  const press = (v: boolean) => { set?.(v); requestAnimationFrame(() => (v ? undo : go).current?.focus({ preventScroll: true })); };
  return (
    <div className={`aw-win${ok ? ' is-ok' : ''}`}>
      <div className="aw-bar"><h4>{w.title}</h4><Two t={w.crumb} ok={ok} /></div>
      <div className="aw-scene">
        <div className="aw-top">
          <div className="aw-big"><span>{w.label}</span><p><Two t={w.n} ok={ok} c="aw-num" /><Two t={w.unit} ok={ok} c="aw-unit" /></p></div>
          {w.note && <Two t={w.note} ok={ok} c={`aw-note${w.late ? ' is-late' : ''}`} />}
        </div>
        {k === 'relora' ? <Warmth /> : k === 'adsai' ? <Spend ok={ok} /> : k === 'growth' ? <Causes ok={ok} /> : <Text ok={ok} />}
      </div>
      <div className="aw-card">
        <div className="aw-who"><i>{TILE[k]}</i><span><b>{w.who}</b><small>{w.sub}</small></span></div>
        <h5>{w.ask}</h5>
        <div className="aw-why">{WHY[k]}</div>
        <div className="aw-act">
          {set ? <>
            <button ref={go} type="button" className="aw-btn" aria-hidden={ok} tabIndex={ok ? -1 : undefined} onClick={() => press(true)}>{w.go}</button>
            <div className="aw-done" aria-hidden={!ok}><span><I n="check" />{w.done}</span><button ref={undo} type="button" tabIndex={ok ? undefined : -1} onClick={() => press(false)}>Undo</button></div>
          </> : <span className="aw-btn">{w.go}</span>}
        </div>
      </div>
      <p className="aw-rule"><span className="aw-two"><I n="lock" /><I n="check" /></span><Two t={w.rule} ok={ok} /></p>
      {set && <span className="aw-sr" role="status">{ok ? w.rule[1] : ''}</span>}
    </div>);
}

/* the same window as the cover of a Library card; the page puts the sprite in once */
export const AppSprite = () => <div className="aw-sprite" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SPRITE }} />;
export const AppCover = ({ k }: { k: string }) => <div className="ax aw-still"><Window k={k} ok={false} /></div>;

export function Apps() {
  const [a, setA] = useState(0);
  const [picked, setPicked] = useState(false);
  const pick = (i: number) => { setA(i); setPicked(true); };
  const [ok, setOk] = useState<Record<string, boolean>>({});
  const tabs = useRef<(HTMLButtonElement | null)[]>([]), box = useRef<HTMLDivElement>(null);
  /* the first scene waits, undrawn, until the section is on screen */
  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) return;
    el.dataset.wait = '';
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.wait; io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const key = (e: KeyboardEvent, i: number) => {
    const d = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (i + (getComputedStyle(e.currentTarget).direction === 'rtl' ? -d : d) + APPS.length) % APPS.length;
    pick(n); tabs.current[n]?.focus();
  };
  const st = (i: number) => (i === a ? 'aw-on' : 'aw-off');
  return (
    <div className={`ax${picked ? ' is-picked' : ''}`} ref={box}>
      <div className="aw-sprite" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <div className="aw-prod">
        <div className="aw-side">
          <div className="aw-seg" role="tablist" aria-label="Apps">{APPS.map((x, i) => (
            <button key={x.k} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`ax-tab-${x.k}`} aria-controls={`ax-panel-${x.k}`}
              aria-selected={i === a} tabIndex={i === a ? 0 : -1} onClick={() => pick(i)} onKeyDown={(e) => key(e, i)}>{x.name}</button>))}
          </div>
          <div className="aw-descs">{APPS.map((x, i) => (
            <div key={x.k} className={`aw-desc ${st(i)}`} id={`ax-panel-${x.k}`} role="tabpanel" aria-labelledby={`ax-tab-${x.k}`} aria-hidden={i !== a} inert={i !== a}>
              <div className="aw-dm"><Logo k={x.k} /><span className={`aw-st ${x.state === 'Live demo' ? 'aw-live' : 'aw-proto'}`}>{x.state}</span></div>
              <h3>{COPY[x.k].h}</h3>
              <p>{COPY[x.k].p}</p>
              <a className="aw-go" href={x.url}>{x.state === 'Live demo' ? 'Open the live demo' : 'Open the prototype'} <Chev /></a>
            </div>))}
          </div>
        </div>
        <div className="aw-view">{APPS.map((x, i) => (
          <div key={x.k} className={`aw-ui ${st(i)}`} aria-hidden={i !== a} inert={i !== a}><Window k={x.k} ok={!!ok[x.k]} set={(v) => setOk((o) => ({ ...o, [x.k]: v }))} /></div>))}
        </div>
      </div>
      <div className="aw-strips">{APPS.map((x, i) => {
        const yes = FLOW[x.k].findIndex((s) => s.v === 'ok');
        return (
          <div key={x.k} className={`aw-strip ${st(i)}${ok[x.k] ? ' is-ok' : ''}`} aria-hidden={i !== a} inert={i !== a}>
            <span className="aw-brand"><Logo k={x.k} /><span><b>{x.name}</b><small>Sample data</small></span></span>
            <ol className="aw-flow">{FLOW[x.k].map((s, j) => (
              <li key={s.t} className={j === yes ? 'aw-yes' : j > yes ? 'aw-next' : undefined}>
                <span className="aw-vis"><svg viewBox="0 0 40 40" aria-hidden="true">{VIS[s.v]}</svg></span>
                <span className="aw-step"><b>{s.t}</b><small>{s.d}</small></span>
              </li>))}
            </ol>
            <a className="aw-more" href={`app.html?app=${x.k}`}><span>How it works</span><i aria-hidden="true"><Chev /></i></a>
          </div>);
      })}
      </div>
    </div>
  );
}
