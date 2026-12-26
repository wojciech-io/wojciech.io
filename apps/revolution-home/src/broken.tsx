import './broken.css';
import { useEffect, type ReactNode } from 'react';
import { PROBLEMS, SOLUTION } from './data/broken';
import { Obj } from './obj';

/* Six problems as six tiles, two of them wide. A tile is the name of the problem, one sentence about what is done with
   it, the object of the covers that stands for it, and one link that covers the whole tile. The visitor is here to find
   their own problem, so the name is the largest thing on a tile and nothing is numbered.
   The tile you point at or reach with the keyboard lights up and the other five step back (broken.css). */
export function Broken({ ask }: { ask?: ReactNode }) {
  useEffect(() => { if (location.hash === '#broken') document.getElementById('broken')?.scrollIntoView(); }, []);
  return (
    <section className="brk wrap" id="broken" aria-labelledby="brk-h">
      <div className="brk__top">
        <h2 className="h2" id="brk-h">What is <mark>broken?</mark></h2>
        <p className="brk__lead">Find your problem.<span>Each one shows what I do about it.</span></p>
      </div>
      <ul className="brk__grid">
        {PROBLEMS.map((p) => (
          <li key={p.slug} className={p.wide ? 'brk__c is-wide' : 'brk__c'}>
            <Obj n={p.ob} className="brk__ob" />
            <h3 id={`brk-t-${p.slug}`}>{p.t}</h3>
            <p>{p.fix}</p>
            <a className="brk__go" id={`brk-go-${p.slug}`} href={SOLUTION(p.slug)} aria-labelledby={`brk-t-${p.slug} brk-go-${p.slug}`}>How I fix it</a>
          </li>
        ))}
      </ul>
      {ask && <div className="brk__ask"><p>Something else? Write it in your own words.</p>{ask}</div>}
    </section>
  );
}
