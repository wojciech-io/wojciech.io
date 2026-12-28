/* r38 one pipeline, after Ramp's "Systems that never spoke / Now sing together", as one scroll: the scattered tools with the
   manual handoffs written on the lines, then they fold into one window where one lead runs through six steps at the pace you
   scroll. Before a step is reached it stays grey; once it runs, its tool takes its own colours (Wojciech, 16.12.2026).
   When the first lead is done the pipeline keeps working: new leads pass through, one step in focus at a time, while the
   section is on screen. An illustration of a typical B2B setup, not a client's data. */
import './pipeline.css';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CHAOS, Ic, type MarkT } from './showcase';
import { Ph } from './ph';

const HAND: [number, number, string, number?, number?][] = [
  [6, 0, 'export to a sheet', 10, 45], [0, 1, 'who owns this?', 27.5, 18], [5, 3, 'forwarded by hand', 51, 29], [3, 2, 'copied into the CRM'],
  [2, 4, 'checked against a 2023 PDF', 76, 25], [5, 8, 'scored by an old model', 52, 74], [9, 7, 'nobody trusts the number', 89, 69],
];
const H_EST = [150, 70, 80, 72, 120, 150, 90, 70, 80, 60];

/* ---------- the leads. Every long text of every lead is in the page from the start, stacked in one cell, so the cards
   never change height and the translations find them. ---------- */
type Lead = { who: string; role: string; co: string; other: string; quote: string; people: number; jobs: number; region: string; score: number[]; owner: number; reply: string };
const LEADS: Lead[] = [
  { who: 'Daniel Park', role: 'Ops lead, Eastgate Utilities', co: 'Eastgate Utilities', other: 'Eastgate GmbH', quote: '“Our HubSpot is a mess. Can you help us clean it up before Q1?”', people: 240, jobs: 3, region: 'DACH', score: [82, 64, 70, 48], owner: 0,
    reply: 'Hi Daniel, two questions before a call: how many people work in HubSpot, and who owns the lead stages? Thursday 10:00 or Friday 14:00?' },
  { who: 'Sofia Lind', role: 'Marketing lead, Northbay Clinic', co: 'Northbay Clinic', other: 'Northbay Dental', quote: '“Leads from our website wait for days. Can this be faster?”', people: 95, jobs: 2, region: 'Benelux', score: [74, 88, 52, 66], owner: 1,
    reply: 'Hi Sofia, how many leads come in each week, and who answers them today? Tuesday 9:00 or Wednesday 13:00?' },
  { who: 'Omar Reyes', role: 'Sales lead, Kestrel Labs', co: 'Kestrel Labs', other: 'Kestrel Ltd', quote: '“Sales and marketing report different numbers. Which one is right?”', people: 410, jobs: 6, region: 'UK', score: [91, 72, 88, 59], owner: 2,
    reply: 'Hi Omar, which two reports disagree, and who reads them? Monday 11:00 or Tuesday 15:00?' },
];
const OWNERS = ['Anna Kowal', 'Mia Jansen', 'Julia Novak'];
const PPL = ['A', 'M', 'J', 'K', 'T'];
const BARS = ['Fit with the ICP', 'Buying intent', 'Company size', 'Timing'];
const OPEN: [string, string][] = [['Northbay Clinic', '€12,400'], ['Fernwood', '€8,900'], ['Avery Admin', '€21,000'], ['Kestrel Labs', '€4,300'], ['Harbor & Co', '€15,750']];

/* ---------- the six steps: the tool that does it, what happened, and the value for this lead ---------- */
const STEPS: { mk?: string; i: string; t: string; v: (l: Lead, sent: boolean) => string }[] = [
  { mk: 'Gmail', i: 'mail', t: 'New form on the website', v: (l) => l.who },
  { mk: 'HubSpot', i: 'link', t: 'Matched in HubSpot, no duplicate', v: (l) => l.co },
  { mk: 'LinkedIn', i: 'plus', t: 'Company size and open roles added', v: (l) => `${l.people} people` },
  { i: 'gauge', t: 'Scored against your ideal customer', v: (l) => `${l.score[0]} of 100` },
  { mk: 'Slack', i: 'user', t: 'Sent to the right owner', v: (l) => OWNERS[l.owner] },
  { mk: 'Claude', i: 'pen', t: 'Reply drafted from your notes', v: (_, sent) => (sent ? 'Sent' : 'Waiting for you') },
];
const N = STEPS.length;

/* ---------- tools: the grey mark of the site, and the same mark in its own colours on top. Opacity does the switch. ---------- */
const SLACK = ['#E01E5A', '#36C5F0', '#2EB67D', '#ECB22E'];
const COLOR: Record<string, JSX.Element> = {
  Gmail: <svg viewBox="52 42 88 66"><path fill="#4285F4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" /><path fill="#34A853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" /><path fill="#FBBC04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" /><path fill="#EA4335" d="M72 74V48l24 18 24-18v26L96 92" /><path fill="#C5221F" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" /></svg>,
  Slack: <svg viewBox="0 0 24 24">{[
    'M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522z',
    'M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521z',
    'M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522z',
    'M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523z',
  ].map((d, i) => <path key={i} d={d} fill={SLACK[i]} />)}</svg>,
};
const TINT: Record<string, string> = { HubSpot: '#FF5C35', LinkedIn: '#0A66C2', Claude: '#D97757' };
function Tool({ n, Mark }: { n: string; Mark: MarkT }) {
  return <span className="pq-tool"><span className="pq-tool__g"><Mark n={n} /></span><span className="pq-tool__c" style={{ color: TINT[n] }}>{COLOR[n] ?? <Mark n={n} />}</span></span>;
}
const Tile = ({ k, Mark }: { k: number; Mark: MarkT }) => { const s = STEPS[k]; return <span className={`pq-tile${s.mk ? '' : ' pq-tile--own'}`} aria-hidden="true">{s.mk ? <Tool n={s.mk} Mark={Mark} /> : <Ic i={s.i} />}</span>; };
const Ok = () => <i className="pq-ok" aria-hidden="true"><Ph n="check" s={10} /></i>;

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

/** A number that counts to its new value. Nothing moves when `on` is false: it shows the value. */
function Count({ v, on }: { v: number; on: boolean }) {
  const [x, set] = useState(v);
  const now = useRef(v);
  useEffect(() => {
    if (!on || now.current === v) { now.current = v; set(v); return; }
    const a = now.current, t0 = performance.now(); let raf = 0;
    const f = (t: number) => { const q = clamp01((t - t0) / 650); now.current = Math.round(a + (v - a) * (1 - (1 - q) ** 3)); set(now.current); if (q < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [v, on]);
  return <>{x}</>;
}
/** The same spot for every lead, in one cell; the tallest sets the size and only the current one shows. */
const Each = ({ at, of, as: T = 'div', className = '' }: { at: number; of: (l: Lead) => ReactNode; as?: 'div' | 'p' | 'span'; className?: string }) => (
  <div className="pq-stack">{LEADS.map((l, i) => <T key={i} className={`${className}${i === at ? ' on' : ''}`} aria-hidden={i !== at}>{of(l)}</T>)}</div>
);

/* ---------- after the first lead: beat 0 sends its reply, then seven beats per lead (six steps and the approval) ---------- */
const HOLD = (s: number) => (s === 6 ? 1500 : s === 5 ? 1700 : 950);
const leadOf = (b: number) => (b < 1 ? 0 : (1 + Math.floor((b - 1) / 7)) % LEADS.length);
const stepOf = (b: number) => (b < 1 ? 6 : (b - 1) % 7);

export function Pipeline({ Mark }: { Mark: MarkT }) {
  const ref = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const calmNow = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [p, setP] = useState(0);
  const [beat, setBeat] = useState(-1);
  const [seen, setSeen] = useState(false);
  const [pos, setPos] = useState<{ t: [number, number][]; d: number[] }>({ t: [], d: [] });

  /* With reduced motion the section still follows the scroll: the reader moves it, so before and after both show. */
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = ref.current!.getBoundingClientRect();
      setP(clamp01(-r.top / Math.max(1, r.height - innerHeight)));
    }); };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const fold = ease((p - 0.1) / 0.26);
  const k = calmNow ? (fold < 0.5 ? 0 : 1) : fold;                     /* 0 = scattered tools, 1 = one window; reduced motion swaps them in one go */
  const n = Math.min(N + 1, Math.floor(clamp01((p - 0.36) / 0.44) * (N + 1.0001)));   /* steps reached by the scroll */
  const done = n > N;

  /* the pipeline works on its own only where someone can see it */
  useEffect(() => {
    if (calmNow) return;
    let inView = false;
    const set = () => setSeen(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; set(); }, { rootMargin: '-20% 0px' });
    io.observe(ref.current!); document.addEventListener('visibilitychange', set);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', set); };
  }, [calmNow]);
  useEffect(() => { if (!done) setBeat(-1); }, [done]);
  useEffect(() => {
    if (calmNow || !done || !seen) return;
    const t = setTimeout(() => setBeat(beat >= 7 * LEADS.length ? 1 : beat + 1), beat < 0 ? 1900 : HOLD(stepOf(beat)));
    return () => clearTimeout(t);
  }, [calmNow, done, seen, beat]);

  const live = done && beat >= 0;
  const lead = live ? leadOf(beat) : 0;
  const s = live ? stepOf(beat) : done ? 5 : n - 1;                    /* the step the lead is at: -1 none, 6 sent */
  const cur = live ? (s < N ? s : -1) : done ? -1 : s;                 /* the one step that is working now */
  const sent = live && s === 6;
  const prev = (lead + LEADS.length - 1) % LEADS.length;
  const at = (j: number) => (live && j > s ? prev : lead);             /* whose data a card shows: the new lead arrives step by step */
  const L = (j: number) => LEADS[at(j)];
  const card = (j: number) => `pq__c${n > j ? ' in' : ''}${j === cur || (j === 5 && done && s >= 5) ? ' on' : ''}`;
  const moving = !calmNow && n > 0;

  /* where the lead stops: in the gap beside each card, and on each icon of the list */
  useLayoutEffect(() => {
    const g = grid.current; if (!g) return;
    const m = () => {
      const main = g.querySelector<HTMLElement>('.pq__col--main'); if (!main) return;
      const t = [...g.querySelectorAll<HTMLElement>('[data-step]')].map((c): [number, number] => {
        const col = c.parentElement as HTMLElement;
        const left = col.offsetLeft < main.offsetLeft;
        return [left ? col.offsetLeft + col.offsetWidth + 5 : col.offsetLeft - 5, col.offsetTop + c.offsetTop + 28];
      });
      const d = [...g.querySelectorAll<HTMLElement>('.pq__log > li')].map((li) => li.offsetTop);
      setPos({ t, d });
      /* the stage fills the window, the finished pipeline does not: the empty rest goes to the CSS (pipeline.css, .pq) */
      if (stage) ref.current?.style.setProperty('--pq-tail', `${Math.max(0, Math.round(stage.clientHeight - g.offsetTop - g.offsetHeight))}px`);
    };
    const stage = g.closest<HTMLElement>('.pq__stage');
    m(); const ro = new ResizeObserver(m); ro.observe(g); if (stage) ro.observe(stage); g.querySelectorAll('.pq__col').forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, []);

  const stop = Math.min(5, Math.max(0, s));
  const [tx, ty] = pos.t[stop] ?? [0, 0];
  const token = { '--x': `${tx}px`, '--y': `${ty}px` } as CSSProperties;
  const ctr = (i: number) => [CHAOS[i].x + (i === 3 ? 72 : CHAOS[i].w) / 24, CHAOS[i].y + H_EST[i] / 13];
  const busy = cur >= 0 ? STEPS[cur].mk : undefined;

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
              <div key={i} className="pq__it" style={{ left: `${c.x + (40 - c.x) * k}%`, top: `${c.y + (30 - c.y) * k}%`, width: c.w, scale: `${1 - 0.45 * k}` }}>{c.el(Mark)}</div>
            ))}
            {HAND.map(([f, t, l, lx, ly], i) => { const [a, b] = ctr(f), [c, d] = ctr(t); return <em key={i} className="pq__hand" style={{ left: `${lx ?? (a + c) / 2}%`, top: `${ly ?? (b + d) / 2 - 4}%`, opacity: 1 - clamp01(k * 2.5) }}>{l}</em>; })}
          </div>
          <div className={`pq__sys${moving ? ' is-run' : ''}${live ? ' is-live' : ''}`} style={{ opacity: clamp01((k - 0.35) / 0.5), visibility: k > 0.3 ? 'visible' : 'hidden' }}>
            <div className="pq__grid2" ref={grid} style={{ scale: `${0.96 + 0.04 * k}` }}>
              <div className={`pq__col pq__col--edge${done ? ' in' : ''}`} aria-hidden="true">
                <div className="pq__c"><small>Open leads</small>{OPEN.map(([x, v]) => <p key={x} className={`pq__row pq-open${live && LEADS[lead].co === x ? ' on' : ''}`}><span>{x}</span><em>{v}</em></p>)}</div>
                <div className="pq__c"><small>Last 90 days</small><p className="pq__row"><span>Forms</span><em>214</em></p><p className="pq__row"><span>Replied in a day</span><em>31%</em></p></div>
              </div>
              <div className="pq__col">
                <div className={card(0)} data-step><p className="pq-h"><Tile k={0} Mark={Mark} /><small>Website form</small><Ok /></p>
                  <Each at={at(0)} as="p" className="pq__from" of={(l) => <><i>{l.who[0]}</i><span><b>{l.who}</b><em>{l.role}</em></span></>} />
                  <Each at={at(0)} as="p" className="pq__quote" of={(l) => l.quote} /></div>
                <div className={card(1)} data-step><p className="pq-h"><Tile k={1} Mark={Mark} /><small>Matching in HubSpot</small><Ok /></p>
                  <div className="pq__row"><Each at={at(1)} as="span" of={(l) => l.co} /><em className="ok">Existing account</em></div>
                  <div className="pq__row"><Each at={at(1)} as="span" of={(l) => l.other} /><em>Different company</em></div></div>
                <div className={card(2)} data-step><p className="pq-h"><Tile k={2} Mark={Mark} /><small>Enriching</small><Ok /></p>
                  <div className="pq__nums"><span><b><Count v={n > 2 ? L(2).people : 0} on={moving} /></b>people</span><span><b><Count v={n > 2 ? L(2).jobs : 0} on={moving} /></b>open sales ops roles</span><Each at={at(2)} as="span" of={(l) => <><b>{l.region}</b>region</>} /></div></div>
              </div>
              <div className="pq__col pq__col--main">
                <i className="pq-track" aria-hidden="true" style={{ scale: `1 ${clamp01((Math.min(n, 3)) / 3)}` }} />
                <div className="pq__c pq__agent">
                  <p className="pq__agent-h">New lead from the contact form<em>{cur >= 0 ? `Step ${cur + 1} of ${N}` : done ? 'Done in 4 min' : 'Waiting'}</em></p>
                  <ol className="pq__log">{STEPS.map((x, i) => (
                    <li key={i} className={(i < n ? 'in' : '') + (i === cur ? ' now' : '')}>
                      <span className="pq__ic"><Tile k={i} Mark={Mark} /><i className="pq-ring" /><Ok /></span>
                      <span className="pq__lt"><span>{x.t}</span><b key={`${at(i)}${i === 5 && sent}`} className={i === 5 ? (sent ? 'is-sent' : 'is-wait') : ''}>{x.v(L(i), i === 5 && sent)}</b></span>
                    </li>))}
                    <li key={`run${lead}`} className={`pq-run${sent ? ' out' : ''}`} role="presentation" aria-hidden="true" style={{ translate: `0 ${pos.d[stop] ?? 0}px` }}>{LEADS[lead].who[0]}</li>
                  </ol>
                  <div className="pq-foot">
                    <p className={`pq__done${done ? ' in' : ''}`} aria-hidden={!done}><b>4 min</b> from the form to a reply ready to send<s>before: 6 days</s></p>
                    <p className={`pq__ask${done ? ' out' : ''}`} aria-hidden="true"><span>Ask about this lead</span><i><Ph n="arrow-right" /></i></p>
                  </div>
                </div>
              </div>
              <div className="pq__col">
                <i className="pq-track" aria-hidden="true" style={{ scale: `1 ${clamp01((n - 3) / 3)}` }} />
                <div className={card(3)} data-step><p className="pq-h"><Tile k={3} Mark={Mark} /><small>Scoring</small><Ok /></p>{BARS.map((l, j) => { const v = n > 3 ? L(3).score[j] : 0; return <p key={l} className="pq__bar2" style={{ '--j': j } as CSSProperties}><span>{l}<em>{v ? <Count v={v} on={moving} /> : ''}</em></span><i><i style={{ transform: `scaleX(${v / 100})` }} /></i></p>; })}</div>
                <div className={card(4)} data-step><p className="pq-h"><Tile k={4} Mark={Mark} /><small>Routing</small><Ok /></p>
                  <p className="pq__ppl">{PPL.map((x, j) => <i key={x} className={j === L(4).owner && n > 4 ? 'on' : ''}>{x}</i>)}</p>
                  <div className="pq__row"><Each at={at(4)} as="span" of={(l) => `${OWNERS[l.owner]}, ${l.region}`} /><em className={n > 4 ? 'ok' : ''}>{n > 4 ? 'Notified' : 'Owner'}</em></div></div>
                <div className={`${card(5)}${sent ? ' is-sent' : ''}`} data-step><p className="pq-h"><Tile k={5} Mark={Mark} /><small>Draft reply</small><Ok /></p>
                  <Each at={at(5)} as="p" className="pq__mailp" of={(l) => l.reply} />
                  <p className="pq__btns"><span>Edit</span><b><u>Approve and send</u><u aria-hidden={!sent}><Ph n="check" s={13} />Sent</u></b></p></div>
              </div>
              <div className={`pq__col pq__col--edge${done ? ' in' : ''}`} aria-hidden="true">
                <div className="pq__c"><small>Connected</small>{['Gmail', 'HubSpot', 'LinkedIn', 'Slack', 'Claude'].map((x) => <p key={x} className={`pq__row pq-con${x === busy ? ' on' : ''}${STEPS.findIndex((q) => q.mk === x) < n ? ' in' : ''}`}><span><Tool n={x} Mark={Mark} />{x}</span><i /></p>)}</div>
                <div className="pq__c"><small>Rules</small><p className="pq__row"><span>Nothing is sent without you</span></p><p className="pq__row"><span>Owner by region</span></p></div>
              </div>
              <div className={`pq-fly${n > 0 && !calmNow ? ' in' : ''}${sent ? ' out' : ''}`} style={token} aria-hidden="true" key={lead}>
                {[3, 2, 1].map((x) => <i key={x} style={{ '--g': x } as CSSProperties} />)}
                <b>{LEADS[lead].who[0]}</b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
