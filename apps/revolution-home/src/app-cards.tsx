/* Apps I built on the Home: four cards in one row, set like the tiles of What is broken. A card is a cover with one piece
   of the app's interface standing in the light (a white pane at an angle, one black chip, the lime glow behind it), then
   the mark, the name and the state, what the app does and one link that opens it. The figures on the covers are the
   sample data of the demos themselves (data/app-windows, data/hero-story). On a computer the card under the pointer
   comes forward and the other three dim; on a phone the cards are one row to swipe. */
import { useRef, useState, type ReactNode } from 'react';
import { APPS } from './showcase';
import { INTO, SPEND, SPRITE, WINDOWS } from './data/app-windows';
import { LEADS } from './data/hero-story';
import type { AppScene } from './data/next-pictures';
import { ICONS } from './icons.js';
import { DRAWN } from './app-drawings';
import './app-cards.css';
import './app-drawings.css';

const COPY: Record<string, { h: string; p: string }> = {
  relora: {
    h: 'Replies, drafted from your notes',
    p: 'You talk to nine people at four companies. Relora reads your notes, drafts each reply, and sends nothing until you approve it.',
  },
  adsai: {
    h: 'Every euro, mapped to a segment',
    p: 'Spendra shows where today’s budget lands, finds the spend outside the segments you sell to and proposes one fix at a time.',
  },
  growth: {
    h: 'Why fewer patients come back',
    p: 'Dacapo splits a drop in returning patients into causes, then turns the biggest one into a test you can approve.',
  },
  woody: {
    h: 'Texts in your brand voice',
    p: 'Woody writes the newsletter, the FAQ and the posts, scores each one against your voice and publishes only what you approve.',
  },
};

const Check = () => <svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" fill="#D2FF00" /><path d="m5.9 10.2 2.65 2.7 5.65-5.8" stroke="#0A0A0A" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Mail = ({ i, back }: { i: number; back?: boolean }) => (
  <div className={`apc-mail apc-pane${back ? ' is-back' : ''}`}>
    <i>{LEADS[i].i}</i><b>{LEADS[i].n}</b><small>{LEADS[i].at}</small>{back ? <u /> : <span>{LEADS[i].org}</span>}
  </div>);
/* today's euros per segment, summed over the campaigns: the last row is what lands outside of them */
const INTO_EUR = INTO.map((_, j) => SPEND.reduce((s, c) => s + c.to[j], 0));
const ROW = [
  <path key="a" d="M3 9v8h14V9M2 7l2-4h12l2 4M7.4 17v-5h5.2v5M2 7a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0A2.67 2.67 0 0 0 18 7Z" />,
  <path key="b" d="M3.5 3h13A1.5 1.5 0 0 1 18 4.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 12.5v-8A1.5 1.5 0 0 1 3.5 3ZM10 14v3M6 17h8" />,
  <path key="c" d="m10 2 8.4 4.3L10 10.5 1.6 6.3 10 2Zm-8.4 8 8.4 4.2 8.4-4.2M1.6 13.8 10 18l8.4-4.2" />,
];
const CURVE = 'M-70 109H-10C14 109 23 146 51 146C67 146 78 125 96 125C123 125 130 172 153 172C174 172 180 153 197 153C219 153 225 190 248 190C277 190 282 162 310 162C329 162 335 179 363 179H410';

const WEEKS = [52, 60, 48, 66, 62, 30, 26, 68, 74, 66, 72, 62, 58, 68];
const Hand = () => <svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" fill="#D2FF00" /><path d="M10 5.2V10l3.2 2" stroke="#0A0A0A" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" /></svg>;

const SCENE: Record<string, ReactNode> = {
  relora: <>
    <div className="apc-mails apc-f"><Mail i={1} back /><Mail i={0} /><Mail i={2} back /></div>
    <div className="apc-draft apc-chip apc-f"><Check /><span>{WINDOWS.relora.crumb[0]}</span></div>
    <svg className="apc-ptr apc-f" viewBox="0 0 34 39"><path d="M4.6 3.4 30.1 21l-11.6 1.7-5.9 11.6L4.6 3.4Z" fill="#D2FF00" stroke="#0A0A0A" strokeWidth="2" strokeLinejoin="round" /></svg>
  </>,
  adsai: <div className="apc-ledger apc-pane apc-f">
    {ROW.map((d, j) => (
      <div key={INTO[j]} className="apc-row"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">{d}</svg><span>{INTO[j]}</span><b>{INTO_EUR[j]}<small>EUR</small></b></div>))}
    <div className="apc-row is-out"><span>{INTO[3]}</span><b>{INTO_EUR[3]}<small>EUR</small></b></div>
  </div>,
  growth: <>
    <div className="apc-meas apc-f"><span>{WINDOWS.growth.crumb[0]}</span><b>18<small>%</small></b></div>
    <svg className="apc-trend apc-f" viewBox="0 0 330 238" fill="none" preserveAspectRatio="none">
      <defs>
        <linearGradient id="apc-area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="currentColor" stopOpacity=".14" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient>
        <radialGradient id="apc-flare"><stop stopColor="#D2FF00" stopOpacity=".83" /><stop offset="1" stopColor="#D2FF00" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M-80 120H410M-80 158H410M-80 196H410" stroke="currentColor" strokeOpacity=".115" strokeDasharray="3 4" />
      <path d={`${CURVE}V254H-70Z`} fill="url(#apc-area)" />
      <ellipse cx="248" cy="193" rx="80" ry="62" fill="url(#apc-flare)" />
      <path d="M248 118V245" stroke="currentColor" strokeOpacity=".52" strokeDasharray="3 3" />
      <path d={CURVE} stroke="currentColor" strokeWidth="2.7" />
      <circle cx="248" cy="190" r="13" fill="#D2FF00" opacity=".58" /><circle cx="248" cy="190" r="8" fill="#0A0A0A" stroke="#D2FF00" strokeWidth="3" />
    </svg>
    <div className="apc-delta apc-chip apc-f"><span>−6.8 pp</span></div>
  </>,
  woody: <>
    <div className="apc-sheet apc-pane is-back apc-f" />
    <div className="apc-sheet apc-pane apc-f">
      <div className="apc-tools">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinejoin="round"><path d="M5 10V3h6a3.5 3.5 0 0 1 0 7H5v7h7a3.5 3.5 0 0 0 0-7h-1" /></svg>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="m12.2 3-4.4 14M8 3h8M4 17h8" /></svg>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M5 3v6a5 5 0 0 0 10 0V3M4 17.5h12" /></svg>
        <i />
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M2 4h16M2 8h11M2 12h16M2 16h9" /></svg>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M6 4h12M6 10h12M6 16h12M2 4h.3M2 10h.3M2 16h.3" /></svg>
      </div>
      <div className="apc-type"><b>Aa</b></div>
      <div className="apc-lines" />
    </div>
    <div className="apc-voice apc-pane apc-f">
      <svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="16.5" fill="#D2FF00" /><path d="m10.5 18.5 5 5 10-10.5" stroke="#0A0A0A" strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round" /></svg>
      <div><span>{WINDOWS.woody.label}</span><b>{WINDOWS.woody.n[0]}<small>{WINDOWS.woody.unit[0]}</small></b></div>
    </div>
  </>,
  /* sessions of the week beside the week before, the day so far in lime (gh.wojciech.io/demo) */
  weft: <>
    <div className="apc-meas apc-meas--weft apc-f"><span>Sessions, 14 to 20 May</span><b>9,970</b></div>
    <div className="apc-days apc-f">{WEEKS.map((h, j) => <i key={j} className={j === 13 ? 'is-out' : j > 6 ? 'is-now' : ''} style={{ height: `${h}%` }} />)}</div>
    <div className="apc-week apc-chip apc-f"><span>+8.2% in a week</span></div>
  </>,
  /* the words of the inquiry the agent acts on, and the person it waits for */
  vetta: <>
    <div className="apc-ask apc-pane is-back apc-f" />
    <div className="apc-ask apc-pane apc-f">
      <div className="apc-ask__who"><i>DK</i><b>Dana K.</b></div>
      <p dir="auto">Can we <mark>start next month</mark>?</p>
    </div>
    <div className="apc-wait apc-chip apc-f"><Hand /><span>To review</span></div>
  </>,
  /* three feeds, one of them two days short, so the cost stays open */
  unisono: <>
    <div className="apc-meas apc-meas--open apc-f"><span>Cost per SQL, November</span><b>Pending</b></div>
    <div className="apc-feeds apc-f">{['Google Ads', 'LinkedIn', 'Meta'].map((n) => <div key={n} className={n === 'LinkedIn' ? 'is-late' : ''}><i dangerouslySetInnerHTML={{ __html: ICONS[n] }} /></div>)}</div>
    <div className="apc-late apc-chip apc-f"><span>29 and 30 Nov missing</span></div>
  </>,
};

/** The cover of one app on its own, for a card outside the Home: the Library, the proof cards, the next cards, the app pages. */
export const AppCover = ({ k, className = '' }: { k: AppScene; className?: string }) => (
  <div className={`apc apc-t__cover apc-one ${className}`} aria-hidden="true"><div className={`apc-sc apc-sc--${k}${DRAWN[k] ? ' k' : ''}`}>{SCENE[k] ?? DRAWN[k]}</div></div>
);

export function AppCards() {
  const [k, setK] = useState(0);
  const rail = useRef<HTMLUListElement>(null);
  /* as a row to swipe, the card in view is the current one */
  const onScroll = () => {
    const r = rail.current;
    if (!r || r.scrollWidth <= r.clientWidth + 1) return;
    const a = r.children[0] as HTMLElement, b = r.children[1] as HTMLElement;
    const at = Math.abs(r.scrollLeft), end = r.scrollWidth - r.clientWidth, N = APPS.length;
    setK(at >= end - 2 ? N - 1 : Math.max(0, Math.min(N - 1, Math.round(at / (Math.abs(b.offsetLeft - a.offsetLeft) || 1)))));
  };
  return (
    <div className="apc">
      <div className="apc__sprite" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <ul className="apc__ts" ref={rail} onScroll={onScroll}>
        {APPS.map((x) => (
          <li key={x.k} className="apc-t">
            <div className="apc-t__cover" aria-hidden="true"><div className={`apc-sc apc-sc--${x.k}`}>{SCENE[x.k]}</div></div>
            <div className="apc-t__body">
              <div className="apc-t__id">
                <span className="apc-t__mk"><svg aria-hidden="true"><use href={`#ax-m-${x.k}`} /></svg></span>
                <b id={`apc-n-${x.k}`}>{x.name}</b>
                <span className={x.state === 'Live demo' ? 'apc-t__st is-live' : 'apc-t__st'}>{x.state}</span>
              </div>
              <h3 className="apc-t__h">{COPY[x.k].h}</h3>
              <p className="apc-t__p">{COPY[x.k].p}</p>
              <a className="apc-t__go" id={`apc-go-${x.k}`} href={x.url} aria-labelledby={`apc-go-${x.k} apc-n-${x.k}`}>{x.state === 'Live demo' ? 'Open the live demo' : 'Open the prototype'}</a>
            </div>
          </li>
        ))}
      </ul>
      <div className="apc__dots" aria-hidden="true">{APPS.map((x, i) => <i key={x.k} data-on={i === k ? '' : undefined} />)}</div>
      <p className="apc__note">Sample data</p>
    </div>
  );
}
