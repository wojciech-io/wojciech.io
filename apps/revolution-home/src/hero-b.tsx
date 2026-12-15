/* Hero, version B of the test (hero-test.ts): the headline and the prompt on a plain page, then one app
   window instead of the portrait. Built the way Linear shows its product: a whole, dense, quiet app at real interface
   sizes (13 to 14 px), one lit focus (the drafted reply) and the rest hushed. Relora on sample data: the thread with
   Daniel, what Relora read, the draft with its sources, and the account beside it. The site's neutrals and the lime,
   nothing else. */
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { at, DUE, LEADS, path, pts, TODAY, tween, vec, Y } from './data/hero-story';
import './hero-b.css';

type MarkT = ComponentType<{ n: string }>;

const P: Record<string, string> = {
  inbox: 'M4 13h4l1.5 2h5L16 13h4M4 13l2.2-7h11.6L20 13v6H4z',
  wait: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M16 5.3a3 3 0 0 1 0 5.6M17.6 14.6c1.6.6 2.6 2 2.9 4.4',
  org: 'M4 20V6l7-3v17M11 9h9v11M7 8v.01M7 12v.01M7 16v.01M15 13v.01M15 17v.01',
  note: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', file: 'M6 4h8l4 4v12H6zM9 13h6M9 17h4',
  spark: 'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z', send: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12.5l4.5 4.5L19 7', chev: 'M9 6l6 6-6 6',
};
const I = ({ n }: { n: string }) => <svg className="lw-i" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;

const PEOPLE: [string, string, number][] = [...LEADS.map((l): [string, string, number] => [l.i, l.n, l.w]), ['AK', 'Aisha Khan', 38]];
const AXIS: [string, number][] = [['2 Nov', 213], ['16 Nov', 427], ['Today', TODAY]];
const START = Date.UTC(2026, 9, 19), DAY = 864e5;

/* The scene runs on its own once it is on screen: a pointer drags along the warmth line, the reply slides in, the pointer
   approves it, the forecast lifts, and the next person comes up in the same window. It never empties. A visitor who
   clicks or drags takes over; the scene picks up again five seconds after the last touch. Reduced motion shows the end. */
function Window() {
  const ref = useRef<HTMLElement>(null), cur = useRef<HTMLSpanElement>(null), num = useRef<HTMLElement>(null);
  const [p, setP] = useState(0); const [fc, setFc] = useState(true); const [card, setCard] = useState(true); const [sent, setSent] = useState(false); const [scrub, setScrub] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const api = useRef<{ pick: (k: number) => void; send: () => void; down: (e: React.PointerEvent) => void; move: (e: React.PointerEvent) => void; up: () => void } | null>(null);
  const lead = LEADS[p];

  useEffect(() => {
    const el = ref.current!; const $ = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const ln = $<SVGPathElement>('.lw__ln'), fill = $<SVGPathElement>('.lw__fill'), fcp = $<SVGPathElement>('.lw__fc'), wm = $<SVGPathElement>('.lw__wm'), today = $<SVGLineElement>('.lw__today');
    const evs = [...el.querySelectorAll<HTMLElement>('.lw__ev')], dot = $<HTMLElement>('.lw__dot'), day = $<HTMLElement>('.lw__day'), chart = $<SVGSVGElement>('.lw__chart');
    let v = vec(LEADS[0]), who = 0, run = 0, idle = 0, stop = () => {}, on = false, drag = false;
    const put = (e: HTMLElement, x: number, w: number) => { e.style.left = `${x / 8}%`; e.style.setProperty('--y', String(Y(w) / 240)); };
    const draw = () => {
      const k = pts(v), d = path(k), y = Y(k[7][1]), yf = Y(v[20]), yh = Y(v[21]);
      ln.setAttribute('d', d); fill.setAttribute('d', `${d} L640 240 L0 240 Z`);
      fcp.setAttribute('d', `M640 ${y} C690 ${y + 4} 728 ${yf - 14} ${DUE} ${yf}`); wm.setAttribute('d', `M640 ${y} C690 ${y - 3} 728 ${yh + 3} ${DUE} ${yh}`);
      today.setAttribute('y1', String(y)); el.style.setProperty('--yf', String(yf / 240)); el.style.setProperty('--yh', String(yh / 240)); el.style.setProperty('--yw', String(y / 240));
      put(evs[0], v[16], v[17]); put(evs[1], v[18], v[19]); put(evs[2], 640, k[7][1]);
    };
    const show = (n: number) => { if (num.current) num.current.textContent = String(Math.round(n)); };
    draw();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setSent(true); return; }

    const fmt = new Intl.DateTimeFormat(/^en/.test(document.documentElement.lang || 'en') ? 'en-GB' : document.documentElement.lang, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const read = (x: number) => { const w = at(pts(v), x); put(dot, x, w); show(w); day.textContent = fmt.format(START + (x / 640) * 42 * DAY); return w; };
    const turn = (k: number, ms = 900) => new Promise<void>((ok) => {
      const a = v, b = vec(LEADS[k]), n0 = Number(num.current?.textContent) || 0;
      who = k; setP(k); setSent(false); stop(); stop = tween(ms, (t) => { v = a.map((q, i) => q + (b[i] - q) * t); draw(); show(n0 + (LEADS[k].w - n0) * t); }, ok);
    });
    const wait = (ms: number) => new Promise<void>((ok) => { window.setTimeout(ok, ms); });

    /* the pointer */
    const hand = cur.current!;
    const spot = (x: number, y: number, ms: number) => { hand.style.transition = ms ? `translate ${ms}ms cubic-bezier(.45, 0, .15, 1), opacity .25s` : 'opacity .25s'; hand.style.translate = `${x}px ${y}px`; };
    const over = (s: string, fx: number, fy: number, ms: number) => { const a = el.getBoundingClientRect(), b = el.querySelector(s)?.getBoundingClientRect(); if (b?.width) spot(b.left - a.left + b.width * fx, b.top - a.top + b.height * fy, ms); };
    const onLine = (x: number, ms: number) => { const a = el.getBoundingClientRect(), b = chart.getBoundingClientRect(); spot(b.left - a.left + (x / 800) * b.width, b.top - a.top + (Y(at(pts(v), x)) / 240) * b.height, ms); };
    const press = (b: boolean) => hand.classList.toggle('is-down', b);
    const seen = (b: boolean) => { hand.style.opacity = b ? '1' : '0'; };

    async function play(from: number, fresh: boolean) {
      const me = ++run, ok = () => me === run;
      /* on a phone the card fills the lower half, so it leaves only while the person changes */
      const small = matchMedia('(max-width: 899px)').matches;
      for (let k = from; ; k = (k + 1) % LEADS.length) {
        if (!fresh) {
          setCard(false); seen(true); over(`[data-k="${k}"]`, .62, .62, 850); await wait(900); if (!ok()) return;
          press(true); await wait(130); if (!ok()) return; press(false);
          if (k === 0) setDone([]);
          setFc(false); await turn(k); if (!ok()) return;
        } else { setCard(small); setFc(false); await wait(1300); if (!ok()) return; }
        fresh = false; setFc(true); if (small) { setCard(true); await wait(500); if (!ok()) return; }
        onLine(LEADS[k].ev[0], 800); seen(true); await wait(900); if (!ok()) return;
        press(true); setScrub(true); read(LEADS[k].ev[0]);
        await new Promise<void>((r) => { stop(); stop = tween(1900, (t) => { const x = LEADS[k].ev[0] + (640 - LEADS[k].ev[0]) * t; read(x); onLine(x, 0); }, r); }); if (!ok()) return;
        press(false); setScrub(false); show(LEADS[k].w); await wait(250); if (!ok()) return;
        setCard(true); await wait(700); if (!ok()) return;
        over('.lw__btn', .8, .6, 800); await wait(950); if (!ok()) return;
        press(true); await wait(130); if (!ok()) return; press(false); setSent(true); setDone((d) => [...new Set([...d, k])]);
        await wait(1900); if (!ok()) return;
      }
    }
    const take = () => { run++; stop(); seen(false); press(false); clearTimeout(idle); idle = window.setTimeout(() => on && play((who + 1) % LEADS.length, false), 5000); };
    const scrubTo = (e: React.PointerEvent) => { const b = chart.getBoundingClientRect(); read(Math.max(0, Math.min(640, ((e.clientX - b.left) / b.width) * 800))); };
    api.current = {
      pick: (k) => { take(); setScrub(false); setCard(false); setFc(false); const me = run; void turn(k).then(() => { if (me === run) { setFc(true); setCard(true); } }); },
      send: () => { take(); setSent(true); setDone((d) => [...new Set([...d, who])]); },
      down: (e) => { take(); v = vec(LEADS[who]); draw(); drag = true; setScrub(true); setFc(true); e.currentTarget.setPointerCapture(e.pointerId); scrubTo(e); },
      move: (e) => { if (drag) { take(); scrubTo(e); } },
      up: () => { if (drag) { drag = false; setScrub(false); show(LEADS[who].w); setCard(true); } },
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; const first = el.dataset.live === undefined; el.dataset.live = ''; /* not a class: React rewrites className on every step */ if (!first) { v = vec(LEADS[who]); draw(); show(LEADS[who].w); } void play(first ? 0 : (who + 1) % LEADS.length, first); }
      else if (!e.isIntersecting && on) { on = false; run++; stop(); seen(false); setScrub(false); clearTimeout(idle); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); run++; stop(); clearTimeout(idle); };
  }, []);

  const cls = `lw${fc ? ' is-fc' : ''}${card ? ' is-card' : ''}${sent ? ' is-sent' : ''}${scrub ? ' is-scrub' : ''}`;
  return (
    <figure ref={ref} className={cls} aria-label="Relora, a tool I built, on sample data: Daniel Park's warmth is 82 of 100 and cools to 48 by 9 December without an answer; a reply is drafted from four sourced lines, approved and sent.">
      <div className="lw__in" aria-hidden="true">
        <nav className="lw__rail">
          <span className="lw__logo"><svg viewBox="0 0 24 24"><path d="M5 6h14v9H10l-5 4z" /></svg></span>
          <span className="is-on"><I n="inbox" /></span><span><I n="users" /></span><span><I n="org" /></span><span><I n="note" /></span>
          <span className="lw__av lw__av--me lw__rme">WL</span>
        </nav>
        <section className="lw__main">
          <header className="lw__top">
            <span className="lw__id" key={lead.i}><span className="lw__av">{lead.i}</span><span className="lw__who"><b>{lead.n}</b><small>{lead.org}</small></span></span>
            <span className="lw__tag"><span className="lw__t1"><i />Draft ready</span><span className="lw__t2"><I n="check" />Sent</span></span>
            <span className="lw__sd">Sample data</span>
          </header>
          <div className="lw__stage">
            <div className="lw__big"><b ref={num}>82</b><span>warmth</span></div>
            <div className="lw__sw">{LEADS.map((l, k) => <span key={l.i} data-k={k} className={`lw__av${k === p ? ' is-on' : ''}`} onClick={() => api.current?.pick(k)}>{l.i}</span>)}</div>
            <div className="lw__plot" onPointerDown={(e) => api.current?.down(e)} onPointerMove={(e) => api.current?.move(e)} onPointerUp={() => api.current?.up()} onPointerCancel={() => api.current?.up()}>
              <svg className="lw__chart" viewBox="0 0 800 240" preserveAspectRatio="none">
                <defs><linearGradient id="lw-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="s0" /><stop offset="1" className="s1" /></linearGradient></defs>
                {[75, 50, 25, 0].map((g) => <line key={g} x1="0" x2="800" y1={Y(g)} y2={Y(g)} className="lw__grid" />)}
                <g className="lw__draw"><path className="lw__fill" fill="url(#lw-a)" /><path className="lw__ln" /></g>
                <line x1="640" x2="640" y2="236" className="lw__today" />
                <path className="lw__fc" /><path className="lw__wm" />
              </svg>
              {[75, 50, 25].map((g) => <span key={g} className="lw__gy" style={{ top: `${(Y(g) / 240) * 100}%` }}>{g}</span>)}
              {AXIS.map(([t, x]) => <span key={t} className="lw__gx" style={{ left: `${x / 8}%` }}>{t}</span>)}
              {['WL', 'WL', ''].map((w, k) => <span key={k} className={`lw__ev${k === 2 ? ' is-now' : ''}`} style={{ animationDelay: `${0.5 + k * 0.35}s` }}>{w || lead.i}</span>)}
              <span className="lw__dot"><em className="lw__day" /></span>
              <span className="lw__48"><span className="lw__c">{lead.fc}<small>by 9 Dec</small></span><span className="lw__w">Stays warm<small>reply sent</small></span></span>
            </div>
          </div>
        </section>
        <aside className="lw__people">
          <p className="lw__ph">Who is cooling</p>
          {PEOPLE.map(([i, nm, w], k) => (
            <div key={i} data-k={k < LEADS.length ? k : undefined} className={`lw__p${k === p ? ' is-on' : ''}${done.includes(k) ? ' is-done' : ''}`} onClick={k < LEADS.length ? () => api.current?.pick(k) : undefined}>
              <span className="lw__av">{i}</span><span className="lw__pn">{nm}</span><I n="check" /><span className="lw__bar"><i style={{ width: `${w}%` }} /></span></div>))}
        </aside>
        <div className="lw__card">
          <p className="lw__ch"><b>Reply</b><span>4 of 4 lines sourced</span></p>
          <p className="lw__ct">{lead.reply}</p>
          <span className="lw__btn" onClick={() => api.current?.send()}><span className="lw__b1">Approve and send<I n="send" /></span><span className="lw__b2"><I n="check" />Sent</span></span>
        </div>
        <span className="lw__cur" ref={cur}><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" /></svg></span>
      </div>
    </figure>
  );
}

export function HeroB({ phone, ask }: { phone: boolean; ask: ReactNode; theme?: string; Mark?: MarkT }) {
  return (
    <section className={phone ? 'hb hb--phone' : 'hb'}>
      <div className="hb__in">
        <h1 className="hb__h"><span className="hb__l1">20 years in growth,</span> <span className="hb__l2"><mark>now built into software.</mark></span></h1>
        <div className="hb__ask">{ask}</div>
      </div>
      <div className="hb__plate"><Window /></div>
    </section>
  );
}
