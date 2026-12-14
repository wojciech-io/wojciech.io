/* r31: the apps' interface rebuilt as live HTML, element by element, the way Perk shows its product.
   Numbers and labels are the sample data visible on each app's own screens (public/screens/*). */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Ph } from './ph';

type Tone = { a: string; d: string; d2: string; on: string };
/* one palette for every app: the site's black slab and lime, so the apps read as one family */
const SITE: Tone = { a: '#D2FF00', d: '#090909', d2: '#212121', on: '#090909' };
const TONE: Record<string, Tone> = { relora: SITE, adsai: SITE, growth: SITE, woody: SITE };

function useIn<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inn, set] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => e.isIntersecting && set(true), { rootMargin: '-8%' }); ref.current && io.observe(ref.current); return () => io.disconnect(); }, []);
  return [ref, inn] as const;
}
function Count({ to, inn, dec = 0, pre = '', suf = '' }: { to: number; inn: boolean; dec?: number; pre?: string; suf?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inn) return; let raf = 0; const t0 = performance.now();
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 1100); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [inn, to]);
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return <>{to < 0 && v < 0 ? '−' : ''}{pre}{s}{suf}</>;
}

/* ---------- building blocks ---------- */
const Tiles = ({ items, inn }: { items: [string, ReactNode, boolean?][]; inn: boolean }) => (
  <div className="u-tiles">{items.map(([k, v, on], i) => <div key={k} className={`u-tile${on ? ' on' : ''}`} style={{ ['--i' as string]: i } as CSSProperties}><small>{k}</small><b>{v}</b></div>)}</div>
);
const Bar = ({ who, title, sub, k, v, cta, outline, extra }: { who: ReactNode; title: string; sub: string; k: string; v: ReactNode; cta: string; outline?: boolean; extra?: string }) => (
  <div className="u-bar">
    <span className="u-bar__who">{who}</span>
    <span className="u-bar__t"><b>{title}</b><small>{sub}</small></span>
    <span className="u-bar__k"><small>{k}</small><b>{v}</b></span>
    {extra && <span className="u-btn u-btn--ghost">{extra}</span>}
    <span className={`u-btn${outline ? ' u-btn--ghost' : ''}`}>{cta}<i aria-hidden="true"><Ph n="arrow-right" /></i></span>
  </div>
);
function Seg({ items, wide }: { items: string[]; wide?: boolean }) {
  const [on, setOn] = useState(0);
  return <div className={`u-seg${wide ? ' u-seg--wide' : ''}`}>{items.map((x, i) => <button key={x} type="button" className={i === on ? 'on' : ''} onClick={() => setOn(i)}>{x}</button>)}</div>;
}
const Av = ({ t, dark }: { t: string; dark?: boolean }) => <i className={`u-av${dark ? ' u-av--d' : ''}`}>{t}</i>;
const Glyph = ({ d }: { d: string }) => <i className="u-gl"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></i>;
const Note = ({ title, badge, flag, quote, children }: { title: string; badge: string; flag: string; quote: string; children?: ReactNode }) => (
  <div className="u-note">
    <p className="u-note__h"><b>{title}</b><em>{badge}</em></p>
    <div className="u-flag"><small><i />{flag}</small><p>{quote}</p></div>
    {children}
  </div>
);
const Dark = ({ label, aside, children, cls = '' }: { label?: string; aside?: ReactNode; children: ReactNode; cls?: string }) => (
  <div className={`u-dark ${cls}`}>{(label || aside) && <p className="u-dark__h"><span>{label}</span>{aside && <span>{aside}</span>}</p>}{children}</div>
);

/* ---------- Relora ---------- */
const Spark = ({ inn }: { inn: boolean }) => (
  <svg className={`u-spark${inn ? ' in' : ''}`} viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22 C40 40 80 70 120 100 L130 30 C150 60 165 70 180 75 L190 40 L200 62 L210 34 C240 50 260 70 290 84 L300 8" fill="none" stroke="currentColor" strokeWidth="3" />
    <path d="M300 8 L340 40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" opacity=".6" />
    <circle cx="300" cy="8" r="7" fill="currentColor" />
  </svg>
);
const NET: [string, string, number, number][] = [['HS', 'Hana', 18, 26], ['JR', 'Jonas', 52, 22], ['PR', 'Priya', 80, 14], ['DP', 'Daniel', 30, 56], ['AL', 'You', 50, 70], ['EB', '', 84, 72], ['MH', 'Marcus', 66, 92]];
const EDGES: [number, number, boolean?][] = [[4, 1, true], [1, 2, true], [4, 3, true], [3, 0], [4, 5], [5, 6], [1, 6, true], [0, 1]];
function Relora({ id, inn }: { id: string; inn: boolean }) {
  if (id === 'inbox') return {
    chips: <Tiles inn={inn} items={[['Context', 2], ['Draft', 1], ['Sent', 3], ['Reply', 2, true], ['Follow-up', 1]]} />,
    main: <Dark cls="u-dark--split"><div className="u-hero"><h4>Daniel Park</h4><p className="u-big"><b><Count to={82} inn={inn} /></b><small>warmth<br />of 100</small></p><Spark inn={inn} /></div>
      <div className="u-quote"><small>Eastgate Utilities · Operations lead</small><p>“Thanks for the quote. We’d start with 12 technicians, not 20. Can you re-price it?”</p></div></Dark>,
    bar: <Bar who={<Av t="DP" dark />} title="Daniel Park is waiting" sub="Asked Tue 1 Dec, 14:20" k="Waiting for you" v="2 replies" cta="Review Daniel’s reply" />,
  } as never;
  if (id === 'reply') return {
    main: <Dark label="Daniel Park" aside="Up 51 since 1 Dec"><p className="u-big"><b><Count to={82} inn={inn} /></b><small>warmth<br />of 100</small></p><Spark inn={inn} /><p className="u-axis"><span>Warm</span><span>Steady</span><span>Cooling</span></p></Dark>,
    side: <Note title="Reply ready" badge="Reply" flag="Daniel asked · Tue 1 Dec, 14:20" quote="Thanks for the quote. We’d start with 12 technicians, not 20. Can you re-price it?"><p className="u-mail"><small>To</small> daniel@eastgate.example</p><p className="u-mail"><b>Re: Quote for Eastgate, now for 12 technicians</b></p></Note>,
    bar: <Bar who={<Av t="DP" dark />} title="To Daniel Park" sub="Re: Quote for Eastgate" k="Sourced" v="4 of 4 lines" cta="Approve and send" />,
  } as never;
  return {
    main: <Dark label="Line weight is touchpoints in the last 60 days" cls="u-dark--net"><svg className={`u-net${inn ? ' in' : ''}`} viewBox="0 0 100 100" preserveAspectRatio="none">{EDGES.map(([a, b, w], i) => <line key={i} x1={NET[a][2]} y1={NET[a][3]} x2={NET[b][2]} y2={NET[b][3]} className={w ? 'w' : ''} style={{ animationDelay: `${i * 90}ms` }} />)}</svg>
      {NET.map(([t, n, x, y], i) => <span key={t} className={`u-node${t === 'AL' ? ' me' : ''}`} style={{ left: `${x}%`, top: `${y}%`, transitionDelay: `${300 + i * 70}ms` }}><i>{t}</i>{n && <small>{n}</small>}</span>)}</Dark>,
    side: <div className="u-note"><p className="u-note__h"><b>Warm ways in</b></p><div className="u-path"><small>Harbor Property Group</small><p><Av t="AL" dark /><i aria-hidden="true"><Ph n="arrow-right" /></i><Av t="JR" /><i aria-hidden="true"><Ph n="arrow-right" /></i><Av t="MH" /></p><b>1 introduction away</b><span>Jonas worked with Marcus on a past project.</span></div></div>,
    bar: <Bar who={<Av t="MH" dark />} title="Marcus Hale" sub="Harbor Property Group" k="Shortest way in" v="1 introduction" cta="Open Marcus" />,
  } as never;
}

/* ---------- AdsAI ---------- */
const TERMS: [string, number, boolean][] = [['free software download', 164, true], ['client approval tool', 96, false], ['software jobs', 81, true], ['what is software', 49, true], ['approve quotes online', 48, false]];
const DAYS = [52, 58, 55, 40, 60, 66, 64, 72, 58, 62, 48, 42, 60, 70, 74, 62, 70, 64, 60, 72, 76, 84, 80, 74, 70, 78, 82, 86, 84, 92];
const Lines = 'M5 7h14M5 12h10M5 17h7';
function AdsAI({ id, inn }: { id: string; inn: boolean }) {
  if (id === 'today') return {
    chips: <Tiles inn={inn} items={[['Budget today', <>€<Count to={680} inn={inn} /></>], ['In segments', <>€<Count to={514} inn={inn} /></>], ['Outside', <>€<Count to={166} inn={inn} /></>, true]]} />,
    main: <Dark label="Where today’s budget lands"><div className="u-flow">
      <div className="u-flow__l">{[['Competitor', '€280', '2.70×'], ['Generic software', '€190', '1.70×'], ['Brand', '€210', '5.90×']].map(([n, v, r], i) => <span key={n} className={i === 1 ? 'hot' : ''}><b>{n}</b><small>Return {r}</small><em>{v}</em></span>)}</div>
      <svg className={`u-flow__mid${inn ? ' in' : ''}`} viewBox="0 0 100 100" preserveAspectRatio="none">{[[16, 18, 6], [16, 50, 5], [50, 50, 9], [50, 84, 4], [84, 84, 7], [50, 18, 3]].map(([a, b, w], i) => <path key={i} d={`M0 ${a} C50 ${a} 50 ${b} 100 ${b}`} strokeWidth={w} className={i === 2 || i === 3 ? 'hot' : ''} />)}</svg>
      <div className="u-flow__r">{[['Field teams', '€142', '21%'], ['Outside', '€166', '24%'], ['Studios', '€220', '32%']].map(([n, v, p], i) => <span key={n} className={i === 1 ? 'hot' : ''}><small>{n}</small><b>{v}</b><em>{p}</em></span>)}</div>
    </div></Dark>,
    bar: <Bar who={<Glyph d={Lines} />} title="Pause Generic software" sub="Urgent. Daily budget €190 to €0" k="Leaving your segments" v={<>€<Count to={166} inn={inn} /> today</>} cta="Review the change" />,
  } as never;
  if (id === 'campaigns') return {
    chips: <Seg items={['30 days', '7 days']} />,
    main: <Dark cls="u-dark--cols"><div className="u-kpis">{[['Conversion value', 70310, '12.3%'], ['Spend', 20780, '4.2%'], ['Conversions', 608, '12.4%']].map(([k, v, d]) => <span key={k as string}><small>{k}</small><b>{k === 'Conversions' ? '' : '€'}<Count to={v as number} inn={inn} /></b><em><Ph n="arrow-up-right" /> {d}</em></span>)}</div>
      <div className={`u-cols${inn ? ' in' : ''}`}>{DAYS.map((h, i) => <i key={i} className={i === DAYS.length - 1 ? 'hot' : ''} style={{ height: `${h}%`, transitionDelay: `${i * 18}ms` }} />)}</div></Dark>,
    bar: <Bar who={<Glyph d={Lines} />} title="Generic software" sub="Lowest return of the running campaigns" k="Return, 30 days" v={<><Count to={3.38} dec={2} inn={inn} />×</>} cta="Open Generic software" />,
  } as never;
  return {
    main: <Dark label="Generic software" aside={<><i className="u-dot hot" />outside <i className="u-dot" />inside</>}><p className="u-big u-big--grad"><b><Count to={63} inn={inn} />%</b><small>of clicks land<br />outside</small></p>
      <div className={`u-terms${inn ? ' in' : ''}`}>{TERMS.map(([t, n, out], i) => <span key={t}><small>{t}</small><i className={out ? 'hot' : ''} style={{ width: `${(n / 164) * 100}%`, transitionDelay: `${i * 80}ms` }} /><b>{n}</b></span>)}</div></Dark>,
    side: <Note title="Pause it" badge="Urgent" flag="AdsAI flagged it · Wed 2 Dec, 06:12" quote="CTR is down 22% in a week, and 63% of the clicks come from searches outside the three segments Fernwood sells to."><div className="u-ad"><small>Sponsored · fernwood.example</small><b>Software For Every Team | Try Free</b></div></Note>,
    bar: <Bar who={<Glyph d={Lines} />} title="Pause Generic software" sub="Search · Outside your segments" k="Frees" v={<>€<Count to={190} inn={inn} /> a day</>} cta="Pause campaign" />,
  } as never;
}

/* ---------- Growth ---------- */
const FALL: [string, number, number][] = [['Year 1', 0, 24.8], ['Meta ads', 22.3, 2.5], ['Google Ads', 21.3, 1.0], ['Other', 20.6, 0.7], ['Budget mix', 18.0, 2.6], ['Year 2', 0, 18.0]];
const HEAT = [['Oct ’24', [1.5, 10.3, 18.4, 22.9, 25.9]], ['Nov ’24', [1.6, 11.3, 19.7, 24.3, 28.1]], ['Dec ’24', [2.2, 12.7, 21.6, 26.6, 29.7]], ['Mar ’26', [1.9, 9.8, 14.2, 16.4, null]]] as [string, (number | null)[]][];
const Flask = 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3';
function Growth({ id, inn }: { id: string; inn: boolean }) {
  if (id === 'change') return {
    chips: <Tiles inn={inn} items={[['Year 1', '24.8%'], ['Year 2', '18.0%'], ['Needs you', 1, true]]} />,
    main: <Dark label="From 24.8% to 18.0%, step by step"><div className={`u-fall${inn ? ' in' : ''}`}>{FALL.map(([n, base, h], i) => <span key={n}><em style={{ bottom: `${i === 0 || i === 5 ? 0 : ((base - 12) / 14) * 100}%`, height: `${(i === 0 || i === 5 ? (h - 12) : h) / 14 * 100}%`, transitionDelay: `${i * 110}ms` }} className={i === 1 ? 'hot' : i === 0 || i === 5 ? 'end' : ''}><b>{i === 0 || i === 5 ? `${h}%` : `−${h.toFixed(1)} pp`}</b></em><small>{n}</small></span>)}</div></Dark>,
    bar: <Bar who={<Glyph d={Flask} />} title="Cap Meta prospecting at 80%" sub="A 90-day test, starts Mon 7 Dec" k="Meta ads, effect on return" v="−2.5 pp" cta="Test: cap Meta at 80%" />,
  } as never;
  if (id === 'cohorts') return {
    tabs: <Seg wide items={['All patients', 'Google Ads', 'Meta ads', 'Direct']} />,
    chips: <Tiles inn={inn} items={[['Cohort', 'Mar ’26'], ['New patients', '2,683'], ['A year earlier', '24.8%', true]]} />,
    main: <Dark label="Paid again, % of the cohort" aside="7d · 30d · 60d · 90d · 180d"><div className={`u-heat${inn ? ' in' : ''}`}>{HEAT.map(([m, vs], r) => <p key={m}><small>{m}</small>{vs.map((v, c) => <i key={c} style={{ ['--v' as string]: v === null ? 0 : v / 30, transitionDelay: `${(r * 5 + c) * 30}ms` } as CSSProperties} className={v === null ? 'open' : `${v / 30 >= .55 ? 'lt' : ''}${r === 3 && c === 3 ? ' me' : ''}`}>{v ?? ''}</i>)}</p>)}</div></Dark>,
    bar: <Bar who={<Glyph d="M4 4h16v16H4ZM4 10h16M4 15h16M10 4v16M15 4v16" />} title="Mar 2026 cohort" sub="All patients, 2,683 new patients" k="Paid again within 90d" v={<><Count to={16.4} dec={1} inn={inn} />%</>} cta="Show Meta ads only" outline />,
  } as never;
  return {
    tabs: <Seg wide items={['Safari on phones', 'Other phones', 'Computers']} />,
    chips: <Tiles inn={inn} items={[['Before 17 Mar', '75.2%'], ['After', '59.4%'], ['Accounts lost', <Count to={162} inn={inn} />, true]]} />,
    main: <Dark label="Step conversion" aside={<><i className="u-dot u-dot--o" />before <i className="u-dot hot" />after</>}><div className={`u-funnel${inn ? ' in' : ''}`}>{[['Slot chosen', 27.8, 30], ['Account', 59.4, 75.2], ['Payment', 88.0, 88.4], ['Paid', 92.5, 92.9]].map(([n, v, b], i) => <span key={n as string} className={i === 1 ? 'hot' : ''}><em className="b" style={{ height: `${b}%` }} /><em className="a" style={{ height: `${v}%`, transitionDelay: `${i * 120}ms` }}><b>{(v as number).toFixed(1)}%</b></em>{i === 1 && <u>−15.8 pp</u>}<small>{n}</small></span>)}</div></Dark>,
    bar: <Bar who={<Glyph d="M8 3h8v18H8ZM11 18h2" />} title="Safari on phones" sub="Slot chosen to account, after 17 Mar" k="Against before" v="−15.8 pp" cta="Why return fell" outline />,
  } as never;
}

/* ---------- Woody ---------- */
const Leaf = 'M12 20V10M12 10c0-4 3-6 7-6 0 4-3 6-7 6ZM12 13c0-3-2-5-6-5 0 3 2 5 6 5';
const Mail = 'M4 6h16v12H4ZM4 7l8 6 8-6';
function Ring({ v, l, inn, i }: { v: number; l: string; inn: boolean; i: number }) {
  return <span className="u-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" /><circle cx="22" cy="22" r="18" className="v" style={{ strokeDashoffset: inn ? 113 * (1 - v / 100) : 113, transitionDelay: `${i * 120}ms` }} /></svg><b>{v}</b><small>{l}</small></span>;
}
function Woody({ id, inn }: { id: string; inn: boolean }) {
  if (id === 'book') return {
    chips: <Tiles inn={inn} items={[['No text', 40], ['In review', 2, true], ['Approved', 0]]} />,
    main: <Dark label="The book, one plant per page" aside="How to book a field job right the first time"><div className={`u-plants${inn ? ' in' : ''}`}>{Array.from({ length: 42 }, (_, i) => <i key={i} className={i === 10 ? 'on' : i === 23 ? 'half' : ''} style={{ transitionDelay: `${i * 18}ms` }} />)}</div></Dark>,
    bar: <Bar who={<Glyph d={Leaf} />} title="How to book a field job right the first time" sub="Contractor Playbook, voice of Mara" k="This page" v="In review" cta="Read and decide" />,
  } as never;
  if (id === 'review') return {
    chips: <Tiles inn={inn} items={[['Waiting', 4, true], ['Voice fit', 95], ['Sources', 11]]} />,
    main: <Dark cls="u-dark--split"><div className={`u-deck${inn ? ' in' : ''}`}>{['LinkedIn', 'Blog', 'FAQ'].map((c, i) => <span key={c} style={{ ['--i' as string]: i } as CSSProperties}><small>{c}</small></span>)}<span className="top"><small>Newsletter</small><b>Book a field job right the first time, in four questions</b></span></div>
      <div className="u-hero"><small className="u-k">Newsletter, voice of Fernwood</small><h4 className="u-h4">Book a field job right the first time, in four questions</h4><p className="u-sub">From Avery Admin, 4 Dec, 10:34. 200 words, built from one source.</p></div></Dark>,
    bar: <Bar who={<Glyph d={Mail} />} title="Book a field job right the first time" sub="Newsletter, voice of Fernwood" k="Waiting for you" v={<Count to={4} inn={inn} />} cta="Read and decide" />,
  } as never;
  return {
    main: <Dark label="Newsletter, voice of Fernwood"><h4 className="u-h4 u-h4--big"><em>Book a field</em> job right the first time, in four questions</h4><div className="u-rings">{[[96, 'Voice'], [100, 'Newsletter'], [100, 'SEO'], [100, 'GEO']].map(([v, l], i) => <Ring key={l} v={v as number} l={l as string} inn={inn} i={i} />)}</div></Dark>,
    side: <Note title="Checked" badge="Waiting for you" flag="Woody asks you to look at" quote="A teaser of the brand with one call to action. The guide’s address is not settled, so the button has no link yet."><dl className="u-kv">{[['Fit with the voice of Fernwood', '96', 'of 100'], ['Fit to the channel', '100', 'of 100'], ['Search and answer engines', '100', 'and 100'], ['Forbidden phrases, dashes', '0', 'found']].map(([k, v, s]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b> {s}</dd></div>)}</dl></Note>,
    bar: <Bar who={<Glyph d={Mail} />} title="Book a field job right the first time" sub="Newsletter, voice of Fernwood" k="Fit with the voice" v="96" extra="Send back" cta="Approve" />,
  } as never;
}

const KITS: Record<string, (p: { id: string; inn: boolean }) => Record<string, ReactNode>> = { relora: Relora as never, adsai: AdsAI as never, growth: Growth as never, woody: Woody as never };
/** One composition: the main panel, a side card or floating tiles, and the action bar, on a fixed 760 px stage scaled to fit. */
export function AppUI({ app, id }: { app: string; id: string }) {
  const [ref, inn] = useIn<HTMLDivElement>();
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setK(Math.min(1.2, el.clientWidth / 760))); ro.observe(el); return () => ro.disconnect(); }, []);
  const p = KITS[app]?.({ id, inn }); if (!p) return null;
  const t = TONE[app];
  const mode = p.side ? 'side' : 'stack';
  return (
    <div ref={box} className="u-fit" style={{ height: 500 * k }}>
      <div ref={ref} className={`u-stage u-stage--${mode}${inn ? ' in' : ''}`} style={{ transform: `scale(${k})`, ['--a' as string]: t.a, ['--d' as string]: t.d, ['--d2' as string]: t.d2, ['--on' as string]: t.on } as CSSProperties}>
        {p.tabs && <div className="u-slot u-slot--tabs">{p.tabs}</div>}
        {p.chips && <div className="u-slot u-slot--chips">{p.chips}</div>}
        <div className="u-slot u-slot--main">{p.main}</div>
        {p.side && <div className="u-slot u-slot--side">{p.side}</div>}
        <div className="u-slot u-slot--bar">{p.bar}</div>
      </div>
    </div>
  );
}
