/* The eleven scenes of "Where I worked": each one a piece of the work that fits that job and no other.
   A scene has three states, data-b 0 to 2 on its root (career.tsx): .f1 comes in with the second beat, .f2 with the
   third, .o1 leaves with the second. Words on real interface parts only; everything else is bars and shapes. */
import type { CSSProperties, ReactNode } from 'react';
import { Ph } from './ph';

const v = (o: Record<string, string | number>) => o as CSSProperties;
const k = (n: number) => v({ '--k': n });
const Bar = ({ w, c = '' }: { w: string; c?: string }) => <i className={`bar ${c}`} style={{ width: w }} />;
const Win = ({ t, r, c = '', children }: { t: ReactNode; r?: ReactNode; c?: string; children: ReactNode }) => <div className={`win ${c}`}><div className="win__t"><b>{t}</b>{r}</div>{children}</div>;
const Ok = () => <i className="ok f2"><Ph n="check" s={12} /></i>;

/* from = the place in the list when nobody has scored it, to = the place the score gives it */
const ACC: [string, number, number, number][] = [['Telecom operator', 0, 3, .42], ['Cloud provider', 1, 0, .94], ['Chip maker', 2, 4, .24], ['Security vendor', 3, 1, .78], ['Data centre', 4, 2, .6]];
const Codilime = () => (<>
  <Win t="Accounts" r={<span className="f1">Lead score</span>} c="s-acc">
    <ol>{ACC.map(([n, a, b, s]) => <li key={n} className={b === 0 ? 'top' : ''} style={v({ '--a': a, '--b': b, '--s': s })}><i className="av" /><b>{n}</b><span className="sc"><i /></span></li>)}</ol>
  </Win>
  <div className="cd s-acc__call f2"><i className="dot" /><span><small>Call first</small><b>Cloud provider</b></span></div>
  <div className="cd s-acc__week f2" style={k(3)}><small>Weekly pipeline review</small><span className="days">{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</span></div>
</>);

const MSG = 'Your website, built by AI';
const Say = ({ w, n }: { w: string; n: number }) => <span className="say"><i className="bar o1" style={{ width: w }} /><b className="f1" style={k(n)}>{MSG}</b></span>;
const Webwave = () => (<>
  <div className="win s-www__site"><small>Website</small><Say w="62%" n={0} /><Bar w="48%" /><span className="btn-s f1" style={k(1)}>Start a trial</span><i className="shot"><img src="/revolution/h/foto/webwave-1-720.webp" alt="" loading="lazy" decoding="async" /></i></div>
  <div className="win s-www__mail"><small>Email</small><Say w="40%" n={3} /><Bar w="86%" /><Bar w="70%" /></div>
  <div className="win s-www__app"><small>Product</small><Say w="78%" n={6} /><span className="tools"><i /><i /><i /></span></div>
  <ol className="cd s-www__path f2">{['First visit', 'Trial start', 'Paid plan'].map((x) => <li key={x}><i />{x}</li>)}</ol>
</>);

const Shop = ({ b }: { b?: boolean }) => (
  <div className={`win s-shop__c${b ? ' is-b' : ''}`}>
    <svg className="pic" viewBox="0 0 160 106" aria-hidden="true"><ellipse className="sh" cx="80" cy="62" rx="46" ry="38" /><circle className="body" cx="80" cy="53" r="41" /><circle className="rim" cx="80" cy="53" r="36" /><circle className="eye" cx="80" cy="42" r="12" /><circle className="lid" cx="80" cy="42" r="7" /><rect className="key" x="73" y="66" width="14" height="5" rx="2.5" /></svg>
    <span className="ln"><Bar w="58%" c="ink" /><Bar w="22%" c="ink" /></span>
    {b ? <ul>{['Shipping', 'Returns', 'Reviews'].map((x, i) => <li key={x} className="f1" style={k(i * 2 + 3)}><Ph n="check" s={14} />{x}</li>)}</ul> : <><Bar w="90%" /><Bar w="74%" /></>}
    <span className="pay">Pay</span>
  </div>);
const Tekhuset = () => (<>
  <Shop /><Shop b />
  <div className="cd s-shop__m f2">{([['Ad spend', .5], ['Conversion', .7], ['Margin', .88]] as const).map(([n, s], i) => <span key={n} style={v({ '--s': s, '--k': i })}>{n}<i /></span>)}</div>
</>);

const MK = ['EU', 'UK', 'US', 'LATAM', 'UAE'];
const ROWS = ['Good lead', 'Weekly routine', 'Experiments'];
const PROOF = ['M3 17l5-6 4 4 8-9', 'M4 6h16v9H11l-4 4v-4H4z', 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z', 'M4 7h10M4 12h16M4 17h7', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c1-4 14-4 15 0'];
const Sentione = () => (
  <div className="win s-mk">
    <div className="s-mk__r is-h"><small /><span className="cells">{MK.map((m) => <b key={m} translate="no">{m}</b>)}</span></div>
    {ROWS.map((r, y) => <div key={r} className="s-mk__r"><small>{r}</small><span className="cells">{MK.map((m, x) => <i key={m} style={v({ '--x': ((x * 7 + y * 5) % 5) - 2, '--y': ((x * 3 + y * 4) % 5) - 2, '--w': .5 + ((x * 2 + y * 3) % 4) * .16, '--k': x + y })} />)}<em className="f1" style={k(y * 2 + 4)} /></span></div>)}
    <div className="s-mk__r is-proof"><small>Local proof</small><span className="cells">{PROOF.map((d, x) => <span key={x} className="f2" style={k(x * 1.5)}><svg viewBox="0 0 24 24" width="20" height="20"><path d={d} /></svg></span>)}</span></div>
  </div>);

const Gigroup = () => (<>
  <Win t="HR process map" c="s-hr">
    <div className="s-hr__g">
      <ul className="from">{[0, 1, 2, 3].map((i) => <li key={i}><Ph n="globe-simple" s={16} /><Bar w={['70%', '52%', '78%', '60%'][i]} /></li>)}</ul>
      <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">{[25, 75, 125, 175].flatMap((a) => [33, 100, 167].map((b) => <path key={`${a}${b}`} className={b === 100 ? 'hot' : ''} d={`M0 ${a}C50 ${a} 50 ${b} 100 ${b}`} />))}</svg>
      <ul className="to">{['Shared services', 'Recruiting', 'Delivery'].map((x, i) => <li key={x} className={i === 1 ? 'hot' : ''}><b>{x}</b>{i === 1 && <span className="f1" style={k(4)}>AI pilot</span>}</li>)}</ul>
    </div>
  </Win>
  <ul className="cd s-hr__who f2">{['Executives', 'Operations', 'Change leads', 'Local markets'].map((x, i) => <li key={x} className="f2" style={k(i * 2)}><i className="av"><Ph n="user" s={14} /></i>{x}</li>)}</ul>
</>);

const Getresponse = () => (
  <div className="win s-life">
    <svg viewBox="0 0 560 360" preserveAspectRatio="none" aria-hidden="true">
      <path className="q" d="M92 180H440" />
      <path className="p" d="M92 180C210 180 170 62 300 62H440" /><path className="p hot" d="M92 180H440" /><path className="p" d="M92 180C210 180 170 298 300 298H440" />
    </svg>
    <span className="n st"><Ph n="user" s={18} /><b>Signed up</b></span>
    {[0, 1, 2].map((i) => <i key={i} className="env o1" style={v({ '--i': i })}><Ph n="envelope-simple" s={18} /></i>)}
    {(['Onboarding', 'Trial to paid', 'Expansion']).map((x, y) => <span key={x} className={`n jn f1${y === 1 ? ' hot' : ''}`} style={v({ '--y': y, '--k': y * 2 + 2 })}><Ph n="envelope-simple" s={16} /><b>{x}</b></span>)}
    <i className="who"><Ph n="user" s={16} /></i>
  </div>);

const PORT = ['mq-cosmopolitan', 'mq-esquire', 'mq-harpersbazaar', 'mq-playboy'];
const SPARK = ['M0 14L10 9 20 12 30 4 40 8', 'M0 6L10 12 20 5 30 13 40 11', 'M0 12L10 12 20 7 30 8 40 3', 'M0 4L10 8 20 14 30 9 40 12'];
const Marquard = () => (<>
  <ul className="s-port">{Array.from({ length: 9 }, (_, i) => <li key={i} style={v({ '--x': i % 3, '--y': Math.floor(i / 3), '--k': i, '--r': `${((i * 5) % 7) - 3}deg`, '--ox': `${((i * 7) % 5) * 4 - 8}px`, '--oy': `${((i * 3) % 5) * 4 - 8}px` })}>{i < 4 ? <img src={`/revolution/h/img/${PORT[i]}.svg`} alt="" /> : <Bar w={['64%', '50%', '72%', '44%', '58%'][i - 4]} c="ink" />}<svg viewBox="0 0 40 16" preserveAspectRatio="none" aria-hidden="true"><path d={SPARK[i % 4]} /></svg></li>)}</ul>
  <Win t="Attribution report" c="s-port__r f1">
    <div className="cols">{[.46, .62, .38, .8, .55, .7, .42, .9, .64].map((h, i) => <i key={i} style={v({ '--s': h, '--k': i })} />)}</div>
    <ul>{['Editorial', 'Product', 'Sales'].map((x, i) => <li key={x} className="f2" style={k(i * 2)}><Ph n="check" s={14} />{x}</li>)}</ul>
  </Win>
</>);

const PINS: [number, number, boolean][] = [[18, 26, false], [34, 62, true], [12, 76, false], [50, 14, false], [44, 38, true], [26, 46, false], [56, 82, false]];
const Lilla = () => (<>
  <div className="win s-map">
    <svg viewBox="0 0 560 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className="park" d="M0 250C60 230 120 262 150 360H0z" /><path className="park" d="M330 0H470L430 78 340 60z" />
      <path className="riv" d="M-10 130C120 90 190 210 320 180S500 90 570 130" />
      <path className="rd" d="M-10 60L570 250M120-10L210 370M300-10L270 370M430-10L500 370M-10 300L570 320M-10 190L300 70 570 40" />
    </svg>
    {PINS.map(([x, y, hot], i) => <i key={i} className={`pin${hot ? ' hot' : ''}`} style={v({ left: `${x}%`, top: `${y}%`, '--k': i })} />)}
  </div>
  <div className="cd s-map__o f1"><img src="/revolution/h/foto/kolor/lilla-1-720.webp" alt="" loading="lazy" decoding="async" /><b>Flat for sale</b><Bar w="80%" /><Bar w="56%" /><span className="btn-s">Book a viewing</span></div>
  <div className="cd s-map__l f2" style={k(3)}><i className="dot" /><b>Good lead</b></div>
</>);

const Lodz = () => (<>
  <ul className="s-city__q">{['Residents', 'Media', 'Partners'].map((x, i) => <li key={x} className="cd" style={k(i)}><b>{x}</b><span><i className="o1">?</i><Ok /></span></li>)}</ul>
  <div className="s-city__poster f1"><img src="/revolution/h/foto/kolor/mbank-3-720.webp" alt="" loading="lazy" decoding="async" /><span><img src="/revolution/h/img/lodz.png" alt="" /></span></div>
  <div className="s-city__doc f1" style={k(3)}><small>Press release</small><Bar w="84%" c="ink" /><Bar w="100%" /><Bar w="92%" /><Bar w="96%" /><Bar w="60%" /></div>
  <div className="cd s-city__msg f2"><i className="dot" /><span><small>Public message</small><b>What happened. What we do next.</b></span></div>
</>);

const Mbank = () => (<>
  <div className="s-kit">
    <div className="poster f1"><img src="/revolution/h/img/mbank.svg" alt="" /><i className="big"><i /></i><Bar w="70%" /></div>
    <div className="leaf f1" style={k(3)}><span><small>Leaflet</small><Bar w="80%" /><Bar w="60%" /></span><span><i className="big" /></span><span><Bar w="70%" /><Bar w="90%" /><Bar w="50%" /></span></div>
    <div className="crib f1" style={k(6)}><small>For the branch team</small><Bar w="100%" /><Bar w="86%" /><Bar w="94%" /></div>
  </div>
  <ul className="s-br">{[0, 1, 2, 3, 4, 5].map((i) => <li key={i} style={k(i)}><svg viewBox="0 0 64 56" aria-hidden="true"><path className="wall" d="M6 14h52v40H6z" /><path className="roof" d="M3 6h58v11H3z" /><path className="door" d="M39 27h12v27H39z" /><path className="glass" d="M13 25h20v19H13z" /><rect className="offer" x="16" y="30" width="14" height="9" rx="1.5" /></svg></li>)}</ul>
</>);

const CODE: [string, number, string][] = [['<h1>', 34, '</h1>'], ['<img>', 0, ''], ['<p>', 52, ''], ['', 66, ''], ['', 40, '</p>']];
const Lcdnikp = () => (<>
  <div className="win s-class">
    <div className="code" translate="no" dir="ltr">{CODE.map(([a, w, z], i) => <span key={i} className={i ? 'f1' : ''} style={k(i * 3)}><u>{i + 1}</u>{a && <code>{a}</code>}{w ? <i className={`bar${i ? '' : ' f1'}`} style={{ width: `${w}%` }} /> : null}{z && <code className={i ? '' : 'f1'}>{z}</code>}</span>)}<em /></div>
    <div className="page"><b className="f1" style={k(1)}>My first page</b><i className="im f1" style={k(4)}><img src="/revolution/h/foto/kolor/lcdnikp-2-720.webp" alt="" loading="lazy" decoding="async" /></i><span className="f1" style={k(7)}><Bar w="96%" /></span><span className="f1" style={k(10)}><Bar w="88%" /></span><span className="f1" style={k(13)}><Bar w="54%" /></span></div>
  </div>
  <ul className="s-class__h">{['Office tools', 'Internet services', 'Publishing'].map((x, i) => <li key={x} className="cd f2" style={k(i * 2)}><Ph n="file" s={18} /><b>{x}</b></li>)}</ul>
</>);

export const SCENES: Record<string, () => ReactNode> = { codilime: Codilime, webwave: Webwave, tekhuset: Tekhuset, sentione: Sentione, gigroup: Gigroup, getresponse: Getresponse, marquard: Marquard, lilla: Lilla, lodz: Lodz, mbank: Mbank, lcdnikp: Lcdnikp };
