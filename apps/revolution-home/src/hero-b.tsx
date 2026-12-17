/* Hero, version B of the test (hero-test.ts): the headline and the prompt on a plain page, then one app
   window instead of the portrait. The window grows out of the prompt, and everything in it out of what came before. Built the way Linear shows its product: a whole, dense, quiet app at real interface
   sizes (13 to 14 px), one lit focus (the drafted reply) and the rest hushed. Relora on sample data: the thread with
   Daniel, what Relora read, the draft with its sources, and the account beside it. The site's neutrals and the lime,
   nothing else. */
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { at, DUE, LEADS, path, pts, TODAY, tween, vec, Y } from './data/hero-story';
import { drawWire, foldAway, popPort, riseIn, runSignal, unfold } from './hero-motion';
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

/* The scene starts once it is on screen. The line draws itself and the number follows it; his two touches pop as it
   passes; a wire leaves today's reading and the reply unfolds where it lands; the pointer approves it, the signal goes
   back up the wire and the forecast turns warm. Then the next person comes up in the same window. A visitor who clicks
   or drags takes over; the scene picks up again five seconds after the last touch. Reduced motion shows the end. */
function Window() {
  const ref = useRef<HTMLElement>(null), cur = useRef<HTMLSpanElement>(null), num = useRef<HTMLElement>(null);
  const [p, setP] = useState(0); const [fc, setFc] = useState(true); const [card, setCard] = useState(true); const [sent, setSent] = useState(false); const [scrub, setScrub] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const api = useRef<{ pick: (k: number) => void; send: () => void; down: (e: React.PointerEvent) => void; move: (e: React.PointerEvent) => void; up: () => void } | null>(null);
  const lead = LEADS[p];

  useEffect(() => {
    const el = ref.current!; const $ = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const ln = $<SVGPathElement>('.lw__ln'), fill = $<SVGPathElement>('.lw__fill'), wm = $<SVGPathElement>('.lw__wm'), today = $<SVGLineElement>('.lw__today');
    const evs = [...el.querySelectorAll<HTMLElement>('.lw__ev')], dot = $<HTMLElement>('.lw__dot'), day = $<HTMLElement>('.lw__day'), chart = $<SVGSVGElement>('.lw__chart');
    const inn = $<HTMLElement>('.lw__in'), box = $<HTMLElement>('.lw__card'), wire = $<SVGPathElement>('.lw__wp'), trail = $<SVGPathElement>('.lw__wt'), head = $<SVGCircleElement>('.lw__wh'), port = $<HTMLElement>('.lw__port');
    const phone = () => matchMedia('(max-width: 899px)').matches;
    let v = vec(LEADS[0]), who = 0, run = 0, idle = 0, stop = () => {}, quiet = () => {}, on = false, drag = false, open = false, gone: Animation[] = [];
    const put = (e: HTMLElement, x: number, w: number) => { e.style.left = `${x / 8}%`; e.style.setProperty('--y', String(Y(w) / 240)); };
    const draw = () => {
      const k = pts(v), d = path(k), y = Y(k[7][1]), yh = Y(v[21]);
      ln.setAttribute('d', d); fill.setAttribute('d', `${d} L640 240 L0 240 Z`);
      wm.setAttribute('d', `M640 ${y} C690 ${y - 3} 728 ${yh + 3} ${DUE} ${yh}`);
      today.setAttribute('y1', String(y)); el.style.setProperty('--yh', String(yh / 240)); el.style.setProperty('--yw', String(y / 240));
      put(evs[0], v[16], v[17]); put(evs[1], v[18], v[19]); put(evs[2], 640, k[7][1]);
    };
    const show = (n: number) => { if (num.current) num.current.textContent = String(Math.round(n)); };

    /* from today's reading to the edge of the reply: down and across on a wide window, straight down on a phone */
    const route = (): { at: [number, number]; side: 'left' | 'top' } => {
      /* the window may be scaled down (HeroB): screen pixels back to its own */
      const a = inn.getBoundingClientRect(), b = chart.getBoundingClientRect(), z = a.width / inn.offsetWidth || 1;
      const x = (b.left - a.left + b.width * .8) / z, y = (b.top - a.top + (Y(pts(v)[7][1]) / 240) * b.height) / z + 17, l = box.offsetLeft, t = box.offsetTop;
      const small = phone(), my = t + Math.round(box.offsetHeight / 2), to: [number, number] = small ? [x, t] : [l, my];
      wire.setAttribute('d', small ? `M${x} ${y} V${t}` : `M${x} ${y} V${my - 10} Q${x} ${my} ${x + 10} ${my} H${l}`);
      port.style.left = `${to[0]}px`; port.style.top = `${to[1]}px`;
      return { at: [to[0] - l, to[1] - t], side: small ? 'top' : 'left' };
    };
    draw(); route(); show(LEADS[0].w);
    const ro = new ResizeObserver(() => { if (open || el.dataset.still !== undefined) route(); }); ro.observe(inn);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.still = ''; setSent(true); return () => ro.disconnect(); }

    const fmt = new Intl.DateTimeFormat(/^en/.test(document.documentElement.lang || 'en') ? 'en-GB' : document.documentElement.lang, { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const read = (x: number) => { const w = at(pts(v), x); put(dot, x, w); show(w); day.textContent = fmt.format(START + (x / 640) * 42 * DAY); return w; };
    const turn = (k: number, ms = 900) => new Promise<void>((ok) => {
      const a = v, b = vec(LEADS[k]), n0 = Number(num.current?.textContent) || 0;
      who = k; setP(k); setSent(false); stop(); stop = tween(ms, (t) => { v = a.map((q, i) => q + (b[i] - q) * t); draw(); show(n0 + (LEADS[k].w - n0) * t); }, ok);
    });
    const wait = (ms: number) => new Promise<void>((ok) => { window.setTimeout(ok, ms); });

    /* the line, up to where it is drawn (--u); his touches appear as it passes them */
    const reach = (u: number) => { el.style.setProperty('--u', String(u)); evs.forEach((e, i) => { if (u * 640 >= (i === 2 ? 636 : v[16 + i * 2]) - 4) e.dataset.hit = ''; }); };
    const whole = () => { reach(1); delete el.dataset.trace; };
    const trace = () => new Promise<void>((ok) => {
      el.dataset.trace = ''; stop(); stop = tween(1700, (u) => { reach(u); read(u * 640); }, () => { whole(); show(LEADS[who].w); ok(); });
    });
    const openCard = async () => {
      if (open) return; open = true;
      const { at: q, side } = route(), small = side === 'top';
      el.dataset.wired = ''; drawWire(wire, 0, 480); popPort(port, 400); setCard(true);
      unfold(box, q, side, 470); riseIn($('.lw__ch'), 480); riseIn($('.lw__ct'), 520); riseIn($('.lw__btn'), small ? 720 : 680);
      gone.forEach((a) => a.cancel()); gone = [];
      await wait(1200);
    };
    const closeCard = async () => {
      if (!open) return; open = false; quiet();
      const { at: q, side } = route();
      gone = [foldAway(box, q, side), wire.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: 260, delay: 160, fill: 'forwards', easing: 'ease-in' }), port.animate([{ scale: 1 }, { scale: 0 }], { duration: 160, delay: 180, fill: 'forwards' })];
      setFc(false); await wait(440);
      if (!open) { setCard(false); delete el.dataset.wired; }
    };
    /* approved: the signal runs back to today, then the forecast shows */
    const approve = () => {
      setSent(true); setDone((d) => [...new Set([...d, who])]); quiet();
      quiet = runSignal([{ p: wire, back: true, ms: 480 }], trail, head, () => {}, () => { setFc(true); evs[2].animate([{ scale: 1 }, { scale: 1.16, offset: .4 }, { scale: 1 }], { duration: 420, easing: 'ease-out' }); });
    };

    /* the pointer */
    const hand = cur.current!;
    const spot = (x: number, y: number, ms: number) => { hand.style.transition = ms ? `translate ${ms}ms cubic-bezier(.45, 0, .15, 1), opacity .25s` : 'opacity .25s'; hand.style.translate = `${x}px ${y}px`; };
    const over = (s: string, fx: number, fy: number, ms: number) => { const a = el.getBoundingClientRect(), z = a.width / el.offsetWidth || 1, b = [...el.querySelectorAll(s)].map((n) => n.getBoundingClientRect()).find((r) => r.width); if (b) spot((b.left - a.left + b.width * fx) / z, (b.top - a.top + b.height * fy) / z, ms); };
    const press = (b: boolean) => hand.classList.toggle('is-down', b);
    const seen = (b: boolean) => { hand.style.opacity = b ? '1' : '0'; };

    async function play(from: number, fresh: boolean) {
      const me = ++run, ok = () => me === run;
      for (let k = from; ; k = (k + 1) % LEADS.length) {
        if (!fresh) {
          seen(true); over(`[data-k="${k}"]`, .62, .62, 850); void closeCard(); await wait(900); if (!ok()) return;
          press(true); await wait(130); if (!ok()) return; press(false);
          if (k === 0) setDone([]);
          await turn(k); if (!ok()) return;
        } else { setCard(false); setFc(false); el.dataset.trace = ''; reach(0); read(0); await wait(900); if (!ok()) return; await trace(); if (!ok()) return; }
        fresh = false; await wait(120); if (!ok()) return;
        await openCard(); if (!ok()) return;
        seen(true); over('.lw__btn', .8, .6, 750); await wait(900); if (!ok()) return;
        press(true); await wait(130); if (!ok()) return; press(false); approve();
        await wait(700); if (!ok()) return; seen(false);
        await wait(2300); if (!ok()) return;
      }
    }
    const take = () => { run++; stop(); whole(); seen(false); press(false); clearTimeout(idle); idle = window.setTimeout(() => on && play((who + 1) % LEADS.length, false), 5000); };
    const scrubTo = (e: React.PointerEvent) => { const b = chart.getBoundingClientRect(); read(Math.max(0, Math.min(640, ((e.clientX - b.left) / b.width) * 800))); };
    api.current = {
      pick: (k) => { take(); setScrub(false); const me = run; void closeCard().then(() => turn(k)).then(() => { if (me === run) void openCard(); }); },
      send: () => { if (el.classList.contains('is-sent')) return; take(); approve(); },
      down: (e) => { take(); v = vec(LEADS[who]); draw(); drag = true; setScrub(true); e.currentTarget.setPointerCapture(e.pointerId); scrubTo(e); },
      move: (e) => { if (drag) { take(); scrubTo(e); } },
      up: () => { if (drag) { drag = false; setScrub(false); show(LEADS[who].w); void openCard(); } },
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; const first = el.dataset.live === undefined; el.dataset.live = ''; /* not a class: React rewrites className on every step */ if (!first) { v = vec(LEADS[who]); draw(); show(LEADS[who].w); } void play(first ? 0 : (who + 1) % LEADS.length, first); }
      else if (!e.isIntersecting && on) { on = false; run++; stop(); whole(); seen(false); setScrub(false); clearTimeout(idle); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); ro.disconnect(); run++; stop(); quiet(); clearTimeout(idle); };
  }, []);

  const cls = `lw${fc ? ' is-fc' : ''}${card ? ' is-card' : ''}${sent ? ' is-sent' : ''}${scrub ? ' is-scrub' : ''}`;
  return (
    <figure ref={ref} className={cls} aria-label="Relora, a tool I built, on sample data: how warm each contact is, and a reply approved and sent.">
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
                <path className="lw__wm" />
              </svg>
              {[75, 50, 25].map((g) => <span key={g} className="lw__gy" style={{ top: `${(Y(g) / 240) * 100}%` }}>{g}</span>)}
              {AXIS.map(([t, x]) => <span key={t} className={`lw__gx${x === 640 ? ' lw__gx--now' : ''}`} style={{ left: `${x / 8}%` }}>{t}</span>)}
              {['WL', 'WL', ''].map((w, k) => <span key={k} className={`lw__ev${k === 2 ? ' is-now' : ''}`}>{w || lead.i}</span>)}
              <span className="lw__dot"><em className="lw__day" /></span>
              <span className="lw__48"><span className="lw__w">Stays warm<small>reply sent</small></span></span>
            </div>
          </div>
        </section>
        <aside className="lw__people">
          <p className="lw__ph">Who is cooling</p>
          {PEOPLE.map(([i, nm, w], k) => (
            <div key={i} data-k={k < LEADS.length ? k : undefined} style={{ '--k': k } as CSSProperties} className={`lw__p${k === p ? ' is-on' : ''}${done.includes(k) ? ' is-done' : ''}`} onClick={k < LEADS.length ? () => api.current?.pick(k) : undefined}>
              <span className="lw__av">{i}</span><span className="lw__pn">{nm}</span><I n="check" /><span className="lw__bar"><i style={{ width: `${w}%` }} /></span></div>))}
        </aside>
        <svg className="lw__wires"><path className="lw__wp" pathLength={1} /><path className="lw__wt" pathLength={1} /><circle className="lw__wh" r="5" /></svg>
        <div className="lw__card">
          <p className="lw__ch"><b>Reply</b></p>
          <p className="lw__ct">{lead.reply}</p>
          <span className="lw__btn" onClick={() => api.current?.send()}><span className="lw__b1">Approve and send<I n="send" /></span><span className="lw__b2"><I n="check" />Sent</span></span>
        </div>
        <i className="lw__port" />
        <span className="lw__cur" ref={cur}><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" /></svg></span>
      </div>
    </figure>
  );
}

/* On a computer the hero ends where the strip of logos starts (app.css --hero-h), so on a short screen the whole
   window is scaled down to fit above it, the way hero a's stage is, instead of being cut off at the bottom. */
const FIT_GAP = 32;

export function HeroB({ phone }: { phone: boolean; theme?: string; Mark?: MarkT }) {
  const sec = useRef<HTMLElement>(null), out = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const s = sec.current!, o = out.current!;
    if (phone) { o.style.scale = ''; return; }
    const fit = () => { const k = Math.min(1, (s.clientHeight - o.offsetTop - FIT_GAP) / o.offsetHeight); o.style.scale = k < 1 ? String(Math.max(k, .5)) : ''; };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(s); ro.observe(s.firstElementChild!);
    return () => ro.disconnect();
  }, [phone]);
  return (
    <section className={phone ? 'hb hb--phone' : 'hb'} ref={sec}>
      <div className="hb__in">
        <h1 className="hb__h"><span className="hb__l1">You open your CRM.</span> <span className="hb__l2"><mark>You know who to call.</mark></span></h1>
        <p className="hb__sub">I build tools for B2B sales.</p>
      </div>
      <div className="hb__out" ref={out}><div className="hb__plate"><Window /></div></div>
    </section>
  );
}
