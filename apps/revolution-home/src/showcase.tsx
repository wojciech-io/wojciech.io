/* r28: the apps the Perk way (one soft panel, pill tabs on the left, the real interface bleeding off the right edge, a proof strip under it)
   and certificate badges the Rippling way. Copy and shots come from pages/library/library.json (data/apps.json). */
import { useEffect, useRef, useState } from 'react';
import { AppUI } from './ui';
import APPS_DATA from './data/apps.json';
import { cvData } from './data/cv';

type Shot = { id: string; title: string; text?: string };
type App = { more?: [string, string]; k: string; name: string; icon: string; tag: string; sum: string; url: string; state: string; stack: string[]; data: string; shots: Shot[] };
const A = APPS_DATA as Record<string, { title: string; summary: string; stack: string[]; status: string; tagline: string; shots: Shot[]; facts: { label: string; value: string }[] }>;
const fact = (k: string, l: string) => A[k]?.facts?.find((f) => f.label === l)?.value ?? '';
export const APPS: App[] = [
  { k: 'relora', name: 'Relora', icon: 'relora', tag: A.relora.tagline, sum: A.relora.summary, url: '/revolution/demos/relora/index.html', state: 'Live demo', stack: A.relora.stack, data: fact('relora', 'Data'),
    shots: A.relora.shots },
  { k: 'adsai', name: 'AdsAI', icon: 'adsai', tag: A.adsai.tagline, sum: A.adsai.summary, url: '/revolution/demos/adsai/index.html', more: ['Format', fact('adsai', 'Format')], state: 'Live demo', stack: A.adsai.stack, data: fact('adsai', 'Data'),
    shots: A.adsai.shots },
  { k: 'growth', name: 'Growth B2C', icon: 'growth', tag: 'See the step where people stop', sum: A['growth-analytics-b2c'].summary, url: '/revolution/demos/growth/index.html', more: ['State', fact('growth-analytics-b2c', 'State')], state: 'Prototype', stack: [], data: fact('growth-analytics-b2c', 'Data'),
    shots: [{ id: 'funnel', title: 'The funnel, step by step' }, { id: 'cohorts', title: 'Who comes back within 90 days' }, { id: 'change', title: 'What changed since last month' }] },
  { k: 'woody', name: 'Woody', icon: 'woody', tag: A.woody.tagline, sum: A.woody.summary, url: '/revolution/demos/woody/index.html', more: ['State', fact('woody', 'State')], state: 'Prototype', stack: [], data: fact('woody', 'Data'),
    shots: [{ id: 'review', title: 'Texts waiting for a decision' }, { id: 'text', title: 'One draft in the brand voice' }, { id: 'book', title: 'The brand book it writes from' }] },
];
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
                <img src={`/revolution/h/screen/${x.icon}-icon.svg`} alt="" width="22" height="22" />{x.name}
                {i === a && <i className="pk__prog" key={a + '-' + s + (hold ? 'h' : '')} style={{ ['--p0' as string]: `${(s / total) * 100}%`, ['--p1' as string]: `${((s + 1) / total) * 100}%`, ['--d' as string]: `${DWELL}ms`, animationPlayState: hold || !seen ? 'paused' : 'running' }} />}
              </button>))}
          </div>
          <div className="pk__copy" key={app.k}>
            <span className="pk__state"><i />{app.state}</span>
            <h3>{app.tag}</h3>
            <p>{app.sum}</p>
            <ol className="pk__steps">{app.shots.map((x, i) => (
              <li key={x.id}><button type="button" className={i === s ? 'on' : ''} onClick={() => setS(i)}><span>{String(i + 1).padStart(2, '0')}</span>{x.title}</button></li>))}</ol>
            <span className="pk__acts"><a className="pk__go" href={app.url} target="_blank" rel="noopener">Open {app.name} <i aria-hidden="true">→</i></a><a className="pk__more" href={`app.html?app=${app.k}`}>How it works</a></span>
          </div>
        </div>
        <div className="pk__stage" aria-live="polite">
          <div className="pk__ui"><AppUI key={app.k + s} app={app.k} id={app.shots[s].id} /></div>
        </div>
      </div>
      <div className="pk__proof">
        <span className="pk__pmark"><img src={`/revolution/h/screen/${app.icon}-icon.svg`} alt="" width="34" height="34" /><b>{app.name}</b></span>
        <dl>
          <div><dt>State</dt><dd>{app.state}</dd></div>
          <div><dt>Data</dt><dd>{app.data || 'Sample data'}</dd></div>
          {app.stack.length ? <div><dt>Built with</dt><dd>{app.stack.join(', ')}</dd></div> : app.more && <div><dt>{app.more[0]}</dt><dd>{app.more[1]}</dd></div>}
        </dl>
        <a href="library.html">All apps in the Library <i aria-hidden="true">→</i></a>
      </div>
    </div>
  );
}

/* ---------- certificate badges: the strongest six, filled like award badges.
   An official badge image dropped at assets/certs/<slug>.png replaces the drawn one. ---------- */
const ISSUER: Record<string, { c: string; c2: string; shape: 'shield' | 'hex' | 'round' | 'ribbon'; mark?: string; short: string }> = {
  Google: { c: '#1A73E8', c2: '#0B4FB3', shape: 'shield', mark: 'GA4', short: 'Google' },
  HubSpot: { c: '#FF7A59', c2: '#E2492A', shape: 'hex', mark: 'HubSpot', short: 'HubSpot' },
  Microsoft: { c: '#0F7BD8', c2: '#0A4F94', shape: 'round', short: 'Microsoft' },
  Reforge: { c: '#5B3FE0', c2: '#2E1C93', shape: 'shield', short: 'Reforge' },
  SEMrush: { c: '#FF642D', c2: '#C9400F', shape: 'hex', mark: 'Semrush', short: 'Semrush' },
  'Univ. Helsinki': { c: '#1E3A5F', c2: '#0B1B30', shape: 'ribbon', short: 'Helsinki' },
};
/* strongest first, for GTM, growth and AI work */
const TOP = ['Advanced Growth Series', 'GA4 Advanced Academy', 'Inbound Marketing Academy', 'Growth-Driven Design Academy', 'Elements of AI Certificate', 'Bing Ads Accredited Professional'];
const SHAPE = {
  shield: 'M60 4 L112 18 V70 C112 104 88 124 60 136 C32 124 8 104 8 70 V18 Z',
  hex: 'M60 4 L114 34 V104 L60 136 L6 104 V34 Z',
  round: 'M60 6 A64 64 0 1 1 59.9 6 Z',
  ribbon: 'M12 4 H108 V108 L60 136 L12 108 Z',
};
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const wrap = (t: string, n = 12) => t.split(' ').reduce<string[]>((l, w) => { const last = l[l.length - 1]; if (last && (last + ' ' + w).length <= n) l[l.length - 1] = last + ' ' + w; else l.push(w); return l; }, []);
function Drawn({ name, issuer }: { name: string; issuer: string }) {
  const s = ISSUER[issuer] ?? { c: '#0A0B07', c2: '#000', shape: 'shield' as const, short: issuer };
  const id = 'g' + slug(name);
  const lines = wrap(name.replace(/ Certificate$/, '').replace(/ Accredited Professional$/, ' Accredited')).slice(0, 3);
  const fs = Math.min(10.5, 92 / (Math.max(...lines.map((l) => l.length)) * 0.6));
  const y0 = 84 - (lines.length - 1) * 6.5;
  return (
    <svg viewBox="0 0 120 140" width="120" height="140" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.c} /><stop offset="1" stopColor={s.c2} /></linearGradient></defs>
      <path d={SHAPE[s.shape]} fill={`url(#${id})`} />
      <path d={SHAPE[s.shape]} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" transform="translate(60 70) scale(.88) translate(-60 -70)" />
      <circle cx="60" cy="36" r="13" fill="#fff" />
      <text x="60" y="61" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff" fillOpacity=".8" letterSpacing=".12em">{s.short.toUpperCase()}</text>
      {lines.map((l, i) => <text key={i} x="60" y={y0 + i * 12.5 + 4} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#fff">{l}</text>)}
      <path d="M30 108 H90 L84 115 L90 122 H30 L36 115 Z" fill="#fff" />
      <text x="60" y="118" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={s.c2} letterSpacing=".14em">CERTIFIED</text>
    </svg>
  );
}
/* r37: credentials as they are, not drawn award shields: the issuer's mark, the course, and a link to verify on LinkedIn.
   An official badge image at assets/certs/<slug>.png still takes the mark's place when it exists. */
const CERTS_URL = 'https://www.linkedin.com/in/wojciech-luszczynski/details/certifications/';
const MS = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M1 1h10.5v10.5H1z" /><path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z" /><path fill="#00A4EF" d="M1 12.5h10.5V23H1z" /><path fill="#FFB900" d="M12.5 12.5H23V23H12.5z" /></svg>;
function Badge({ name, issuer, Mark }: { name: string; issuer: string; Mark?: (p: { n: string }) => JSX.Element }) {
  /* r39: the drawn badge is back (shield, hex, seal or ribbon in the issuer's colours, the issuer's mark in the medallion),
     sized so the course name always fits inside the shape */
  const s = ISSUER[issuer];
  const logo = issuer === 'Microsoft' ? <MS /> : s?.mark && Mark ? <Mark n={s.mark} /> : <b style={{ color: s?.c2 }}>{(s?.short ?? issuer)[0]}</b>;
  return (
    <li className="bdg">
      <span className="bdg__art"><Drawn name={name} issuer={issuer} /><span className="bdg__logo">{logo}</span></span>
      <span className="bdg__cap"><b>{name.replace(/ Certificate$/, '')}</b><small>{issuer === 'Univ. Helsinki' ? 'University of Helsinki' : issuer}</small></span>
    </li>
  );
}
export function Badges({ Mark }: { Mark?: (p: { n: string }) => JSX.Element }) {
  const list = TOP.map((t) => cvData.certifications.find((c) => c.name === t)).filter(Boolean) as { name: string; issuer: string }[];
  return (
    <section className="bdgs wrap" id="certs" aria-labelledby="certs-h">
      <div className="bdgs__top"><p className="bdgs__h" id="certs-h">Certified in growth, analytics and AI</p><a href={CERTS_URL} target="_blank" rel="noopener">Verify on LinkedIn ↗</a></div>
      <ul className="bdgs__row">{list.map((c) => <Badge key={c.name} name={c.name} issuer={c.issuer} Mark={Mark} />)}</ul>
    </section>
  );
}

/* ---------- r29 before and after, after Ramp's home: "Systems that never spoke" and "Now sing together".
   An illustration of a typical B2B setup, not a client's data. ---------- */
type MarkT = (p: { n: string }) => JSX.Element;
const CHAOS: { x: number; y: number; w: number; r?: number; el: (M: MarkT) => JSX.Element }[] = [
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
const IC: Record<string, string> = {
  mail: 'M4 6h16v12H4ZM4 7l8 6 8-6', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  plus: 'M12 5v14M5 12h14', gauge: 'M5 17a7 7 0 1 1 14 0M12 17l4-5', pen: 'M5 19l1-4L16 5l3 3L9 18ZM14 7l3 3',
  chart: 'M5 19V9M10 19V5M15 19v-7M20 19v-4', alert: 'M12 4l9 16H3ZM12 10v4M12 17h.01', check: 'M5 12l5 5L19 7',
};
const Ic = ({ i }: { i: string }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={IC[i]} /></svg>;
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
          {CHAOS.map((c, k) => <div key={k} className="ba-chaos__it" style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w, rotate: `${c.r ?? 0}deg`, animationDelay: `${k * -0.9}s` }}>{c.el(Mark)}</div>)}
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

/* ---------- r38 one pipeline, after Ramp's "Systems that never spoke / Now sing together", as one scroll:
   the scattered tools with the manual handoffs written on the lines, then they fold into one window where one lead
   runs through six numbered steps at the pace you scroll. An illustration of a typical B2B setup, not a client's data. ---------- */
const HAND: [number, number, string, number?, number?][] = [
  [6, 0, 'export to a sheet', 10, 45], [0, 1, 'who owns this?', 27.5, 18], [5, 3, 'forwarded by hand', 51, 29], [3, 2, 'copied into the CRM'],
  [2, 4, 'checked against a 2023 PDF', 76, 25], [5, 8, 'scored by an old model', 52, 74], [9, 7, 'nobody trusts the number', 89, 69],
];
const H_EST = [150, 70, 80, 72, 120, 150, 90, 70, 80, 60];
const LOG: { mk?: string; i: string; t: string; chip: string }[] = [
  { mk: 'Gmail', i: 'mail', t: 'New form on the website from Daniel Park, ops lead at Eastgate.', chip: 'Contact form' },
  { mk: 'HubSpot', i: 'link', t: 'Eastgate Utilities already exists in HubSpot. No duplicate created.', chip: 'Eastgate Utilities' },
  { i: 'plus', t: 'Enriched the account: 240 people, hiring in sales ops.', chip: 'Company data' },
  { i: 'gauge', t: 'Scored against the ideal customer profile: fit 82, intent 64.', chip: 'ICP v3' },
  { mk: 'Slack', i: 'user', t: 'Routed to Anna, the DACH owner, with the account history.', chip: '#deals-dach' },
  { mk: 'Claude', i: 'pen', t: 'Reply drafted from your notes. Waiting for your approval.', chip: 'Draft reply' },
];
const RUN = LOG;
const BARS: [string, number][] = [['Fit with the ICP', 82], ['Buying intent', 64], ['Company size', 70], ['Timing', 48]];
const PPL = ['A', 'M', 'J', 'K', 'T'];
IC.user = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20a8 8 0 0 1 16 0';
const SIDE2: { h: string; body: (M: MarkT) => JSX.Element }[] = [
  SIDE[0], SIDE[1], SIDE[2], SIDE[3],
  { h: 'Owner', body: (M) => <div className="ba-rows"><span><span className="ba-av" style={{ width: 22, height: 22, fontSize: 11 }}>A</span>Anna Kowal<em>Sales</em></span><span><M n="Slack" />#deals-dach<em>now</em></span></div> },
  SIDE[5],
];
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
export function Pipeline({ Mark }: { Mark: MarkT }) {
  const ref = useRef<HTMLDivElement>(null);
  const calmNow = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [p, setP] = useState(calmNow ? 1 : 0);
  useEffect(() => {
    if (calmNow) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = ref.current!.getBoundingClientRect();
      setP(clamp01(-r.top / Math.max(1, r.height - innerHeight)));
    }); };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [calmNow]);
  const k = ease((p - 0.1) / 0.28);                                    /* 0 = scattered tools, 1 = one window */
  const n = Math.min(RUN.length + 1, Math.floor(clamp01((p - 0.4) / 0.5) * (RUN.length + 1.0001)));   /* steps shown */
  const cur = n >= 1 && n <= RUN.length ? n - 1 : -1;
  const ctr = (i: number) => [CHAOS[i].x + (i === 3 ? 72 : CHAOS[i].w) / 24, CHAOS[i].y + H_EST[i] / 13];
  return (
    <div className="pq" ref={ref} id="system">
      <div className="pq__stick wrap">
        <div className="pq__head">
          <h2 className="h2 pq__h" style={{ opacity: k < 0.5 ? 1 : 0 }} aria-hidden={k >= 0.5}>Tools that <mark>never talk</mark></h2>
          <h2 className="h2 pq__h" style={{ opacity: k < 0.5 ? 0 : 1 }} aria-hidden={k < 0.5}>Now <mark>one pipeline</mark></h2>
          <p className="pq__sub" style={{ opacity: k < 0.5 ? 1 : 0 }}>One lead before I come in: five tools, three owners, six days without a reply.</p>
          <p className="pq__sub" style={{ opacity: k < 0.5 ? 0 : 1 }}>Same lead, same tools, one flow. You approve what goes out.</p>
        </div>
        <div className="pq__stage">
          <div className="pq__chaos" aria-hidden="true" style={{ opacity: 1 - clamp01(k * 1.4), pointerEvents: 'none' }}>
            <svg className="pq__lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              {HAND.map(([f, t], i) => { const [a, b] = ctr(f), [c, d] = ctr(t); return <path key={i} d={`M${a} ${b} Q ${(a + c) / 2} ${(b + d) / 2 - 8} ${c} ${d}`} />; })}
            </svg>
            {CHAOS.map((c, i) => (
              <div key={i} className="pq__it" style={{ left: `${c.x + (40 - c.x) * k}%`, top: `${c.y + (30 - c.y) * k}%`, width: c.w, rotate: `${(c.r ?? 0) * (1 - k)}deg`, scale: `${1 - 0.45 * k}` }}>{c.el(Mark)}</div>
            ))}
            {HAND.map(([f, t, l, lx, ly], i) => { const [a, b] = ctr(f), [c, d] = ctr(t); return <em key={i} className="pq__hand" style={{ left: `${lx ?? (a + c) / 2}%`, top: `${ly ?? (b + d) / 2 - 4}%`, opacity: 1 - clamp01(k * 2.5) }}>{l}</em>; })}
          </div>
          <div className="pq__sys" style={{ opacity: clamp01((k - 0.35) / 0.5), visibility: k > 0.3 ? 'visible' : 'hidden' }}>
            <div className="pq__grid2" style={{ scale: `${0.96 + 0.04 * k}` }}>
              <div className="pq__col pq__col--edge" aria-hidden="true">
                <div className="pq__c"><small>Open leads</small>{['Northbay Clinic', 'Fernwood', 'Avery Admin', 'Kestrel Labs', 'Harbor & Co'].map((x, j) => <p key={x} className="pq__row"><span>{x}</span><em>{['€12,400', '€8,900', '€21,000', '€4,300', '€15,750'][j]}</em></p>)}</div>
                <div className="pq__c"><small>Last 90 days</small><p className="pq__row"><span>Forms</span><em>214</em></p><p className="pq__row"><span>Replied in a day</span><em>31%</em></p></div>
              </div>
              <div className="pq__col">
                <div className={`pq__c${n >= 1 ? ' in' : ''}${cur === 0 ? ' on' : ''}`}><small>Website form</small>
                  <p className="pq__from"><i>D</i><span><b>Daniel Park</b><em>Ops lead, Eastgate Utilities</em></span></p>
                  <p className="pq__quote">“Our HubSpot is a mess. Can you help us clean it up before Q1?”</p></div>
                <div className={`pq__c${n >= 2 ? ' in' : ''}${cur === 1 ? ' on' : ''}`}><small>Matching in HubSpot</small>
                  <p className="pq__row"><span><Mark n="HubSpot" />Eastgate Utilities</span><em className="ok">Existing account</em></p>
                  <p className="pq__row"><span><Mark n="HubSpot" />Eastgate GmbH</span><em>Different company</em></p></div>
                <div className={`pq__c${n >= 3 ? ' in' : ''}${cur === 2 ? ' on' : ''}`}><small>Enriching</small>
                  <div className="pq__nums"><span><b>240</b>people</span><span><b>3</b>open sales ops roles</span><span><b>DACH</b>region</span></div></div>
              </div>
              <div className="pq__col pq__col--main">
                <div className="pq__c pq__agent">
                  <p className="pq__agent-h">New lead from the contact form<em>{n > RUN.length ? 'Done in 4 min' : n ? `Step ${Math.min(n, RUN.length)} of ${RUN.length}` : 'Waiting'}</em></p>
                  <ol className="pq__log">{LOG.map((x, i) => (
                    <li key={i} className={(i < n ? 'in' : '') + (i === cur ? ' now' : '')}>
                      <span className="pq__ic">{i === cur ? <i className="pq__spin" /> : <Ic i={i < n ? 'check' : x.i} />}</span>
                      <span className="pq__lt">{x.t}<b>{x.mk && <Mark n={x.mk} />}{x.chip}</b></span>
                    </li>))}
                  </ol>
                  <p className={`pq__done${n > RUN.length ? ' in' : ''}`}><b>4 min</b> from the form to a reply ready to send<s>before: 6 days</s></p>
                  <p className={`pq__ask${n > RUN.length ? " out" : ""}`}><span>Ask about this lead</span><i><Ic i="plus" /></i></p>
                </div>
              </div>
              <div className="pq__col">
                <div className={`pq__c${n >= 4 ? ' in' : ''}${cur === 3 ? ' on' : ''}`}><small>Scoring</small>{BARS.map(([l, v]) => <p key={l} className="pq__bar2"><span>{l}<em>{n >= 4 ? v : ''}</em></span><i><i style={{ width: n >= 4 ? `${v}%` : '0%' }} /></i></p>)}</div>
                <div className={`pq__c${n >= 5 ? ' in' : ''}${cur === 4 ? ' on' : ''}`}><small>Routing</small>
                  <p className="pq__ppl">{PPL.map((x, j) => <i key={x} className={j === 0 && n >= 5 ? 'on' : ''}>{x}</i>)}</p>
                  <p className="pq__row"><span><Mark n="Slack" />Anna Kowal, DACH</span><em className={n >= 5 ? 'ok' : ''}>{n >= 5 ? 'Notified' : 'Owner'}</em></p></div>
                <div className={`pq__c${n >= 6 ? ' in' : ''}${n >= 6 ? ' on' : ''}`}><small>Draft reply</small>
                  <p className="pq__mailp">Hi Daniel, two questions before a call: how many people work in HubSpot, and who owns the lead stages? Thursday 10:00 or Friday 14:00?</p>
                  <p className="pq__btns"><span>Edit</span><b>Approve and send</b></p></div>
              </div>
              <div className="pq__col pq__col--edge" aria-hidden="true">
                <div className="pq__c"><small>Connected</small>{['Gmail', 'HubSpot', 'Slack', 'Claude', 'LinkedIn'].map((x) => <p key={x} className="pq__row"><span><Mark n={x} />{x}</span></p>)}</div>
                <div className="pq__c"><small>Rules</small><p className="pq__row"><span>Nothing is sent without you</span></p><p className="pq__row"><span>Owner by region</span></p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- r37 apps as a stack of real windows: each app's own screens in its browser window, sliding over the last as you scroll.
   The screens are the demos themselves, on sample data. ---------- */
const TINT: Record<string, string> = { relora: '#1F9D63', adsai: '#F2641E', growth: '#7B3FE4', woody: '#D9412B' };
const PROBLEM: Record<string, string> = {
  relora: 'Replies wait in five inboxes and nobody knows who owes whom an answer.',
  adsai: 'Part of the ad budget lands on searches the company does not sell to.',
  growth: 'Sign-ups drop and nobody can say at which step or since when.',
  woody: 'Texts go out in a voice the brand never agreed to.',
};
/* r42: one dark product panel like the pipeline above it. Tabs pick the app; inside, the problem, what it does, the app's screens as a list,
   and the demo window bleeding off the panel's edge. It moves on by itself while in view and stops while you hover it. */
const SHOT_MS = 4200;
export function Stack({ theme }: { theme: string }) {
  const [a, setA] = useState(0), [s, setS] = useState(0), [hold, setHold] = useState(false), [seen, setSeen] = useState(false), [tick, setTick] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const app = APPS[a];
  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '-20%' }); ref.current && io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!seen || hold || calm) return;
    const t = setTimeout(() => { if (s < app.shots.length - 1) setS(s + 1); else { setA((a + 1) % APPS.length); setS(0); } }, SHOT_MS);
    return () => clearTimeout(t);
  }, [a, s, seen, hold, tick, app.shots.length]);
  const pick = (i: number) => { setA(i); setS(0); setTick((t) => t + 1); };
  const shot = (k: number) => { setS(k); setTick((t) => t + 1); };
  const run = seen && !hold && !calm;
  const host = 'wojciech.io' + app.url.replace(/\/index\.html$/, '');
  return (
    <div className={`ap${seen ? ' in' : ''}`} ref={ref} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="ap__tabs" role="tablist" aria-label="Apps">{APPS.map((x, i) => (
        <button key={x.k} type="button" role="tab" aria-selected={i === a} className={`ap__tab${i === a ? ' on' : ''}`} onClick={() => pick(i)}>
          <img src={`/revolution/h/screen/${x.icon}-icon.svg`} alt="" width="28" height="28" />
          <span><b>{x.name}</b><small>{x.state}</small></span>
          {i === a && <i className="ap__prog" key={`${a}-${s}-${tick}`} style={{ animationDuration: `${SHOT_MS * x.shots.length}ms`, animationPlayState: run ? 'running' : 'paused' }} />}
        </button>))}
      </div>
      <article className="ap__panel" role="tabpanel" aria-label={app.name}>
        <div className="ap__copy" key={app.k}>
          <p className="ap__kick"><img src={`/revolution/h/screen/${app.icon}-icon.svg`} alt="" width="22" height="22" />{app.name}<span><i />{app.state}</span></p>
          <h3>{PROBLEM[app.k]}</h3>
          <p className="ap__does"><small>What it does</small>{app.tag}</p>
          <ol className="ap__screens">{app.shots.map((x, k) => (
            <li key={x.id}><button type="button" className={k === s ? 'on' : ''} aria-pressed={k === s} onClick={() => shot(k)}><em>{String(k + 1).padStart(2, '0')}</em>{x.title}</button></li>))}
          </ol>
          <a className="ap__open" href={app.url}>Open the demo<i aria-hidden="true">→</i></a>
        </div>
        <div className="ap__win">
          <div className="ap__bar"><span><i /><i /><i /></span><em>{host}</em><b>{app.data || 'Sample data'}</b></div>
          <div className="ap__shot">{APPS.map((x, i) => x.shots.map((y, k) => (
            <img key={x.k + y.id} className={i === a && k === s ? 'on' : ''} src={`/revolution/h/screens/${x.k}/${x.k}-${y.id}-${theme === 'dark' ? 'dark' : 'light'}.webp`} alt={i === a && k === s ? `${x.name}: ${y.title}` : ''} width="2400" height="1500" loading={i ? 'lazy' : 'eager'} decoding="async" />)))}
          </div>
        </div>
      </article>
    </div>
  );
}
