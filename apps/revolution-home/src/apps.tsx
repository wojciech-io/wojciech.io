/* r43: the apps section after perk.com (mockup v8). App switcher and a short text on the left, the app's own window
   on the right, a proof strip under the card. The windows are drawn mockups on sample data, each with its own logo,
   icons and one visual; the app's colour lives only inside its window.
   All four apps stay in the layout at once (one grid cell each), so switching never changes the height of the page. */
import { useRef, useState, type KeyboardEvent } from 'react';
import { APPS } from './showcase';
import { SPRITE, WINDOWS } from './data/app-windows';
import './apps.css';

type Copy = { h: string; p: string; figs: [string, string][]; line: string; fine: string };
const COPY: Record<string, Copy> = {
  relora: {
    h: 'Replies, drafted from your notes',
    p: 'You talk to nine people at four companies. Relora reads your notes, drafts each answer and sends nothing until you approve it.',
    figs: [['2 replies', 'waiting for your yes'], ['9 people', 'at four companies']],
    line: 'Each draft lists the notes it came from, so you can check a line before it goes out.',
    fine: 'Sample data. The people and companies are made up.',
  },
  adsai: {
    h: 'Every euro, mapped to a segment',
    p: 'AdsAI shows where today’s budget lands, finds the spend outside the segments you sell to and proposes one fix at a time.',
    figs: [['€166', 'outside your segments today'], ['1 campaign', 'causes most of it']],
    line: 'Pausing Generic software moves €190 a day back to the segments Fernwood sells to.',
    fine: 'Sample data from a made-up company.',
  },
  growth: {
    h: 'Why fewer patients come back',
    p: 'Growth B2C splits a drop in returning patients into causes, then turns the biggest one into a test you can approve.',
    figs: [['18.0%', 'come back within 90 days'], ['4 causes', 'behind the drop']],
    line: 'A year ago 24.8% of new patients paid for a second visit. One test waits for your yes.',
    fine: 'Sample data from a made-up clinic.',
  },
  woody: {
    h: 'Texts in your brand voice',
    p: 'Woody writes the newsletter, the FAQ and the posts, scores each one against your voice and publishes only what you approve.',
    figs: [['4 texts', 'waiting for your yes'], ['96', 'voice fit, out of 100']],
    line: 'Every text is scored against the Fernwood voice. Nothing is published until you approve it.',
    fine: 'Sample data from a made-up company.',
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
          <span className="aw-brand"><Logo k={x.k} />{x.name}</span>
          {COPY[x.k].figs.map(([b, s]) => <span key={b} className="aw-fig"><b>{b}</b><small>{s}</small></span>)}
          <p>{COPY[x.k].line}<small>{COPY[x.k].fine}</small></p>
          <a className="aw-go" href={`app.html?app=${x.k}`}>How it works <Chev /></a>
        </div>))}
      </div>
    </div>
  );
}
