/* The window of an app: one scene with one number and one visual, the decision on a card over it, ink and greys, lime
   only on the main button and the logo, a soft orange only for what is missing or late. The Library shows it as the cover
   of an app's card (AppCover). The Home shows the apps as cards of their own (app-cards.tsx). */
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { CAUSES, INTO, SPEND, SPRITE, WINDOWS, type Pair } from './data/app-windows';
import { DUE, LEADS, path, TODAY } from './data/hero-story';
import './apps.css';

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

/* Spendra: every campaign on the left, where its euros land on the right. 300 units high, 10 between two blocks. */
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
