/* Pick a way in: Audit, Build, Fractional operator (TRESC-HOME 3 and 5.3), as three plans of a price list that turn like a
   carousel. The plan in front is sharp; its neighbours stand turned and blurred behind it and come forward on a click, on
   the two round buttons, or when the keyboard reaches them. Each plan opens with a cover built like the covers of the
   articles: the object of the plan on a grey studio field with a lime glow, and the time it takes where a price would
   stand. Under it: the promise, what you keep, the button, then what you get. A plan is as wide as a card of Cases and
   is set like one (corner, edge, type), so the section reads as part of the same page.
   Under 1200px the plans are a row to swipe, and the line of marks under it follows the scroll.
   The "Most teams start here" badge waits for question 13: null hides it.
   Every CTA is a Cal.com link tagged for analytics; BookDialog opens the two-step form with the path chip
   (data-mp-location paths_<id>), and the link still works with no script. */
import './home-sections.css';
import { useRef, useState } from 'react';
import { site } from './data/site';
import type { ObjName } from './data/objects';
import { Obj } from './obj';
import { Ph } from './ph';

type Path = {
  id: 'audit' | 'build' | 'fractional';
  n: string;
  /** The object on the card (data/objects.ts). */
  pic: ObjName;
  label: string;
  badge: string | null;
  h: string;
  pts: string[];
  /** How long it takes: the figure, its unit, and the condition in a few words. */
  time: [string, string, string];
  keep: string;
  cta: string;
};

export const PATHS: Path[] = [
  { id: 'audit', n: '01', pic: 'gauge', label: 'Audit', badge: null, h: 'Find where revenue leaks',
    pts: ['A map of your funnel, tools and owners', 'Your costliest leaks, ranked', 'A step-by-step plan to fix them'],
    time: ['24', 'hours', 'from access'], keep: 'The audit and the plan', cta: 'Start with an audit' },
  /* badge: "Most teams start here" waits for question 13 */
  { id: 'build', n: '02', pic: 'layers', label: 'Build', badge: null, h: 'Fix the leak with a working system',
    pts: ['Built inside your CRM, ads and forms', 'Agents that draft, people who approve', 'Tested on your data, handed over with docs'],
    time: ['4', 'weeks', 'at most'], keep: 'The system and its code', cta: 'Book a call' },
  { id: 'fractional', n: '03', pic: 'bars', label: 'Fractional operator', badge: null, h: 'I run it with your team',
    pts: ['Weekly numbers you can check', 'The next fix, chosen by what moved'],
    time: ['4', 'months', 'minimum, usually 6'], keep: 'A team that runs it without me', cta: 'Talk about a role' },
];

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={back ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'} /></svg>
);

export function Paths() {
  const N = PATHS.length;
  const [k, setK] = useState(0);
  const rail = useRef<HTMLOListElement>(null);
  const go = (i: number) => setK(((i % N) + N) % N);
  /* as a row to swipe, the plan in view is the current one */
  const onScroll = () => {
    const r = rail.current;
    if (!r || r.scrollWidth <= r.clientWidth + 1) return;
    const a = r.children[0] as HTMLElement, b = r.children[1] as HTMLElement;
    const at = Math.abs(r.scrollLeft), end = r.scrollWidth - r.clientWidth;
    const i = at >= end - 2 ? N - 1 : Math.round(at / (Math.abs(b.offsetLeft - a.offsetLeft) || 1));
    setK(Math.max(0, Math.min(N - 1, i)));
  };
  return (
    <section className="hs hs--band wrap" id="paths" aria-labelledby="paths-h">
      <div className="hs__top">
        <p className="eyebrow">How we can work</p>
        <h2 className="hs__h2" id="paths-h">Pick a way in</h2>
      </div>
      <ol className="hs-paths" ref={rail} onScroll={onScroll}>
        {PATHS.map((p, i) => {
          let pos = i - k;
          if (pos > 1) pos -= N;
          if (pos < -1) pos += N;
          return (
            <li key={p.id} className="hs-path" data-pos={pos} onFocus={() => { if (i !== k) setK(i); }}>
              {/* the cover: the number and name of the plan, its object, and the time it takes */}
              <div className="hs-path__cover">
                <p className="hs-path__k"><span><b translate="no">{p.n}</b> · {p.label}</span></p>
                <Obj n={p.pic} className="hs-path__pic" />
                {/* each part is its own block, so a translation is three short strings and the figure stays a figure */}
                <div className="hs-path__time"><p className="hs-path__n">{p.time[0]}</p><p className="hs-path__u">{p.time[1]}</p><p className="hs-path__c">{p.time[2]}</p></div>
              </div>
              <div className="hs-path__body">
                <h3 className="hs-path__h">{p.h}</h3>
                <dl className="hs-path__keep"><Ph n="package" /><dt>You keep</dt><dd>{p.keep}</dd></dl>
                <a className="hs-btn hs-btn--ink" href={site.booking} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location={`paths_${p.id}`} data-book-path={p.id}>
                  {p.cta}
                </a>
                <ul className="hs-path__pts">{p.pts.map((x) => <li key={x}><Ph n="check" />{x}</li>)}</ul>
              </div>
              {/* a plan that stands behind comes forward on a click anywhere on it; the keyboard gets there through the links */}
              <button type="button" className="hs-path__turn" tabIndex={-1} aria-hidden="true" onClick={() => setK(i)} />
            </li>
          );
        })}
      </ol>
      <div className="hs-paths__nav">
        <button type="button" aria-label="Previous plan" onClick={() => go(k - 1)}><Arrow back /></button>
        <div className="hs-paths__dots" aria-hidden="true">{PATHS.map((p, i) => <i key={p.id} data-on={i === k ? '' : undefined} />)}</div>
        <button type="button" aria-label="Next plan" onClick={() => go(k + 1)}><Arrow /></button>
      </div>
    </section>
  );
}
