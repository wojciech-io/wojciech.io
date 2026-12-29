/* The drawings of the apps that do not stand on the Home, and the three steps on the pages of Tack, Unisono, Vetta and
   Eligo. Same system as app-cards.tsx: em of the cover's own width (33em by 23.8em), white panes, one black chip, lime on
   the thing that matters. The figures are the sample data of the demos; labels in the steps are examples. */
import type { CSSProperties, ReactNode } from 'react';
import { ICONS } from './icons.js';
import { Ph } from './ph';

const at = (l: number, t: number, w = 0, x: CSSProperties = {}): CSSProperties => ({ left: `${l}em`, top: `${t}em`, ...(w ? { width: `${w}em` } : {}), ...x });
const turn = (deg: number, opacity?: number): CSSProperties => ({ transform: `rotate(${deg}deg)`, ...(opacity ? { opacity } : {}) });
const Dot = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" fill="#D2FF00" /><path d={d} stroke="#0A0A0A" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Ok = () => <Dot d="m5.9 10.2 2.65 2.7 5.65-5.8" />;
const Clock = () => <Dot d="M10 5.2V10l3.2 2" />;
const Chip = ({ s, i, t }: { s: CSSProperties; i?: ReactNode; t: string }) => <div className="apc-chip apc-f k-chip" style={s}>{i}<span>{t}</span></div>;
const Num = ({ l, n, u }: { l: string; n: string; u?: string }) => <div className="apc-meas apc-f"><span>{l}</span><b>{n}{u && <small>{u}</small>}</b></div>;
const Task = ({ s, h, who, i, big }: { s: CSSProperties; h: string; who: string; i: string; big?: boolean }) => (
  <div className={`apc-pane apc-f k-task${big ? ' is-big' : ''}`} style={s}><b>{h}</b><p><i>{i}</i><span>{who}</span></p></div>);
/* a sheet behind: out of focus, so its words are bars */
const Soft = ({ s }: { s: CSSProperties }) => <div className="apc-pane apc-f k-task is-soft" style={s}><u /><u /></div>;
const Dots = ({ n, on, ink }: { n: number; on: number; ink?: boolean }) => <>{Array.from({ length: n }, (_, k) => <i key={k} className={k < on ? (ink ? 'is-ink' : 'is-on') : undefined} />)}</>;

export const DRAWN: Record<string, ReactNode> = {
  /* 18 of 100 came back: fourteen dots of seventy five are eighteen in a hundred, near enough to see */
  eligo: <>
    <Num l="Came back within 90 days" n="18" u="%" />
    <div className="apc-f k-dots" style={at(2.4, 13, 28.2)}><Dots n={75} on={14} /></div>
    <Chip s={at(16.6, 7.6)} t="24.8% a year before" />
  </>,
  tack: <>
    <Soft s={at(17, 1.8, 17, turn(6))} /><Soft s={at(-3, 14.6, 17, turn(-9))} />
    <Task big s={at(4.6, 6.2, 22.5, { transform: 'perspective(65em) rotateX(8deg) rotateY(8deg) rotate(-5deg)' })} h="Review a lead handoff" who="Sales owner" i="SO" />
    <Chip s={at(18.7, 17.3)} i={<Clock />} t="Due today" />
  </>,
  footnote: <>
    <Num l="Checks passed, run 2" n="7" u=" of 9" />
    <div className="apc-f k-ticks" style={at(2.4, 12.6, 28.2)}>{[1, 1, 1, 1, 2, 2, 2, 0, 0].map((v, k) => <i key={k} className={`is-${v}`}>{v > 0 && <Ph n="check" />}</i>)}</div>
    <Chip s={at(21.2, 4.1)} t="+3 since run 1" />
  </>,
  notchcue: <>
    <div className="apc-f k-notch" style={at(4.5, -1, 24)}><em /><p>Present clearly.</p><p>Stay natural.</p><p>Stay on cue.</p></div>
    <div className="apc-chip apc-f k-chip is-white" style={at(9.3, 17.6)}><Ph n="lock-simple" /><span>Notes stay on the Mac</span></div>
  </>,
  rolio: <>
    <Num l="Chance of an offer" n="77" u="%" />
    <div className="apc-f k-stairs">{([['Screening', 34], ['Interviews', 48], ['Finals', 62], ['Offer', 100]] as const).map(([t, h]) => <i key={t} className={h === 100 ? 'is-on' : undefined} style={{ height: `${h}%` }}><span>{t}</span></i>)}</div>
  </>,
  chicane: <>
    <Num l="Final price, four days" n="10,500" />
    <div className="apc-f k-days">{([['Wed', 16], ['Thu', 17], ['Fri', 18], ['Sat', 19], ['Sun', 20], ['Mon', 21]] as const).map(([d, n]) => <i key={d} className={n > 16 && n < 21 ? 'is-on' : undefined}><span>{d}</span><b>{n}</b></i>)}</div>
    <Chip s={at(22.6, 8.2)} t="AED, all in" />
  </>,

  /* Tack: a card is saved, moves with its owner, leaves as a row */
  'tack-1': <>
    <Soft s={at(4.6, 2.6, 22.5, turn(3, .55))} /><Soft s={at(4.2, 4.2, 22.5, turn(-1, .8))} />
    <Task big s={at(4.6, 7.4, 23.5, turn(-4))} h="Check form events" who="Web editor" i="WE" />
    <Chip s={at(19.2, 17.2)} i={<Ok />} t="Saved" />
  </>,
  'tack-2': <>
    <div className="apc-f k-col" style={at(2, 2, 14)}><span>Queued</span></div><div className="apc-f k-col" style={at(17, 2, 14)}><span>In progress</span></div>
    <div className="apc-f k-ghost" style={at(3.2, 6.6, 11.6)} />
    <Task s={at(12.2, 9.3, 18.2, turn(-5))} h="Weekly report" who="Growth analyst" i="GA" />
    <svg className="apc-f k-ptr" style={at(26.4, 17.6)} viewBox="0 0 34 39"><path d="M4.6 3.4 30.1 21l-11.6 1.7-5.9 11.6L4.6 3.4Z" fill="#D2FF00" stroke="#0A0A0A" strokeWidth="2" strokeLinejoin="round" /></svg>
  </>,
  'tack-3': <div className="apc-pane apc-f k-sheet" style={at(3.2, 3, 30)}>
    {[['Task', 'Owner', 'Due'], ['Review a lead handoff', 'Sales', '4 Dec'], ['Campaign mapping', 'Data', '4 Dec'], ['Weekly report', 'Growth', '5 Dec'], ['Experiment brief', 'Growth', '11 Dec']].map((r) => <p key={r[0]}>{r.map((c) => <span key={c}>{c}</span>)}</p>)}
  </div>,

  /* Vetta: what the message says and what it leaves out, the draft that waits, the runs that check it */
  'vetta-1': <>
    <Soft s={at(5, 1.4, 24, { ...turn(4), height: '19em' })} />
    <div className="apc-pane apc-f k-facts" style={at(3.4, 3, 26, turn(-3))}>
      <p><Ok /><span>Wants a trial</span></p><p><Ok /><span>Start next month</span></p><p className="is-open"><em /><span>Team size</span><small>to ask</small></p>
    </div>
  </>,
  'vetta-2': <>
    <Soft s={at(7, 1.6, 21, turn(5, .5))} /><Soft s={at(5.5, 3.6, 22.5, turn(1.5, .8))} />
    <Task big s={at(4, 6.6, 24.5, turn(-3))} h="Reply to Dana K." who="Draft ready" i="DK" />
    <Chip s={at(18.6, 17)} i={<Clock />} t="To review" />
  </>,
  'vetta-3': <div className="apc-f k-run" style={at(2.4, 3.4, 28.2)}>{[1, 2, 3, 4].map((n) => <p key={n} className="apc-pane"><Ok /><span>{`Scenario ${n}`}</span></p>)}</div>,

  /* Unisono: three spellings of one source, one division, and the feed that is late (the cover of the app) */
  'unisono-1': <>
    <div className="apc-f k-names">{['linkedin_ads', 'LI Sponsored', 'Linkedin Q4'].map((x) => <p key={x} className="apc-pane">{x}</p>)}</div>
    <svg className="apc-f k-join" viewBox="0 0 80 160" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2"><path d="M0 22C50 22 30 80 80 80M0 80H80M0 138C50 138 30 80 80 80" /></svg>
    <div className="apc-f k-key" style={at(22.3, 7.9)} dangerouslySetInnerHTML={{ __html: ICONS.LinkedIn }} />
  </>,
  'unisono-2': <>
    <div className="apc-f k-frac"><b>Spend</b><i /><b>Leads</b></div><div className="apc-f k-eq">=</div><div className="apc-f k-res"><span>Cost per lead</span></div>
  </>,

  /* Eligo: the same share in two years, the steps down to it, and what the share is counted from */
  'eligo-1': <div className="apc-f k-two">
    <div><span>A year before</span><p><Dots n={40} on={10} ink /></p></div><div><span>This year</span><p><Dots n={40} on={7} /></p></div>
  </div>,
  'eligo-2': <div className="apc-f k-fun">{([['Registered', 100], ['Booked', 68], ['Came back', 34]] as const).map(([t, w]) => <p key={t} style={{ width: `${w}%` }}><span>{t}</span></p>)}</div>,
  'eligo-3': <>
    <div className="apc-f k-frac is-wide"><b>Came back</b><i /><b>New patients, 90 days on</b></div>
    <Chip s={at(12.6, 17.2)} t="Too recent: left out" />
  </>,

  /* The case of GTM: fifteen working days become one, accounts by score, a draft built on a signal */
  'gtm-1': <><div className="apc-f k-cal">{Array.from({ length: 15 }, (_, k) => <i key={k}>{k === 0 && <b>1</b>}</i>)}</div><Chip s={at(12.4, 17.3)} t="2–3 weeks before" /></>,
  'gtm-2': <><div className="apc-f k-acc">{([['Account A', 92], ['Account B', 78], ['Account C', 40]] as const).map(([t, w]) => <p key={t} className="apc-pane"><span>{t}</span><u><i style={{ width: `${w}%` }} /></u></p>)}</div><Chip s={at(14.6, 17.8)} t="50+ accounts per run" /></>,
  'gtm-3': <><Soft s={at(6, 2, 23, { ...turn(5, .6), height: '15em' })} /><div className="apc-pane apc-f k-draft" style={at(3.6, 4, 25)}><small>Draft</small><b>Account signal</b><u /><u /></div><Chip s={at(18.2, 17)} i={<Ok />} t="Approved" /></>,

  /* Marketing: five layers with analytics under them, the segment that came back, the steps down to revenue. No figures. */
  'mkt-1': <div className="apc-f k-lay">{['CRM', 'SEO', 'CRO', 'Winback', 'Analytics'].map((t) => <p key={t} className={`apc-pane${t === 'Analytics' ? ' is-on' : ''}`}><span>{t}</span></p>)}</div>,
  'mkt-2': <><div className="apc-f k-crowd">{Array.from({ length: 28 }, (_, k) => <i key={k} className={[9, 10, 17, 18, 19].includes(k) ? 'is-on' : undefined}><Ph n="user" /></i>)}</div><Chip s={at(14.6, 17.2)} i={<Ok />} t="Buying again" /></>,
  'mkt-3': <div className="apc-f k-pipe">{([['Visit', 100], ['Lead', 74], ['Deal', 48], ['Revenue', 30]] as const).map(([t, h]) => <i key={t} className={t === 'Revenue' ? 'is-on' : undefined} style={{ height: `${h}%` }}><span>{t}</span></i>)}</div>,

  /* Growth: a tile is five deals in a hundred, two bars at 100 and 135, a mark for each of 45 days */
  'gro-1': <><div className="apc-f k-ba"><div><span>Before</span><b>15%</b></div><div><span>After</span><b>60%</b></div></div><div className="apc-f k-ten">{Array.from({ length: 20 }, (_, k) => <i key={k} className={k < 3 ? 'is-ink' : k < 12 ? 'is-on' : undefined} />)}</div></>,
  'gro-2': <><Num l="ICP to SQL, two quarters on" n="+35" u="%" /><div className="apc-f k-rise"><i /><i className="is-on" /></div></>,
  'gro-3': <><Num l="Deal velocity, days" n="< 45" /><div className="apc-f k-45">{Array.from({ length: 45 }, (_, k) => <i key={k} className={k < 44 ? 'is-ink' : 'is-on'} />)}</div></>,
};
