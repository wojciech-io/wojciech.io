/* Pick a way in: Audit, Build, Fractional operator (TRESC-HOME 3 and 5.3), side by side like the plans of a price list.
   Each plan is a coloured tab with a white card set into it: the time it takes where a price would stand, the promise,
   what you keep, the button, then what you get. The columns share their rows (subgrid), so the parts line up.
   The "Most teams start here" badge waits for question 13: null hides it.
   Every CTA is a Cal.com link tagged for analytics; BookDialog opens the two-step form with the path chip
   (data-mp-location paths_<id>), and the link still works with no script. */
import './home-sections.css';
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
    pts: ['A map of your funnel, tools and owners', 'Your costliest leaks, ranked', 'A plan in the order to fix them'],
    time: ['24', 'hours', 'from access'], keep: 'The audit and the plan', cta: 'Start with an audit' },
  /* badge: "Most teams start here" waits for question 13 */
  { id: 'build', n: '02', pic: 'layers', label: 'Build', badge: null, h: 'Fix the leak with a working system',
    pts: ['Built inside your CRM, ads and forms', 'Agents that draft, people who approve', 'Tested on your data, handed over with docs'],
    time: ['4', 'weeks', 'at most'], keep: 'The system and its code', cta: 'Book a call' },
  { id: 'fractional', n: '03', pic: 'bars', label: 'Fractional operator', badge: null, h: 'I run it with your team',
    pts: ['Weekly numbers you can check', 'The next fix, chosen by what moved'],
    time: ['4', 'months', 'minimum, usually 6'], keep: 'A team that runs it without me', cta: 'Talk about a role' },
];

/** The same for every path, so it is said once. */
const PRICE = 'On request';

export function Paths() {
  return (
    <section className="hs wrap" id="paths" aria-labelledby="paths-h">
      <div className="hs__top">
        <p className="eyebrow">How we can work</p>
        <h2 className="hs__h2" id="paths-h">Pick a way in</h2>
        <p className="hs__lede">Start small and keep going only if the numbers move. Every path ends with something your team owns.</p>
      </div>
      <ol className="hs-paths">
        {PATHS.map((p) => (
          <li key={p.id} className="hs-path">
            {/* the tab of the plan: its number and name, and the price, which is the same for all three */}
            <div className="hs-path__tab">
              <p className="hs-path__k"><span><b translate="no">{p.n}</b> · {p.label}</span></p>
              <dl className="hs-path__price"><dt>Price</dt><dd>{PRICE}</dd></dl>
            </div>
            <div className="hs-path__card">
              {/* each part is its own block, so a translation is three short strings and the figure stays a figure */}
              <Obj n={p.pic} className="hs-path__pic" />
              <div className="hs-path__time"><p className="hs-path__n">{p.time[0]}</p><p className="hs-path__u">{p.time[1]}</p><p className="hs-path__c">{p.time[2]}</p></div>
              <h3 className="hs-path__h">{p.h}</h3>
              <dl className="hs-path__keep"><Ph n="package" /><dt>You keep</dt><dd>{p.keep}</dd></dl>
              <a className="hs-btn hs-btn--ink" href={site.booking} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location={`paths_${p.id}`} data-book-path={p.id}>
                {p.cta}
              </a>
              <ul className="hs-path__pts">{p.pts.map((x) => <li key={x}><Ph n="check" />{x}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
