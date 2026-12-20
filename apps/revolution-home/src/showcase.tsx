/* r28: the apps the Perk way (one soft panel, pill tabs on the left, the real interface bleeding off the right edge, a proof strip under it)
   and certificate badges the Rippling way. Copy and shots come from pages/library/library.json (data/apps.json). */
import { useEffect, useRef, useState } from 'react';
import { AppUI } from './ui';
import APPS_DATA from './data/apps.json';
import { Ph } from './ph';

type Shot = { id: string; title: string; text?: string };
type App = { more?: [string, string]; k: string; q: string; name: string; icon: string; tag: string; sum: string; url: string; state: string; stack: string[]; data: string; shots: Shot[] };
const A = APPS_DATA as Record<string, { title: string; summary: string; stack: string[]; status: string; tagline: string; shots: Shot[]; facts: { label: string; value: string }[] }>;
const fact = (k: string, l: string) => A[k]?.facts?.find((f) => f.label === l)?.value ?? '';
export const APPS: App[] = [
  { k: 'relora', q: 'relora', name: 'Relora', icon: 'relora', tag: A.relora.tagline, sum: A.relora.summary, url: '/revolution/demos/relora/', state: 'Live demo', stack: A.relora.stack, data: fact('relora', 'Data'),
    shots: A.relora.shots },
  { k: 'adsai', q: 'spendra', name: 'Spendra', icon: 'adsai', tag: A.adsai.tagline, sum: A.adsai.summary, url: '/revolution/demos/spendra/', more: ['Format', fact('adsai', 'Format')], state: 'Live demo', stack: A.adsai.stack, data: fact('adsai', 'Data'),
    shots: A.adsai.shots },
  { k: 'growth', q: 'dacapo', name: 'Dacapo', icon: 'growth', tag: 'See the step where people stop', sum: A['growth-analytics-b2c'].summary, url: '/revolution/demos/dacapo/', more: ['State', fact('growth-analytics-b2c', 'State')], state: 'Prototype', stack: [], data: fact('growth-analytics-b2c', 'Data'),
    shots: [{ id: 'funnel', title: 'The funnel, step by step' }, { id: 'cohorts', title: 'Who comes back within 90 days' }, { id: 'change', title: 'What changed since last month' }] },
  { k: 'woody', q: 'woody', name: 'Woody', icon: 'woody', tag: A.woody.tagline, sum: A.woody.summary, url: '/revolution/demos/woody/', more: ['State', fact('woody', 'State')], state: 'Prototype', stack: [], data: fact('woody', 'Data'),
    shots: [{ id: 'review', title: 'Texts waiting for a decision' }, { id: 'text', title: 'One draft in the brand voice' }, { id: 'book', title: 'The brand book it writes from' }] },
];
/** The app of a `?app=` value: its public name (`spendra`), or the key it had before it got one (`adsai`). */
export const appOf = (q: string | null) => APPS.find((x) => x.q === q || x.k === q);
const DWELL = 4200;

export function Showcase({ theme }: { theme: string }) {
  const [a, setA] = useState(0);
  const [s, setS] = useState(0);
  const [hold, setHold] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const app = APPS[a];
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-15%' }); ref.current && io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!seen || hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => { if (s < app.shots.length - 1) setS(s + 1); else { setA((a + 1) % APPS.length); setS(0); } }, DWELL);
    return () => clearTimeout(t);
  }, [a, s, seen, hold, app.shots.length]);
  const pick = (i: number) => { setA(i); setS(0); };
  const total = app.shots.length;
  return (
    <div className={`pk${seen ? ' in' : ''}`} ref={ref} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="pk__panel">
        <div className="pk__l">
          <div className="pk__tabs" role="tablist" aria-label="Apps">
            {APPS.map((x, i) => (
              <button key={x.k} role="tab" aria-selected={i === a} className={i === a ? 'on' : ''} onClick={() => pick(i)}>
                <img src={`/revolution/h/screen/${x.icon}-mark.svg`} alt="" width="22" height="22" />{x.name}
                {i === a && <i className="pk__prog" key={a + '-' + s + (hold ? 'h' : '')} style={{ ['--p0' as string]: `${(s / total) * 100}%`, ['--p1' as string]: `${((s + 1) / total) * 100}%`, ['--d' as string]: `${DWELL}ms`, animationPlayState: hold || !seen ? 'paused' : 'running' }} />}
              </button>))}
          </div>
          <div className="pk__copy" key={app.k}>
            <span className="pk__state"><i />{app.state}</span>
            <h3>{app.tag}</h3>
            <p>{app.sum}</p>
            <ol className="pk__steps">{app.shots.map((x, i) => (
              <li key={x.id}><button type="button" className={i === s ? 'on' : ''} onClick={() => setS(i)}><span>{String(i + 1).padStart(2, '0')}</span>{x.title}</button></li>))}</ol>
            <span className="pk__acts"><a className="pk__go" href={app.url} target="_blank" rel="noopener">Open {app.name}</a><a className="pk__more" href={`app.html?app=${app.q}`}>How it works</a></span>
          </div>
        </div>
        <div className="pk__stage" aria-live="polite">
          <div className="pk__ui"><AppUI key={app.k + s} app={app.k} id={app.shots[s].id} /></div>
        </div>
      </div>
      <div className="pk__proof">
        <span className="pk__pmark"><img src={`/revolution/h/screen/${app.icon}-mark.svg`} alt="" width="34" height="34" /><b>{app.name}</b></span>
        <dl>
          <div><dt>State</dt><dd>{app.state}</dd></div>
          <div><dt>Data</dt><dd>{app.data || 'Sample data'}</dd></div>
          {app.stack.length ? <div><dt>Built with</dt><dd>{app.stack.join(', ')}</dd></div> : app.more && <div><dt>{app.more[0]}</dt><dd>{app.more[1]}</dd></div>}
        </dl>
        <a href="library.html">All apps in the Library</a>
      </div>
    </div>
  );
}

/* ---------- r29 before and after, after Ramp's home: "Systems that never spoke" and "Now sing together".
   An illustration of a typical B2B setup, not a client's data. ---------- */
export type MarkT = (p: { n: string }) => JSX.Element;
export const CHAOS: { x: number; y: number; w: number; r?: number; el: (M: MarkT) => JSX.Element }[] = [
  { x: 2, y: 6, w: 300, r: -2, el: () => <div className="ba-x ba-sheet"><p className="ba-x__bar">leads_FINAL_v7.xlsx</p><table><tbody>{[['Company', 'Source', 'Owner', 'Status'], ['Eastgate', 'Form', '?', 'New'], ['Northwind', 'Ads', 'Anna', 'New?'], ['Eastgate Ltd', 'Event', 'Marek', 'Lost'], ['Brightline', '?', '', 'Call'], ['Northwind Inc', 'Outbound', 'Anna', 'Dup']].map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div> },
  { x: 30, y: 2, w: 250, el: (M) => <div className="ba-x ba-chat"><span className="ba-av">A</span><div><small>Anna · Sales</small><b>Is this lead ours or marketing's?</b></div><i className="ba-x__src"><M n="Slack" /></i></div> },
  { x: 58, y: 8, w: 220, r: 2, el: (M) => <div className="ba-x ba-card"><p className="ba-x__h"><M n="HubSpot" />CRM</p><b className="ba-warn">312 duplicate contacts</b><small>Last cleaned: never</small></div> },
  { x: 82, y: 3, w: 170, el: (M) => <div className="ba-x ba-badge"><M n="Gmail" /><em>1,284</em></div> },
  { x: 78, y: 30, w: 230, r: -3, el: () => <div className="ba-x ba-pdf"><p className="ba-x__bar">ICP_definition_2023_FINAL.pdf</p><b>Ideal customer profile</b>{[90, 76, 84, 60, 70].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div> },
  { x: 33, y: 34, w: 260, el: () => <div className="ba-x ba-form"><p className="ba-x__h">Contact us</p><span>Name<em>Daniel Park</em></span><span>Company<em>Eastgate Utilities</em></span><b className="ba-err">Submitted 6 days ago · no reply</b></div> },
  { x: 4, y: 52, w: 260, r: 2, el: (M) => <div className="ba-x ba-card"><p className="ba-x__h"><M n="Google Ads" />Campaigns</p><div className="ba-kpi"><span><small>Cost per lead</small><b>€84</b></span><span><small>Leads in CRM</small><b className="ba-warn">0 synced</b></span></div></div> },
  { x: 62, y: 58, w: 250, el: (M) => <div className="ba-x ba-chat"><span className="ba-av ba-av--b">M</span><div><small>Marek · CEO</small><b>Why did pipeline drop in May?</b></div><i className="ba-x__src"><M n="Slack" /></i></div> },
  { x: 36, y: 70, w: 150, el: () => <div className="ba-x ba-folder"><span /><b>[OLD] scoring model</b></div> },
  { x: 84, y: 76, w: 180, r: 3, el: (M) => <div className="ba-x ba-card"><p className="ba-x__h"><M n="GA4" />Analytics</p><b>Conversions: (not set)</b></div> },
];
const RUNS = [
  { t: 'New lead from the web form', s: [
    { i: 'mail', l: 'Reading the form for company and intent', n: 0 },
    { i: 'link', l: 'Matched the account Eastgate Utilities', tag: 'HubSpot', n: 1 },
    { i: 'plus', l: 'Enriched: 240 people, two buying signals', tag: 'Clay', n: 2 },
    { i: 'gauge', l: 'Scored 82, inside the ICP', tag: 'Lead scoring', n: 3 },
    { i: 'pen', l: 'Drafted the reply from your notes and held it for you', tag: 'Waiting for your yes', n: 5 },
  ] },
  { t: 'Ad budget check, 07:00', s: [
    { i: 'chart', l: 'Pulled yesterday’s spend per campaign', tag: 'Google Ads', n: 4 },
    { i: 'alert', l: '€166 of €680 went outside the target segments', n: 3 },
    { i: 'link', l: 'Matched spend to leads and deals in the CRM', tag: 'HubSpot', n: 1 },
    { i: 'pen', l: 'Proposed pausing two queries, with the reason', tag: 'Waiting for your yes', n: 5 },
  ] },
  { t: 'A prospect replied', s: [
    { i: 'mail', l: 'Found the reply in the shared inbox', tag: 'Gmail', n: 0 },
    { i: 'link', l: 'Matched it to the open deal, stage Proposal', tag: 'HubSpot', n: 1 },
    { i: 'check', l: 'Updated the next step and the close date', n: 2 },
    { i: 'pen', l: 'Drafted the answer with the sources it used', tag: 'Waiting for your yes', n: 5 },
  ] },
];
const IC_PH = { mail: 'envelope-simple', link: 'link-simple', plus: 'plus', gauge: 'gauge', pen: 'pencil-simple', chart: 'chart-bar', alert: 'warning-circle', check: 'check', user: 'user' } as const;
export const Ic = ({ i }: { i: string }) => <Ph n={IC_PH[i as keyof typeof IC_PH]} s={16} />;
const SIDE: { h: string; body: (M: MarkT) => JSX.Element }[] = [
  { h: 'Inbox', body: (M) => <div className="ba-rows">{['Eastgate Utilities', 'Northwind', 'Brightline'].map((c, k) => <span key={c}><M n={k ? 'LinkedIn' : 'Gmail'} />{c}<em>{['now', '2h', '1d'][k]}</em></span>)}</div> },
  { h: 'Account match', body: (M) => <div className="ba-rows"><span><M n="HubSpot" />Eastgate Utilities<em>1 deal</em></span><span><M n="HubSpot" />Daniel Park<em>Ops lead</em></span></div> },
  { h: 'Enrichment', body: () => <div className="ba-rows">{[['Size', '240'], ['CRM', 'Pipedrive'], ['Hiring', 'Sales ops']].map(([a, b]) => <span key={a}>{a}<em>{b}</em></span>)}</div> },
  { h: 'Scoring', body: () => <div className="ba-bars">{[['Fit', 82], ['Intent', 64], ['Timing', 48]].map(([a, b]) => <span key={a}><small>{a}</small><i style={{ width: `${b}%` }} /></span>)}</div> },
  { h: 'Spend by segment', body: () => <div className="ba-cols">{[38, 62, 44, 80, 30, 56].map((h, k) => <i key={k} style={{ height: `${h}%` }} />)}</div> },
  { h: 'Review queue', body: () => <div className="ba-rows"><span>Reply to Eastgate<em className="ba-hold">Held</em></span><span>Pause 2 queries<em className="ba-hold">Held</em></span></div> },
];
export function BeforeAfter({ Mark }: { Mark: MarkT }) {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-20%' }); ref.current && io.observe(ref.current); return () => io.disconnect(); }, []);
  const R = RUNS[run];
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => { if (step < R.s.length) setStep(step + 1); else { setRun((run + 1) % RUNS.length); setStep(0); } }, step < R.s.length ? 900 : 2600);
    return () => clearTimeout(t);
  }, [seen, step, run, R.s.length]);
  const lit = step > 0 ? R.s[Math.min(step, R.s.length) - 1].n : -1;
  return (
    <div className="ba">
      <section className="ba-sec wrap" id="system">
        <div className="ba-head"><h2 className="h2">Tools that <mark>never talk</mark></h2><p>This is what one lead looks like before I come in: five tools, three owners, no answer.</p></div>
        <div className="ba-chaos" aria-hidden="true">
          <svg className="ba-lines" viewBox="0 0 100 100" preserveAspectRatio="none">{[[22, 20, 36, 10], [48, 12, 62, 16], [70, 18, 84, 10], [50, 44, 80, 38], [24, 60, 38, 46], [52, 48, 66, 62], [42, 74, 64, 70], [86, 46, 88, 78], [16, 36, 10, 52]].map(([a, b, c, d], k) => <path key={k} d={`M${a} ${b} Q ${(a + c) / 2 + (k % 2 ? 8 : -8)} ${(b + d) / 2 + (k % 2 ? -10 : 10)} ${c} ${d}`} />)}</svg>
          {CHAOS.map((c, k) => <div key={k} className="ba-chaos__it" style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w, animationDelay: `${k * -0.9}s` }}>{c.el(Mark)}</div>)}
        </div>
      </section>
      <section className="ba-sec wrap" ref={ref}>
        <div className="ba-head"><h2 className="h2">Now <mark>one pipeline</mark></h2><p>The same tools, wired into one flow. Agents do the steps, you approve what leaves the building.</p></div>
        <div className="ba-grid">
          {SIDE.slice(0, 3).map((c, k) => <div key={c.h} className={`ba-card2${lit === k ? ' on' : ''}`} style={{ gridArea: `s${k}` }}><p className="ba-x__h">{c.h}</p>{c.body(Mark)}</div>)}
          <div className="ba-run" style={{ gridArea: 'run' }}>
            <p className="ba-run__t" key={run}>{R.t}<em>Agent run</em></p>
            <ol>{R.s.map((x, k) => <li key={run + '-' + k} className={k < step ? 'in' : ''}><Ic i={x.i} /><span>{x.l}{x.tag && <b className={x.tag.startsWith('Waiting') ? 'is-hold' : ''}>{x.tag}</b>}</span></li>)}</ol>
          </div>
          {SIDE.slice(3).map((c, k) => <div key={c.h} className={`ba-card2${lit === k + 3 ? ' on' : ''}`} style={{ gridArea: `s${k + 3}` }}><p className="ba-x__h">{c.h}</p>{c.body(Mark)}</div>)}
        </div>
      </section>
    </div>
  );
}

/* r38 one pipeline lives in its own file; it borrows the scattered tools and the icons from here. */
export { Pipeline } from './pipeline';
