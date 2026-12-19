/* The right half of a case page header: one product scene per case.
   One number, one picture, the rest hushed, and a decision card over the lower edge. Acting on the card moves the
   number and the picture together; the state before stays behind as a dotted outline.
   All values are made up and the bar of the frame says so. Styles: case-scene.css (classes cs-*). */
import './case-scene.css';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Ph, type PhName } from './ph';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const out = (p: number) => 1 - Math.pow(1 - p, 4);
const even = (p: number) => p;

/* several values that move to their targets together, from wherever they are now; at once under reduced motion */
function useTween(to: number[], ms = 800, ease: (p: number) => number = out) {
  const [v, set] = useState(to);
  const now = useRef(to);
  const key = to.join();
  useEffect(() => {
    const from = now.current;
    if (from.join() === key) return;
    if (calm()) { now.current = to; set(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = ease(p);
      now.current = p < 1 ? from.map((a, i) => a + (to[i] - a) * e) : to;
      set(now.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return v;
}
const int = (n: number) => Math.round(n).toLocaleString('en-US');

function Frame({ icon, name, note, aria, n, unit, loss, children, card }: {
  icon: PhName; name: string; note: string; aria: string; n: number; unit: string; loss?: boolean; children: ReactNode; card: ReactNode;
}) {
  return (
    <figure className="cs" aria-label={aria}>
      <div className="cs__bar"><i aria-hidden="true"><Ph n={icon} s={16} /></i><b>{name}</b><span>{note}</span></div>
      <div className="cs__scene">
        <div className={`cs__n${loss ? ' is-loss' : ''}`}><b>{int(n)}</b><span>{unit}</span></div>
        {children}
      </div>
      {card}
    </figure>
  );
}
/* the decision: what it is about, what is true now, one button. `main` is the only lime in the picture */
function Card({ k, t, go, main, act, children }: { k: string; t: string; go?: string; main?: boolean; act?: () => void; children?: ReactNode }) {
  return (
    <div className="cs__card">
      <div aria-live="polite"><span>{k}</span><p key={t}>{t}</p>{children}</div>
      {go && <button type="button" className={`cs__go${main ? ' is-main' : ''}`} onClick={act}>{go}</button>}
    </div>
  );
}
/* lines between the rows of two lists. `p` says how far along a line is: dotted up to there, solid behind it */
function Wires({ rows, links, className = '' }: { rows: number; links: { a: number; b: number; p: number; on?: boolean }[]; className?: string }) {
  const d = (a: number, b: number) => `M0 ${a * 10 + 5}C50 ${a * 10 + 5} 50 ${b * 10 + 5} 100 ${b * 10 + 5}`;
  const box = { viewBox: `0 0 100 ${rows * 10}`, preserveAspectRatio: 'none' } as const;
  return (
    <div className={`cs-w ${className}`} aria-hidden="true">
      <svg {...box} className="cs-w__ghost">{links.map((l, i) => (l.p < 1 || l.on) && <path key={i} d={d(l.a, l.b)} />)}</svg>
      {links.map((l, i) => l.p > 0 && <svg key={i} {...box} className={l.on ? 'is-on' : ''} style={{ clipPath: `inset(0 ${(1 - l.p) * 100}% 0 0)` }}><path d={d(l.a, l.b)} /></svg>)}
    </div>
  );
}

/* ---------- ecommerce: four steps as one shape; the gap is what stops ---------- */
const BEFORE = [1200, 180, 108, 72], AFTER = [1200, 240, 144, 96];
const UNIT = ['', 'stop before the basket', 'stop before checkout', 'stop before the order'];
const FH = 200;
const top = (n: number) => FH - Math.max(2, (n / 1200) * FH);
const fall = (v: number[], k: number) => `C${k * 100 - 12} ${top(v[k - 1])} ${k * 100 - 16} ${top(v[k])} ${k * 100 + 8} ${top(v[k])}`;
const edge = (v: number[]) => `M0 ${top(v[0])}` + [1, 2, 3].map((k) => `H${k * 100 - 34}${fall(v, k)}`).join('') + 'H400';
const gap = (v: number[], k: number) => `M${k * 100 - 34} ${top(v[k - 1])}${fall(v, k)}H${k < 3 ? k * 100 + 66 : 400}V${top(v[k - 1])}Z`;
function Funnel() {
  const [k, setK] = useState(1), [done, setDone] = useState(false);
  const goal = done ? AFTER : BEFORE;
  const v = useTween(goal);
  const [stop] = useTween([goal[k - 1] - goal[k]], 600);
  return (
    <Frame icon="chart-bar" name="Funnel" note="Illustrative numbers" aria="Funnel from product views to orders. Fictional values." n={stop} unit={UNIT[k]} loss
      card={done
        ? <Card k="If 20% carry on" t="96 orders instead of 72" go="Start over" act={() => setDone(false)} />
        : <Card k="Largest drop" t="Product page to basket" go="Test the basket step" main act={() => { setK(1); setDone(true); }} />}>
      <div className="cs-f">
        <svg viewBox={`0 0 400 ${FH}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="cs-lit"><rect x={k * 100 - 34} y="0" width={k < 3 ? 100 : 134} height={FH} style={{ transition: 'x .5s var(--out)' }} /></clipPath>
          </defs>
          <path className="cs-f__gap" d={gap(v, k)} />
          <path className="cs-f__all" d={`${edge(v)}V${FH}H0Z`} />
          <path className="cs-f__lit" d={`${edge(v)}V${FH}H0Z`} clipPath="url(#cs-lit)" />
          {done && <path className="cs-f__was" d={edge(BEFORE)} />}
          {done && <path className="cs-f__was is-over" d={edge(BEFORE)} clipPath="url(#cs-lit)" />}
        </svg>
        <div className="cs-f__k">
          <div><b>{int(v[0])}</b><span>Product views</span></div>
          {['Basket', 'Checkout', 'Orders'].map((x, i) => (
            <button key={x} type="button" aria-pressed={k === i + 1} onClick={() => setK(i + 1)}><b>{int(v[i + 1])}</b><span>{x}</span></button>))}
        </div>
      </div>
    </Frame>
  );
}

/* ---------- form to CRM: six fields find their place in one record ---------- */
const FIELDS = ['Name', 'Work email', 'Company', 'Role', 'Team size', 'Source'], PLACE = [2, 3, 0, 4, 1, 5];
function Handoff() {
  const [sent, setSent] = useState(false);
  const [p] = useTween([sent ? 6 : 0], sent ? 1900 : 300, even);
  const all = p >= 6;
  return (
    <Frame icon="envelope-simple" name="Handoff" note="Fictional submission" aria="One form submission traced to a CRM record with an owner. Fictional values." n={Math.floor(p)} unit="of 6 fields in the CRM"
      card={all
        ? <Card k="1 record, 1 owner" t="Picked by the routing rule" go="Start over" act={() => setSent(false)} />
        : <Card k="Owner" t="Nobody yet" go="Send the submission" main act={() => setSent(true)} />}>
      <div className="cs-h">
        <div className="cs-col"><p>Form</p><ul>{FIELDS.map((f, i) => <li key={f} className={p > i ? '' : 'is-lit'}>{f}</li>)}</ul></div>
        <Wires rows={6} links={FIELDS.map((_, i) => ({ a: i, b: PLACE[i], p: Math.min(1, Math.max(0, p - i)), on: true }))} />
        <div className="cs-col cs-col--to"><p>CRM</p><ul>{FIELDS.map((_, slot) => { const i = PLACE.indexOf(slot), in_ = p >= i + 1; return <li key={slot} className={in_ ? 'is-lit' : 'is-empty'}>{FIELDS[i]}{in_ && <Ph n="check" s={14} />}</li>; })}</ul></div>
      </div>
    </Frame>
  );
}

/* ---------- landing pages: one page for everyone splits into one per segment ---------- */
function Landing() {
  const [own, setOwn] = useState(false);
  const [t] = useTween([own ? 1 : 0]);
  const at = (i: number) => 50 + (i - 1) * 34 * t;
  const w = 48 - 16 * t;
  return (
    <Frame icon="copy" name="Landing pages" note="Fictional segments" aria="Three segments, one general page or one page per segment. Fictional values." n={1 + 2 * t} unit={own ? 'pages, one event' : 'page for 3 segments'}
      card={own
        ? <Card k="A page per segment" t="Each page counts the next step the same way" go="One general page" act={() => setOwn(false)} />
        : <Card k="One general page" t="Answers no segment in particular" go="A page per segment" main act={() => setOwn(true)} />}>
      <div className="cs-l">
        <div className="cs-l__seg">{['A', 'B', 'C'].map((x) => <span key={x}>{`Segment ${x}`}</span>)}</div>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">{[0, 1, 2].map((i) => <path key={i} d={`M${16 + i * 34} 0C${16 + i * 34} 22 ${at(i)} 18 ${at(i)} 40`} />)}</svg>
        <div className="cs-l__pages">
          {own && <i className="cs-l__was" aria-hidden="true" />}
          {[0, 2, 1].map((i) => (
            <div key={i} className={`cs-l__p${own ? ' is-own' : ''}`} style={{ insetInlineStart: `${at(i) - w / 2}%`, width: `${w}%`, opacity: i === 1 ? 1 : Math.min(1, t * 2.5) }} aria-hidden={i !== 1 && !own}>
              <b>{own ? `Page ${'ABC'[i]}` : i === 1 ? 'One product page' : ''}</b><i /><i /><i /><em />
              {own && <small><Ph n="check" s={12} /><span>Next step tracked</span></small>}
            </div>))}
        </div>
      </div>
    </Frame>
  );
}

/* ---------- lifecycle: three signals, who acts on each ---------- */
const LANES = [
  { s: 'Onboarding stalled', a: 'A person approves', o: 'CS lead', who: true },
  { s: 'Usage drops', a: 'Draft a check-in', o: 'CS lead', who: false },
  { s: 'Billing issue', a: 'A person approves', o: 'Finance', who: true },
];
function Lifecycle() {
  const [k, setK] = useState(0), [ok, setOk] = useState<boolean[]>([false, false, false]);
  const left = LANES.filter((l, i) => l.who && !ok[i]).length;
  const [n] = useTween([left], 500);
  const l = LANES[k];
  return (
    <Frame icon="user" name="Scenarios" note="Not built" aria="Lifecycle scenarios, each with an owner and an action. Fictional values." n={n} unit="of 3 wait for a person"
      card={!l.who ? <Card k={l.s} t="The system drafts a check-in" />
        : ok[k] ? <Card k={l.s} t="Approved" go="Start over" act={() => setOk([false, false, false])} />
          : <Card k={l.s} t="A person approves" go="Approve" main act={() => setOk(ok.map((x, i) => x || i === k))} />}>
      <div className="cs-c">{LANES.map((x, i) => (
        <button key={x.s} type="button" aria-pressed={k === i} className={ok[i] ? 'is-ok' : x.who ? '' : 'is-auto'} onClick={() => setK(i)}>
          <b>{x.s}</b><i aria-hidden="true" /><span className="cs-c__a">{ok[i] ? <Ph n="check" s={14} /> : <u aria-hidden="true" />}<span>{x.a}</span></span><i aria-hidden="true" /><span className="cs-c__o">{x.o}</span>
        </button>))}</div>
    </Frame>
  );
}

/* ---------- data engine: three feeds, the last day of one is missing ---------- */
const DAYS = [
  [52, 60, 48, 66, 70, 44, 38, 62, 68, 58, 74, 80, 50, 72],
  [40, 46, 58, 52, 64, 36, 30, 56, 60, 66, 54, 70, 42, 64],
  [34, 50, 42, 60, 56, 28, 24, 48, 58, 52, 64, 60, 36, 56],
];
function Feeds() {
  const [here, setHere] = useState(false);
  const [n, g] = useTween([here ? 3 : 2, here ? 1 : 0]);
  const rows = [['Ads', 'Refreshed 06:10'], ['Web analytics', 'Refreshed 06:12'], ['CRM', here ? 'Refreshed 06:41' : 'Waiting for the export']];
  return (
    <Frame icon="gauge" name="Feeds" note="Fictional feeds" aria="Source feeds with their own run state, one of them late. Fictional values." n={n} unit="of 3 feeds are current"
      card={here
        ? <Card k="Snapshot, 3 Nov" t="Validated for the period" go="Make the CRM late again" act={() => setHere(false)} />
        : <Card k="Snapshot, 3 Nov" t="Held back for the CRM" go="Deliver the CRM export" main act={() => setHere(true)} />}>
      <ul className="cs-d">{rows.map(([name, at], r) => (
        <li key={name} className={r === 2 ? (here ? 'is-back' : 'is-late') : ''}>
          <div><b>{name}</b><small>{at}</small></div>
          <span aria-hidden="true">{DAYS[r].map((h, d) => {
            const last = d === 13, crm = r === 2 && last;
            return <i key={d} className={crm ? 'is-slot' : last ? 'is-last' : ''} style={{ height: `${h}%`, ['--i' as string]: d + r * 4 } as CSSProperties}>{crm && <u style={{ height: `${g * 100}%` }} />}</i>;
          })}</span>
        </li>))}</ul>
    </Frame>
  );
}

/* ---------- migration: old addresses to live successors, released in batches ---------- */
const URLS = [['/pricing-old', '/pricing'], ['/solutions/crm', '/crm'], ['/blog/launch', '/insights/launch'], ['/contact-us', '/contact']];
function Migration() {
  const [s, setS] = useState(0);
  const [live, p] = useTween([s === 2 ? 4 : 2, s === 2 ? 2 : 0], 1000);
  const card = [
    <Card key="0" k="Batch 2" t="Not checked yet" go="Check batch 2" main act={() => setS(1)} />,
    <Card key="1" k="Batch 2" t="Templates, forms and key paths pass" go="Release batch 2" main act={() => setS(2)} />,
    <Card key="2" k="Batch 2" t="Every old URL has a live successor" go="Start over" act={() => setS(0)} />,
  ][s];
  const state = ['Planned', 'Checked', 'Live'][s];
  return (
    <Frame icon="link-simple" name="Redirect map" note="Fictional URLs" aria="Redirect map with four sample URLs. Fictional values." n={live} unit="of 4 live" card={card}>
      <div className="cs-m">
        <ul>{URLS.map(([a], i) => <li key={a}><b dir="ltr">{a}</b><small>{i < 2 ? 'Batch 1' : 'Batch 2'}</small></li>)}</ul>
        <Wires rows={4} links={URLS.map((_, i) => ({ a: i, b: i, p: i < 2 ? 1 : Math.min(1, Math.max(0, p - (i - 2))), on: i > 1 }))} />
        <ul>{URLS.map(([, b], i) => <li key={b} className={i < 2 || s === 2 ? 'is-lit' : s === 1 ? 'is-ok' : 'is-wait'}><b dir="ltr">{b}</b><small>{i < 2 ? 'Live' : state}</small></li>)}</ul>
      </div>
    </Frame>
  );
}

/* ---------- site rebuild: edits made on the page go out as one approved release, and one step takes it back ---------- */
const EDITS = [['Hero headline', true], ['Pricing questions', true], ['Customer story photo', false], ['Footer links', true]] as const;
const RELEASES = [11, 12, 13, 14];
function Release() {
  const [s, setS] = useState(0);
  const [n] = useTween([s === 1 ? 14 : 13], 700);
  const at = (r: number) => `${((r - 11) / 3) * 100}%`;
  const card = [
    <Card k="Release 14" t="Three approved edits. The photo waits for review" go="Release to production" main act={() => setS(1)} />,
    <Card k="Release 14 is live" t="Release 13 is kept one step back" go="Roll back" act={() => setS(2)} />,
    <Card k="Release 13 is back" t="It comes back as a new commit, and history stays" go="Start over" act={() => setS(0)} />,
  ][s];
  return (
    <Frame icon="pencil-simple" name="Release" note="Fictional edits" aria="Edits made on the page, released to production as one approved state and rolled back. Fictional values." n={n} unit="is the release on production" card={card}>
      <ul className="cs-r">{EDITS.map(([w, ok]) => (
        <li key={w} className={ok ? (s === 1 ? 'is-live' : '') : 'is-wait'}>
          <b>{w}</b>
          <small>{ok ? (s === 1 ? 'Live' : 'Approved') : 'Waiting for review'}</small>
          <span aria-hidden="true">{ok ? <Ph n="check" s={14} /> : <u />}</span>
        </li>))}</ul>
      <div className="cs-r__rail" aria-hidden="true">
        <i className="cs-r__line" />
        {RELEASES.map((r) => <span key={r} className={r <= Math.round(n) ? 'is-past' : ''} style={{ insetInlineStart: at(r) }}><em>{r}</em></span>)}
        {s === 1 && <span className="cs-r__was" style={{ insetInlineStart: at(13) }} />}
        <b className="cs-r__on" style={{ insetInlineStart: at(n) }}>Production</b>
      </div>
    </Frame>
  );
}

/* ---------- cost ledger: every tool one monthly line; the month's books change it only after a person applies them ---------- */
const LEDGER = [
  { t: 'CRM', who: 'Sales', was: 1240, now: 1240 },
  { t: 'Email platform', who: 'Marketing', was: 860, now: 860 },
  { t: 'Design suite', who: 'Product', was: 720, now: 760, moves: true },
  { t: 'Analytics', who: 'Growth', was: 400, now: 540, guess: true },
  { t: 'Video calls', who: 'Everyone', was: 380, now: 380 },
];
const MAX = 1240;
function Ledger() {
  const [on, setOn] = useState(false);
  const v = useTween([...LEDGER.map((l) => (on ? l.now : l.was)), LEDGER.reduce((s, l) => s + (on ? l.now : l.was), 0)], 800);
  return (
    <Frame icon="scales" name="Tool costs" note="Fictional ledger" aria="Monthly software cost per tool, compared with the month's books. Fictional values." n={v[LEDGER.length]} unit="euros a month on 5 tools"
      card={on
        ? <Card k="Books applied" t="Two lines moved to what was booked" go="Start over" act={() => setOn(false)} />
        : <Card k="New month in the books" t="Nothing changes until a person applies it" go="Apply the books" main act={() => setOn(true)} />}>
      <ul className="cs-g">{LEDGER.map((l, i) => (
        <li key={l.t} className={`${l.guess && !on ? 'is-guess' : ''}${l.moves || l.guess ? (on ? ' is-done' : ' is-off') : ''}`}>
          <div><b>{l.t}</b><small>{l.guess && !on ? 'Estimate' : (l.moves || l.guess) ? (on ? 'Matches the books' : 'Differs from the books') : l.who}</small></div>
          <span className="cs-g__bar" aria-hidden="true"><i style={{ width: `${(v[i] / MAX) * 100}%` }} />{on && l.was !== l.now && <u style={{ width: `${(l.was / MAX) * 100}%` }} />}</span>
          <em dir="ltr">€{int(v[i])}</em>
        </li>))}</ul>
    </Frame>
  );
}

export const CASE_SCENES: Record<string, () => ReactNode> = {
  'work/ecommerce-funnel-diagnosis': Funnel,
  'work/form-to-crm-handoff': Handoff,
  'work/industry-landing-pages': Landing,
  'work/lifecycle-intervention-design': Lifecycle,
  'work/multichannel-data-engine': Feeds,
  'work/website-migration': Migration,
  'work/saas-website-rebuild': Release,
  'work/tool-cost-ledger': Ledger,
};
