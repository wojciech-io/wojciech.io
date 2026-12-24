import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Ph } from './ph';

/* One product scene per problem: a window with one number and one picture, and the decision on a card over its edge.
   The scene opens on the problem, presses its own button once when it is in view, and shows what the decision changed.
   The state before stays as a dashed ghost. `t` runs 0 (before) to 1 (after) and drives the number and the picture
   together. Every figure is sample data and the window says so. Sums are real: the parts add up to the number on top. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** the part of t between a and b, as 0 to 1 */
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const css = (o: Record<string, string | number>) => o as CSSProperties;
const n0 = (v: number) => Math.round(v).toLocaleString('en-US');
/** Money the way the language of the page writes it: €18,400, 18.400 €, 18 400 €. Always 0 to 9, also in Arabic. */
const eur = (v: number) => new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, numberingSystem: 'latn' }).format(Math.round(v));

/** 0 to 1 and back, from wherever it stands. With reduced motion it lands at once. */
function useProgress(on: boolean, ms = 1100) {
  const [t, setT] = useState(0);
  const now = useRef(0);
  useEffect(() => {
    const to = on ? 1 : 0, from = now.current;
    if (from === to) return;
    const put = (v: number) => { now.current = v; setT(v); };
    if (calm()) { put(to); return; }
    let id = 0, t0 = 0;
    const step = (s: number) => { t0 ||= s; const k = Math.min(1, (s - t0) / (on ? ms : ms / 2)); put(mix(from, to, ease(k))); if (k < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [on, ms]);
  return t;
}

/* ---------- 1. Leads: how long each person waits ---------- */
const HOURS = 56;
const WAITS: [string, number, number][] = [['Daniel Park', 8, 31], ['Maya Chen', 13, 21], ['Tom Reed', 19, 26]];
const Leads = ({ t }: { t: number }) => (
  <div className="bs-wait">
    {WAITS.map(([who, at, h], i) => { const k = part(t, i * .12, .76 + i * .12), v = mix(h, 1, k); return (
      <div key={who} className="bs-wait__row">
        <b translate="no">{who}</b>
        <div className="bs-wait__track" style={css({ '--x': `${(at / HOURS) * 100}%`, '--w': `${(h / HOURS) * 100}%` })}>
          <i className="bs-ghost" style={{ opacity: k }} />
          <i className="bs-wait__bar" style={css({ '--k': v / h })} />
          <em style={{ opacity: 1 - part(k, 0, .4) }}>No reply</em>
          <span className="bs-wait__end" style={css({ '--to': `${((at + v) / HOURS) * 100}%` })}><i /><small>{Math.round(v)} h</small></span>
        </div>
      </div>); })}
    <div className="bs-wait__axis"><span>Mon</span><span>Tue</span><span>Wed</span></div>
  </div>
);

/* The leads scene is the list itself: nine people, where each came from, what the deal is worth and how long they have
   waited. The nine waits average 26 h before and 1 h after, the number on top. */
const LEADS: [string, string, string, number, number, string][] = [
  ['Daniel Park', 'Northwind', 'Demo request', 18400, 31, 'MK'], ['Maya Chen', 'Lumen Labs', 'Pricing page', 9200, 21, 'MK'],
  ['Tom Reed', 'Harbor & Co', 'Referral', 26000, 26, 'AS'], ['Priya Nair', 'Fieldstone', 'Demo request', 12700, 19, 'AS'],
  ['Lukas Weber', 'Kettle', 'Webinar', 6300, 33, 'MK'], ['Sara Lindqvist', 'Orbit Freight', 'Pricing page', 14900, 26, 'JB'],
  ['Ines Duarte', 'Pallet', 'Referral', 21500, 24, 'JB'], ['Jonas Meyer', 'Brightwell', 'Demo request', 8800, 28, 'AS'], ['Aiko Tanaka', 'Meridian', 'Webinar', 11200, 26, 'MK'],
];
const ini = (n: string) => n.split(' ').map((x) => x[0]).join('');
const LeadList = ({ t, num }: { t: number; num: number }) => (
  <>
    <div className="la__top">
      <p className="la__ttl"><b>New leads</b><span>Sample data</span></p>
      <p className="la__kpi"><small>Average wait for a first reply</small><b>{n0(num)} h</b></p>
    </div>
    <div className="la__tb">
      <div className="la__tr la__th"><span>Lead</span><span>Source</span><span>Value</span><span>First reply</span><span>Owner</span></div>
      {LEADS.map(([who, co, src, val, h, own], i) => { const k = part(t, i * .07, .44 + i * .07), v = mix(h, 1, k); return (
        <div key={who} className={`la__tr${i === 0 ? ' is-sel' : ''}`}>
          <span className="la__who"><i translate="no">{ini(who)}</i><span><b translate="no">{who}</b><small translate="no">{co}</small></span></span>
          <span>{src}</span>
          <span translate="no">{eur(val)}</span>
          <span className="la__wait"><i><i style={css({ '--k': v / 33 })} /></i><b>{Math.round(v)} h</b><em className="la__pill"><span style={{ opacity: 1 - k }}>No reply</span><span className="is-ok" style={{ opacity: k }}>Replied</span></em></span>
          <span className="la__own" translate="no"><i>{own}</i></span>
        </div>); })}
    </div>
  </>
);

/* ---------- 2. Ads: where the money of one day goes ---------- */
const PX = .265, GAP = 20;
const Flow = ({ a, b, h, cls, o }: { a: number; b: number; h: number; cls: string; o?: number }) =>
  <path className={cls} style={o === undefined ? undefined : { opacity: o }} d={`M0 ${a}C50 ${a} 50 ${b} 100 ${b}V${b + h}C50 ${b + h} 50 ${a + h} 0 ${a + h}Z`} />;
const Ads = ({ t }: { t: number }) => {
  const g = 190 * PX, c = 280 * PX, br = 210 * PX, top = GAP;
  return (
    <div className="bs-flow" style={css({ '--h': `${g + c + br + GAP * 2}px` })}>
      <span className="bs-flow__src" style={css({ '--y': `${top}px`, '--s': `${g + c + br}px` })}>
        <i style={{ clipPath: `inset(${g * t}px 0 0 0)` }} />
        <b translate="no">{eur(mix(680, 490, t))}</b><small>a day</small>
      </span>
      <svg viewBox={`0 0 100 ${g + c + br + GAP * 2}`} preserveAspectRatio="none" aria-hidden="true">
        <Flow a={top} b={0} h={g} cls="is-ghost" o={t} />
        <Flow a={top} b={0} h={g} cls="is-hot" o={1 - t} />
        <Flow a={top + g} b={g + GAP} h={c} cls="" />
        <Flow a={top + g + c} b={g + c + GAP * 2} h={br} cls="" />
      </svg>
      <ul>
        <li className={t > .5 ? 'is-out' : 'is-hot'} style={{ height: g }}><b translate="no">Generic software</b><span translate="no">{eur(mix(190, 0, t))}</span></li>
        <li style={{ height: c }}><b>Competitors</b><span translate="no">{eur(280)}</span></li>
        <li style={{ height: br }}><b>Brand</b><span translate="no">{eur(210)}</span></li>
      </ul>
    </div>
  );
};

/* ---------- 3. Funnel: three steps, one of them loses most people ---------- */
const FULL = 620, TALL = 230;
const Funnel = ({ t }: { t: number }) => {
  const sent = mix(37, 112, t), y = (v: number) => TALL - (v / FULL) * TALL;
  const xs: [number, number][] = [[0, 22], [39, 61], [78, 100]];
  return (
    <div className="bs-fun">
      <svg viewBox={`0 0 100 ${TALL}`} preserveAspectRatio="none" aria-hidden="true">
        <path className="is-soft" d={`M22 ${y(620)}L39 ${y(310)}V${TALL}H22Z`} />
        <path className="is-hot" d={`M61 ${y(310)}L78 ${y(sent)}V${TALL}H61Z`} />
        {[620, 310, sent].map((v, i) => <path key={i} className={i === 2 ? 'is-ink' : 'is-bar'} d={`M${xs[i][0]} ${y(v)}H${xs[i][1]}V${TALL}H${xs[i][0]}Z`} />)}
        <path className="is-ghost" style={{ opacity: t }} d={`M61 ${y(310)}L78 ${y(37)}H100`} />
      </svg>
      <ol>
        <li><b>620</b><span>Pricing page</span></li>
        <li><b>310</b><span>Form opened</span></li>
        <li className="is-key"><b>{n0(sent)}</b><span>Form sent</span></li>
      </ol>
    </div>
  );
};

/* ---------- 4. The number: three reports of the same pipeline ---------- */
const REPORTS: [string, number, number[]][] = [
  ['Marketing', 482, [352, 388, 401, 446, 482]], ['Sales', 417, [338, 352, 371, 392, 417]], ['Finance', 361, [330, 322, 341, 336, 361]],
];
const LOW = 310, HIGH = 495, TALL4 = 205;
const y4 = (v: number) => TALL4 - ((v - LOW) / (HIGH - LOW)) * TALL4;
const line = (vs: number[]) => vs.map((v, i) => `${i ? 'L' : 'M'}${i * 25} ${y4(v).toFixed(1)}`).join('');
const Reports = ({ t }: { t: number }) => (
  <div className="bs-rep">
    <svg viewBox={`0 0 100 ${TALL4}`} preserveAspectRatio="none" aria-hidden="true">
      <path className="is-gap" style={{ opacity: 1 - t }} d={`${line(REPORTS[0][2])}${[...REPORTS[2][2]].reverse().map((v, i) => `L${100 - i * 25} ${y4(v).toFixed(1)}`).join('')}Z`} />
      {REPORTS.map(([k, , vs]) => k !== 'Sales' && <path key={k} className="is-ghost" style={{ opacity: t }} d={line(vs)} />)}
      {[REPORTS[0], REPORTS[2], REPORTS[1]].map(([k, , vs]) => <path key={k} className={k === 'Sales' ? 'is-ink' : 'is-line'} d={line(vs.map((v, i) => mix(v, REPORTS[1][2][i], t)))} />)}
    </svg>
    <ul>{REPORTS.map(([k, v], i) => { const now = mix(v, 417, t); return (
      <li key={k} className={k === 'Sales' ? 'is-key' : ''} style={css({ '--y': `${mix(y4(v), y4(417) + (i - 1) * 42, t)}px` })}><span>{k}</span><b translate="no">{eur(Math.round(now) * 1000)}</b></li>); })}</ul>
  </div>
);

/* ---------- 5. CRM: three records of one company, each knows one thing ---------- */
const FIELDS: [string, string][] = [['Owner', 'Priya Shah'], ['Stage', 'Proposal'], ['Source', 'Google Ads']];
const RECORDS = ['Northway Clinics', 'Northway Clinics Ltd', 'northway-clinics.com'];
const Crm = ({ t }: { t: number }) => (
  <div className="bs-crm">
    {RECORDS.map((r, i) => { const k = part(t, i === 1 ? 0 : .18, i === 1 ? .82 : 1); return (
      <div key={r} className="bs-crm__rec" style={css({ '--i': i })}>
        <i className="bs-ghost" style={{ opacity: i ? k : 0 }} />
        <div className="bs-crm__card" style={{ opacity: i ? 1 - part(k, .2, .7) : 1 }}>
          <b translate="no">{r}</b>
          {FIELDS.map(([f], j) => <span key={f}><small>{f}</small>{j !== i && <em style={{ opacity: i ? 1 : 1 - part(t, .5, .9) }}>Missing</em>}</span>)}
        </div>
        {/* the one field this record knows: it moves up into the first record */}
        <div className="bs-crm__know" style={css({ '--up': i * k })}><span style={{ gridColumn: i + 1 }} translate={i === 1 ? undefined : 'no'}>{FIELDS[i][1]}</span></div>
      </div>); })}
  </div>
);

/* ---------- 6. Internal tool: the week of site visits ---------- */
const PEOPLE: [string, [number, string, string][]][] = [['Anna', [[0, '09:00', 'Eastgate'], [1, '11:00', 'Fernwood']]], ['Lena', [[0, '13:00', 'Kestrel'], [2, '10:00', 'Bramble']]]];
const Visits = ({ t }: { t: number }) => (
  <div className="bs-week">
    <div className="bs-week__days"><span>Mon</span><span>Tue</span><span>Wed</span></div>
    {PEOPLE.map(([who, vs]) => (
      <div key={who} className="bs-week__row"><b translate="no">{who}</b>
        {vs.map(([d, at, c]) => <span key={c} className="bs-week__v" style={{ gridColumn: d + 2 }}><small>{at}</small><em translate="no">{c}</em></span>)}
      </div>))}
    <div className="bs-week__row"><b className={t > .5 ? 'is-out' : 'is-hot'}>No one</b>
      <i className="bs-ghost" style={{ opacity: t }} />
      <span className={`bs-week__v is-move${t > .5 ? ' is-set' : ''}`} style={css({ gridColumn: 3, '--up': t })}><small>09:00</small><em translate="no">Harbour</em></span>
    </div>
  </div>
);

type Scene = { bar: string; from: number; to: number; /** the number is money, in units of this many euros */ eur?: number; unit?: string; suf?: string; cap: string; card: string; why: string; cta: string; done: string; art: (p: { t: number }) => ReactNode };
export const SCENES: Record<string, Scene> = {
  'leads-go-cold': { bar: 'New leads', from: 26, to: 1, unit: 'h', cap: 'Average wait for a first reply', card: 'Reply to Daniel Park', why: 'Hi Daniel, the new quote is attached.', cta: 'Approve and send', done: 'Sent', art: Leads },
  'ad-budget-leaks': { bar: 'Google Ads', from: 190, to: 0, eur: 1, cap: 'Daily spend that brings no calls', card: 'Pause Generic software', why: 'No booked call in 30 days.', cta: 'Approve pause', done: 'Paused', art: Ads },
  'funnel-drops': { bar: 'Demo requests', from: 88, to: 64, suf: '%', cap: 'Leave at the form', card: 'Test a shorter form', why: 'Four fields instead of nine.', cta: 'Start the test', done: 'Tested', art: Funnel },
  'nobody-trusts-the-number': { bar: 'Pipeline this month', from: 121, to: 0, eur: 1000, cap: 'Gap between the highest and the lowest report', card: 'One definition of pipeline', why: 'Open CRM deals, each counted once.', cta: 'Approve', done: 'Approved', art: Reports },
  'crm-is-a-mess': { bar: 'Companies', from: 3, to: 1, cap: 'Records of one company', card: 'Merge into one record', why: 'Same phone number, same address.', cta: 'Approve merge', done: 'Merged', art: Crm },
  'internal-tool': { bar: 'Site visits', from: 1, to: 0, cap: 'Visits without a technician', card: 'Give it to Lena', why: 'She is free on Tuesday morning.', cta: 'Assign', done: 'Lena has it', art: Visits },
};

const ICON: Record<string, Parameters<typeof Ph>[0]['n']> = { 'leads-go-cold': 'envelope-simple', 'ad-budget-leaks': 'megaphone', 'funnel-drops': 'funnel', 'nobody-trusts-the-number': 'chart-line-up', 'crm-is-a-mess': 'address-book', 'internal-tool': 'van' };

/** How long the before state stands, once the decision card is on screen, before the scene presses its own button. */
const WAIT = 2000;

export function BrokenScene({ slug, on }: { slug: string; on: boolean }) {
  const s = SCENES[slug], Art = s.art;
  const card = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const [wait, setWait] = useState(false);
  const [press, setPress] = useState(false);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setWait(false); setPress(false); };
  // Plays once every time the problem is opened. It waits for the decision card, the lowest part of the scene, to be on
  // screen: the press of the button is what explains the change, so it must not happen under the fold. While it waits
  // a line runs along the button (WAIT ms, the same in broken.css), so the press does not come from nowhere.
  useEffect(() => {
    if (!on || !card.current) return;
    setDone(false);
    if (calm()) { setDone(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setWait(true);
      timers.current = [window.setTimeout(() => { setWait(false); setPress(true); }, WAIT), window.setTimeout(() => { setPress(false); setDone(true); }, WAIT + 180)];
    }, { threshold: .9 });
    io.observe(card.current);
    return () => { io.disconnect(); stop(); };
  }, [on]);
  const decide = (v: boolean) => (e: MouseEvent<HTMLButtonElement>) => {
    stop(); setDone(v);
    // the two buttons swap places: from the keyboard, focus goes on to the one that is there now
    if (e.detail === 0) { const act = e.currentTarget.parentElement!; requestAnimationFrame(() => act.querySelector<HTMLButtonElement>(v ? '.bs__undo' : '.bs__yes')?.focus()); }
  };
  const t = useProgress(done);
  const num = mix(s.from, s.to, t);
  return (
    <div className="bs" data-scene={slug}>
      <i className="bs__plate" />
      <div className="bs__win">
        {/* the six problems are six views of one workspace: the open one is lit */}
        <div className="bs__side" aria-hidden="true">
          <p className="bs__ws" translate="no"><i>N</i><b>Northbeam</b><Ph n="caret-down" /></p>
          <ul>{Object.entries(SCENES).map(([k, v]) => <li key={k} className={k === slug ? 'is-on' : undefined}><Ph n={ICON[k]} /><span>{v.bar}</span></li>)}</ul>
        </div>
        <div className="bs__main">
          {slug === 'leads-go-cold' ? <LeadList t={t} num={num} /> : <>
            <div className="bs__bar"><b>{s.bar}</b><span>Sample data</span></div>
            <div className="bs__num"><p><b translate="no">{s.eur ? eur(Math.round(num) * s.eur) : `${n0(num)}${s.suf ?? ''}`}</b>{s.unit && <small>{s.unit}</small>}</p><span>{s.cap}</span></div>
            <div className="bs__art"><Art t={t} /></div>
          </>}
        </div>
      </div>
      <div ref={card} className={`bs__card${done ? ' is-done' : ''}`}>
        <b>{s.card}</b><p>{s.why}</p>
        <div className="bs__act">
          <button type="button" className={`bs__yes${wait ? ' is-wait' : ''}${press ? ' is-press' : ''}`} disabled={done} aria-hidden={done} onClick={decide(true)}>{s.cta}</button>
          <span className="bs__ok" aria-hidden={!done}><Ph n="check" /><b>{s.done}</b></span>
          <button type="button" className="bs__undo" disabled={!done} aria-hidden={!done} onClick={decide(false)}>Undo</button>
        </div>
      </div>
    </div>
  );
}
