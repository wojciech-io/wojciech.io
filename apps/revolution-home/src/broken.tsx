import './broken.css';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PROBLEMS, SOLUTION } from './data/broken';
import { BK_DEFS, BK_MODELS } from './data/broken-models';

/* Six problems as six tiles, set like the plans of Pick a way in. A tile shows the object of the problem, its figure
   today struck through and the figure after the fix under the name of what they measure, then the name, the fix in one sentence and the link to its page.
   On a computer the tile under the pointer comes forward and the other five dim; on a phone the tiles are one row to
   swipe. All six are in the page from the start. The figures are an example and the section says so. */

export function Broken({ ask }: { ask?: ReactNode }) {
  const [k, setK] = useState(0);
  const rail = useRef<HTMLUListElement>(null);
  useEffect(() => { if (location.hash === '#broken') document.getElementById('broken')?.scrollIntoView(); }, []);
  /* as a row to swipe, the tile in view is the current one */
  const onScroll = () => {
    const r = rail.current;
    if (!r || r.scrollWidth <= r.clientWidth + 1) return;
    const a = r.children[0] as HTMLElement, b = r.children[1] as HTMLElement;
    const at = Math.abs(r.scrollLeft), end = r.scrollWidth - r.clientWidth, N = PROBLEMS.length;
    setK(at >= end - 2 ? N - 1 : Math.max(0, Math.min(N - 1, Math.round(at / (Math.abs(b.offsetLeft - a.offsetLeft) || 1)))));
  };
  return (
    <section className="brk wrap" id="broken" aria-labelledby="brk-h">
      <svg className="brk__defs" width="0" height="0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<defs>${BK_DEFS}</defs>` }} />
      <div className="hs__top">
        <h2 className="hs__h2" id="brk-h">What is <mark>broken?</mark></h2>
        <p className="hs__lede">Find your problem. Each one shows today and after the fix.</p>
      </div>
      <ul className="brk__ts" ref={rail} onScroll={onScroll}>
        {PROBLEMS.map((p) => (
          <li key={p.slug} className="brk-t">
            <div className="brk-t__cover">
              <div className="brk-t__ob" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BK_MODELS[p.model] }} />
              <div className="brk-t__fig"><p className="brk-t__q">{p.ask}</p><dl>
                <div className="brk-t__was"><dt>Today</dt><dd><b>{p.today[0]}</b><span>{p.today[1]}</span></dd></div>
                <div className={p.fixed[0].length + p.fixed[1].length > 5 ? 'brk-t__now is-long' : 'brk-t__now'}><dt>After the fix</dt><dd><b data-one={p.fixed[0].startsWith('1') ? '' : undefined}>{p.fixed[0]}</b><span>{p.fixed[1]}</span></dd></div>
              </dl></div>
            </div>
            <div className="brk-t__body">
              <h3 className="brk-t__h" id={`brk-t-${p.slug}`}>{p.t}</h3>
              <p className="brk-t__p">{p.fix}</p>
              <a className="brk-t__go" id={`brk-go-${p.slug}`} href={SOLUTION(p.slug)} aria-labelledby={`brk-t-${p.slug} brk-go-${p.slug}`}>How I fix it</a>
            </div>
          </li>
        ))}
      </ul>
      <div className="brk__dots" aria-hidden="true">{PROBLEMS.map((p, i) => <i key={p.slug} data-on={i === k ? '' : undefined} />)}</div>
      <p className="brk__note">Sample data</p>
      {ask && <div className="brk__ask"><p>Something else? Write it in your own words.</p>{ask}</div>}
    </section>
  );
}
