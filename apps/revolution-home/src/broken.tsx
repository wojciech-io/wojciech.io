import './broken.css';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PROBLEMS, SOLUTION } from './data/broken';

/* Six problems, one at a time. Each is a scene of two panels, Today and After the fix: a small drawing, one large figure
   and one sentence. The figures are an example and the first panel says so. Beside the scene stand the name of the
   problem, what is done with it and the link to its page.
   All six scenes are in the page from the start, so every language gets them from the build. On a computer one is shown
   and the bars and the two arrows change it; on a phone they are a row you swipe, and the same controls scroll it. */

type Scene = { today: [ReactNode, string, string]; fixed: [ReactNode, string, string] };

const Pill = ({ as, children }: { as?: 'ghost' | 'lime'; children: string }) => <span className={as ? `brk-pl is-${as}` : 'brk-pl'}>{children}</span>;
const Col = ({ v, h, l, dots = 0, lime }: { v: string; h: number; l: string; dots?: number; lime?: boolean }) => (
  <div>
    <b>{v}</b>
    <i className={lime ? 'is-lime' : undefined} style={{ height: `${h}cqw` }}>{Array.from({ length: dots }, (_, i) => <u key={i} />)}</i>
    <small>{l}</small>
  </div>
);
const Step = ({ l, v, w, as }: { l: string; v: string; w: number; as?: 'open' | 'lime' }) => (
  <div className={as ? `is-${as}` : undefined} style={{ width: `${w}%` }}><span>{l}</span><b>{v}</b></div>
);
const Rec = ({ n, children }: { n: string; children: ReactNode }) => <div><b>{n}</b>{children}</div>;

const SCENES: Record<string, Scene> = {
  'leads-go-cold': {
    today: [<div className="brk-g brk-tl"><div><Pill>Demo request</Pill><Pill as="ghost">No reply</Pill></div><p><i /><i /><i /></p></div>, '3 days', 'The buyer waits, then contacts a competitor.'],
    fixed: [<div className="brk-g brk-tl is-near"><div><Pill>Demo request</Pill><Pill as="lime">Reply</Pill></div><p className="is-one"><i /></p></div>, '1 h', 'From request to reply.'],
  },
  'ad-budget-leaks': {
    today: [<div className="brk-g brk-cl"><Col v="190" h={15} l="A" /><Col v="280" h={22} l="B" /><Col v="190" h={15} l="C" /></div>, '660', 'Euros a day on three campaigns. Nobody knows which one brings deals.'],
    fixed: [<div className="brk-g brk-cl"><Col v="190" h={15} l="3 deals" dots={3} /><Col v="280" h={22} l="0 deals" lime /><Col v="190" h={15} l="2 deals" dots={2} /></div>, '280', 'Euros a day went to the campaign with no deals. It is paused.'],
  },
  'funnel-drops': {
    today: [<div className="brk-g brk-fn"><Step l="Page" v="1000" w={100} /><Step l="Form" v="?" w={64} as="open" /><Step l="Sent" v="?" w={48} as="open" /></div>, '?', 'Traffic comes in, inquiries do not. Nobody knows where people drop off.'],
    fixed: [<div className="brk-g brk-fn"><Step l="Page" v="1000" w={100} /><Step l="Form" v="120" w={64} as="lime" /><Step l="Sent" v="90" w={48} /></div>, '880', 'Out of 1000 people, this many never start the form. Testing starts here.'],
  },
  'nobody-trusts-the-number': {
    today: [<div className="brk-g brk-cl"><Col v="482" h={22} l="Marketing" /><Col v="417" h={19} l="Sales" /><Col v="361" h={16.5} l="Finance" /></div>, '≠', 'Every team reports a different number.'],
    fixed: [<div className="brk-g brk-cl is-level"><Col v="417" h={19} l="Marketing" /><Col v="417" h={19} l="Sales" /><Col v="417" h={19} l="Finance" /></div>, '417', 'The same number in one report.'],
  },
  'crm-is-a-mess': {
    today: [<div className="brk-g brk-st is-three"><Rec n="ACME Inc."><span>no owner</span></Rec><Rec n="acme.com"><span>no owner</span></Rec><Rec n="Acme Ltd"><span>no owner</span></Rec></div>, '3×', 'The same customer in three records.'],
    fixed: [<div className="brk-g brk-st"><Rec n="Acme"><Pill as="lime">Owner: Anna</Pill></Rec></div>, '1×', 'One record, one owner, the full history.'],
  },
  'internal-tool': {
    today: [<div className="brk-g brk-nd"><b>Spreadsheet</b><s /><b>Email</b><s /><b>Notes</b></div>, '3×', 'You retype the same quote by hand.'],
    fixed: [<div className="brk-g brk-nd"><Rec n="Quote"><Pill as="lime">Approve</Pill></Rec></div>, '1×', 'You enter it once. Approval takes one click.'],
  },
};

const Panel = ({ s, fixed }: { s: [ReactNode, string, string]; fixed?: boolean }) => (
  <div className={fixed ? 'brk-pn is-fixed' : 'brk-pn'}>
    <div className="brk-pn__h">{fixed ? <span>After the fix</span> : <><span>Today</span><span>Example</span></>}</div>
    {s[0]}
    <div className="brk-pn__b"><div className={fixed ? 'brk-big' : 'brk-big is-grey'}>{s[1]}</div><p>{s[2]}</p></div>
  </div>
);
const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={back ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'} /></svg>
);

const N = PROBLEMS.length;
const isRow = () => matchMedia('(max-width: 899px)').matches;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Broken({ ask }: { ask?: ReactNode }) {
  const [k, setK] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => { if (location.hash === '#broken') document.getElementById('broken')?.scrollIntoView(); }, []);

  /* phone: the scene at the start edge of the row is the current one */
  useEffect(() => {
    const r = rail.current;
    if (!r) return;
    const sync = () => {
      if (!isRow()) return;
      const rtl = getComputedStyle(r).direction === 'rtl';
      const box = r.getBoundingClientRect();
      let best = 0, d = Infinity;
      [...r.children].forEach((a, i) => {
        const b = a.getBoundingClientRect();
        const x = Math.abs(rtl ? box.right - b.right : b.left - box.left);
        if (x < d) { d = x; best = i; }
      });
      if (Math.abs(r.scrollLeft) >= r.scrollWidth - r.clientWidth - 2) best = N - 1;
      setK(best);
    };
    r.addEventListener('scroll', sync, { passive: true });
    return () => r.removeEventListener('scroll', sync);
  }, []);

  const go = (i: number) => {
    if (i < 0 || i >= N) return;
    const r = rail.current;
    if (r && isRow()) {
      const a = r.children[i] as HTMLElement, rtl = getComputedStyle(r).direction === 'rtl';
      const box = r.getBoundingClientRect(), b = a.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(r).scrollPaddingInlineStart) || 0;
      r.scrollBy({ left: rtl ? b.right - box.right + pad : b.left - box.left - pad, behavior: calm() ? 'auto' : 'smooth' });
    } else setK(i);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    e.preventDefault();
    go(k + ((e.key === 'ArrowRight') !== rtl ? 1 : -1));
  };

  return (
    <section className="brk wrap" id="broken" aria-labelledby="brk-h">
      <div className="brk__top">
        <h2 className="h2" id="brk-h">What is <mark>broken?</mark></h2>
        <p className="brk__lead">Find your problem.<span>Each one shows what I do about it.</span></p>
      </div>
      <div className="brk__ctl" onKeyDown={keys}>
        <div className="brk__seg">
          {PROBLEMS.map((p, i) => <button key={p.slug} type="button" aria-label={p.t} aria-current={i === k ? 'true' : undefined} onClick={() => go(i)} />)}
        </div>
        <span className="brk__n" aria-hidden="true">{k + 1} / {N}</span>
        <div className="brk__ar">
          <button type="button" aria-label="Previous problem" disabled={k === 0} onClick={() => go(k - 1)}><Arrow back /></button>
          <button type="button" aria-label="Next problem" disabled={k === N - 1} onClick={() => go(k + 1)}><Arrow /></button>
        </div>
      </div>
      <div className="brk__rail" ref={rail} tabIndex={0} role="group" aria-label="Six problems" onKeyDown={keys}>
        {PROBLEMS.map((p, i) => (
          <article key={p.slug} className={i === k ? 'brk__s is-on' : 'brk__s'}>
            <div className="brk__dip"><Panel s={SCENES[p.slug].today} /><Panel s={SCENES[p.slug].fixed} fixed /></div>
            <div className="brk__t">
              <h3 id={`brk-t-${p.slug}`}>{p.t}</h3>
              <p>{p.fix}</p>
              <a className="brk__go" id={`brk-go-${p.slug}`} href={SOLUTION(p.slug)} aria-labelledby={`brk-t-${p.slug} brk-go-${p.slug}`}>How I fix it</a>
            </div>
          </article>
        ))}
      </div>
      {ask && <div className="brk__ask"><p>Something else? Write it in your own words.</p>{ask}</div>}
    </section>
  );
}
