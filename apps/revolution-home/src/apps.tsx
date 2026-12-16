/* r43: the apps section after perk.com (mockup v8). App switcher and a short text on the left, the app's own window
   on the right, a proof strip under the card. The windows are drawn mockups on sample data, each with its own logo,
   icons and one visual; the app's colour lives only inside its window.
   All four apps stay in the layout at once (one grid cell each), so switching never changes the height of the page. */
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { APPS } from './showcase';
import { SPRITE, WINDOWS } from './data/app-windows';
import './apps.css';

type Copy = { h: string; p: string };
/* the strip under the card: each app's way from data to your yes, in four steps. Every step has its own small drawing;
   the step where you approve is the only lime one. Ink only, so the app's colour stays inside its window. */
type Step = { v: string; t: string; d: string };
const FLOW: Record<string, Step[]> = {
  relora: [
    { v: 'notes', t: 'Call notes', d: '9 people, 4 companies' },
    { v: 'draft', t: 'Draft', d: 'Written the same hour' },
    { v: 'ok', t: 'You approve', d: '2 waiting for you' },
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
    { v: 'ring', t: 'Voice fit', d: '96 out of 100' },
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
  leak: <><rect x="8" y="17" width="15" height="6" rx="1" fill="currentColor" opacity=".3" /><rect x="24.6" y="17.6" width="7.8" height="4.8" rx=".8" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M26 22.4l3.4-4.8M29.4 22.4l2.6-3.7" stroke="currentColor" strokeWidth="1.1" /></>,
  back: <><path d="M20 30V12m-6 6 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
  drop: <path d="M9 13c5 1 7 3 10 6s6 4 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  rank: <><rect x="9" y="12" width="22" height="3.5" rx="1" fill="currentColor" /><rect x="9" y="18" width="15" height="3.5" rx="1" fill="currentColor" opacity=".7" /><rect x="9" y="24" width="12" height="3.5" rx="1" fill="currentColor" opacity=".5" /><rect x="9" y="30" width="10" height="3.5" rx="1" fill="currentColor" opacity=".35" /></>,
  test: <><path d="M9 20h22" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" /><circle cx="9" cy="20" r="2.5" fill="currentColor" /><path d="M31 15v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  sources: <><rect x="13" y="10" width="16" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".4" /><rect x="10" y="13" width="16" height="20" rx="2" fill="var(--card)" stroke="currentColor" strokeWidth="1.6" /></>,
  texts: <><rect x="9" y="11" width="9.5" height="8" rx="1.5" fill="currentColor" /><rect x="21.5" y="11" width="9.5" height="8" rx="1.5" fill="currentColor" opacity=".6" /><rect x="9" y="22" width="9.5" height="8" rx="1.5" fill="currentColor" opacity=".6" /><rect x="21.5" y="22" width="9.5" height="8" rx="1.5" fill="currentColor" opacity=".6" /></>,
  ring: <><circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="3" opacity=".18" /><circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="3" pathLength="100" strokeDasharray="96 100" transform="rotate(-90 20 20)" /></>,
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

const Chev = () => <svg className="aw-i" aria-hidden="true"><use href="#ax-i-chev" /></svg>;
const Logo = ({ k }: { k: string }) => <span className="aw-logo"><svg aria-hidden="true"><use href={`#ax-m-${k}`} /></svg></span>;

export function Apps() {
  const [a, setA] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: KeyboardEvent, i: number) => {
    const d = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (i + d + APPS.length) % APPS.length;
    setA(n); tabs.current[n]?.focus();
  };
  const st = (i: number) => (i === a ? 'aw-on' : 'aw-off');
  return (
    <div className="ax">
      <div className="aw-sprite" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <div className="aw-prod">
        <div className="aw-side">
          <div className="aw-seg" role="tablist" aria-label="Apps">{APPS.map((x, i) => (
            <button key={x.k} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`ax-tab-${x.k}`} aria-controls={`ax-panel-${x.k}`}
              aria-selected={i === a} tabIndex={i === a ? 0 : -1} onClick={() => setA(i)} onKeyDown={(e) => key(e, i)}>{x.name}</button>))}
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
          <div key={x.k} className={`aw-ui ${st(i)}`} data-p={x.k} aria-hidden={i !== a} inert={i !== a} dangerouslySetInnerHTML={{ __html: WINDOWS[x.k] }} />))}
        </div>
      </div>
      <div className="aw-strips">{APPS.map((x, i) => (
        <div key={x.k} className={`aw-strip ${st(i)}`} aria-hidden={i !== a} inert={i !== a}>
          <span className="aw-brand"><Logo k={x.k} /><span><b>{x.name}</b><small>Sample data</small></span></span>
          <ol className="aw-flow">{FLOW[x.k].map((s) => (
            <li key={s.t} className={s.v === 'ok' ? 'aw-yes' : undefined}>
              <span className="aw-vis"><svg viewBox="0 0 40 40" aria-hidden="true">{VIS[s.v]}</svg></span>
              <span className="aw-step"><b>{s.t}</b><small>{s.d}</small></span>
            </li>))}
          </ol>
          <a className="aw-more" href={`app.html?app=${x.k}`}><span>How it works</span><i aria-hidden="true"><Chev /></i></a>
        </div>))}
      </div>
    </div>
  );
}
