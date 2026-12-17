/* Pick a way in: Audit, Build, Fractional operator (TRESC-HOME 3 and 5.3).
   A value that is still an open question is null, and null hides the whole line, never shows a bracket:
   the days a week of Fractional (question 10) and the "Most teams start here" badge (question 13).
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
  pts: (string | null)[];
  long: string | null;
  price: string | null;
  keep: string | null;
  cta: string;
};

export const PATHS: Path[] = [
  { id: 'audit', n: '01', pic: 'gauge', label: 'Audit', badge: null, h: 'Find where revenue leaks',
    pts: ['A map of your funnel, tools and owners', 'Your costliest leaks, ranked', 'A plan in the order to fix them'],
    long: '24 hours from access', price: 'On request', keep: 'The audit and the plan', cta: 'Start with an audit' },
  /* badge: "Most teams start here" waits for question 13 */
  { id: 'build', n: '02', pic: 'layers', label: 'Build', badge: null, h: 'Fix the leak with a working system',
    pts: ['Built inside your CRM, ads and forms', 'Agents that draft, people who approve', 'Tested on your data, handed over with docs'],
    long: 'Up to 4 weeks', price: 'On request', keep: 'The system and its code', cta: 'Book a call' },
  /* first point: "<days> a week inside your team" waits for question 10 */
  { id: 'fractional', n: '03', pic: 'bars', label: 'Fractional operator', badge: null, h: 'I run it with your team',
    pts: [null, 'Weekly numbers you can check', 'The next fix, chosen by what moved'],
    long: '4 months minimum, usually 6', price: 'On request', keep: 'A team that runs it without me', cta: 'Talk about a role' },
];

export function Paths() {
  return (
    <section className="hs wrap" id="paths" aria-labelledby="paths-h">
      <div className="hs__top">
        <p className="eyebrow">How we can work</p>
        <h2 className="hs__h2" id="paths-h">Pick a way in</h2>
        <p className="hs__lede">Start small and keep going only if the numbers move. Every path ends with something your team owns.</p>
      </div>
      <ol className="hs-paths">
        {PATHS.map((p) => {
          const rows = ([['How long', p.long], ['Price', p.price], ['You keep', p.keep]] as const).filter(([, v]) => v);
          return (
            <li key={p.id} className="hs-path">
              <p className="hs-path__k"><span><b translate="no">{p.n}</b> · {p.label}</span>{p.badge && <em className="hs-tag">{p.badge}</em>}</p>
              <Obj n={p.pic} className="hs-path__pic" />
              <h3 className="hs-path__h">{p.h}</h3>
              <ul className="hs-path__pts">{p.pts.filter((x): x is string => !!x).map((x) => <li key={x}>{x}</li>)}</ul>
              <dl className="hs-path__dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <a className="hs-btn" href={site.booking} target="_blank" rel="noopener" data-mp-cta="Book a call" data-mp-location={`paths_${p.id}`} data-book-path={p.id}>
                {p.cta}<Ph n="arrow-right" />
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
