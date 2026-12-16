/* Hero, version C (hero-test.ts): the person, and the system that grows out of him. One real lead, three moments.
   The wires leave from behind his shoulders, a card unfolds where each one lands, and the reply opens off his laptop.
   When he points in the clip, one lime signal runs the whole route (question, him, score, reply) and the reply goes
   out. Then the next person asks. Reduced motion shows the end state. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { LEADS, onBeat, path, pts, tween, vec } from './data/hero-story';
import { DRAW, drawWire, foldAway, popPort, riseIn, runSignal, unfold, type Side } from './hero-motion';
import './hero-c.css';

const P = { send: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12.5l4.5 4.5L19 7' };
const I = ({ d }: { d: string }) => <svg className="hc-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const sparkY = (v: number) => 50 - v * 0.55;
const spark = (v: number[]) => path(pts(v), 188 / 640, sparkY);
const FIRST = spark(vec(LEADS[0]));

/* one text leaves, the next one takes its place */
function Swap({ id, children }: { id: string; children: ReactNode }) {
  return <AnimatePresence mode="wait" initial={false}><motion.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: 'easeOut' }}>{children}</motion.div></AnimatePresence>;
}

/* The wires, measured from the cards and from him. Every path starts at him: a to the question, b to the account,
   c to the account again, from the laptop. On a phone the reply sits under the account, so c drops straight into it. */
type XY = [x: number, y: number];
interface Geo { w: number; h: number; a: string; b: string; c: string; ask: XY | null; warm: XY; out: XY; rep: XY; side: Side; under: boolean }
const R = 12;
function measure(el: HTMLElement): Geo | null {
  const box = (s: string) => { const n = el.querySelector<HTMLElement>(s); return n && n.offsetWidth ? { l: n.offsetLeft, t: n.offsetTop, w: n.offsetWidth, r: n.offsetLeft + n.offsetWidth, b: n.offsetTop + n.offsetHeight } : null; };
  const ask = box('.hc-frag--ask'), warm = box('.hc-frag--warm'), rep = box('.hc-frag--reply'), me = box('.hc__me');
  if (!warm || !rep || !me) return null;
  const him = (k: number) => me.l - me.w / 2 + me.w * k;   /* .hc__me is centred with translate */
  const under = warm.l + warm.w * .55 < rep.r - R;
  const x1 = warm.l + warm.w * (under ? .3 : .34), x2 = warm.l + warm.w * (under ? .55 : .7), ry = rep.t + (rep.b - rep.t) / 2;
  const y = under ? warm.b + 26 : Math.max(ask?.b ?? 0, warm.b) + 44;
  const up = (from: number, x: number, at: number, to: number) => { const s = x > from ? 1 : -1; return `M${from} ${at} H${x - s * R} Q${x} ${at} ${x} ${at - R} V${to}`; };
  const ax = ask ? ask.l + ask.w / 2 : 0;
  return {
    w: el.clientWidth, h: el.clientHeight, under, side: under ? 'top' : 'right',
    a: ask ? up(him(.14), ax, y, ask.b) : '', b: up(him(under ? .68 : .64), x1, y, warm.b),
    c: under ? `M${x2} ${warm.b} V${rep.t}` : up(him(.68), x2, ry, warm.b),
    ask: ask ? [ax, ask.b] : null, warm: [x1, warm.b], out: [x2, warm.b], rep: under ? [x2, rep.t] : [rep.r, ry],
  };
}

export function HeroC({ phone, ask, person }: { phone: boolean; ask: ReactNode; person: ReactNode }) {
  const calm = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  /* pointer, eased by a spring; mouse only */
  const mx = useMotionValue(0), my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 }), py = useSpring(my, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sy = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const meX = useTransform(px, (v) => v * -8), sysX = useTransform(px, (v) => v * 10);
  const sysY = useTransform([py, sy], ([p, s]: number[]) => p * 6 - s * 40);
  const stage = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const now = useRef<Geo | null>(null); now.current = geo;
  useLayoutEffect(() => {
    const el = stage.current; if (!el) return;
    const on = () => setGeo(measure(el)); on();
    const ro = new ResizeObserver(on); ro.observe(el); el.querySelectorAll('.hc-frag').forEach((f) => ro.observe(f));
    return () => ro.disconnect();
  }, [phone]);

  const [p, setP] = useState(0);
  const [sent, setSent] = useState(calm);
  const [lit, setLit] = useState(calm ? 4 : 0);   /* how many ports the signal has passed */
  const num = useRef<HTMLElement>(null), ln = useRef<SVGPathElement>(null), dot = useRef<SVGGElement>(null);
  const ready = !!geo;

  /* a layout effect: the first frame must not show the finished picture before it is built */
  useLayoutEffect(() => {
    const el = stage.current;
    if (calm || !ready || !el || !now.current) return;
    const $ = (s: string) => el.querySelector<SVGElement | HTMLElement>(s);
    const card = (s: string) => el.querySelector<HTMLElement>(`.hc-frag--${s} .hc-card`)!;
    const timers: number[] = [], stops: (() => void)[] = [];
    const later = (ms: number, f: () => void) => { timers.push(window.setTimeout(f, ms)); };
    const all: Animation[] = []; let gone: Animation[] = [];
    const keep = (...a: (Animation | Animation[] | undefined)[]) => { for (const x of a.flat()) if (x) all.push(x); };
    const show = (n: number) => { if (num.current) num.current.textContent = String(Math.round(n)); };

    const openReply = (d: number) => {
      const g = now.current!;
      keep(drawWire($('.hc-w--c'), d, 700), popPort($('.hc-port--out'), g.under ? d : d + 640));
      const t = d + (g.under ? 560 : 320);
      keep(popPort($('.hc-port--rep'), t), unfold(card('reply'), [g.rep[0] - card('reply').parentElement!.offsetLeft, g.rep[1] - card('reply').parentElement!.offsetTop], g.side, t + 80),
        riseIn($('.hc-ch'), t + 120), riseIn($('.hc-ct'), t + 160), riseIn($('.hc-btn'), t + 300));
      gone.forEach((a) => a.cancel()); gone = [];
      return t + 900;
    };
    const closeReply = () => {
      const g = now.current!, c = card('reply');
      gone = [foldAway(c, [g.rep[0] - c.parentElement!.offsetLeft, g.rep[1] - c.parentElement!.offsetTop], g.side),
        ...['.hc-port--out', '.hc-port--rep'].flatMap((s) => { const e = $(s); return e ? [e.animate([{ scale: 1 }, { scale: 0 }], { duration: 180, delay: 160, fill: 'both', easing: 'ease-in' })] : []; }),
        ...[$('.hc-w--c')].flatMap((e) => (e ? [e.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: 320, delay: 120, fill: 'both', easing: DRAW })] : []))];
    };

    /* 1. it builds once, out of him */
    const g = now.current, inn = (s: string, q: XY, side: Side, d: number) => { const c = card(s); return unfold(c, [q[0] - c.parentElement!.offsetLeft, q[1] - c.parentElement!.offsetTop], side, d); };
    const t0 = 250, tb = g.ask ? t0 + 140 : t0;
    if (g.ask) keep(drawWire($('.hc-w--a'), t0, 750), popPort($('.hc-port--ask'), t0 + 660), inn('ask', g.ask, 'bottom', t0 + 730), riseIn($('.hc-frag--ask .hc-swap'), t0 + 760));
    keep(drawWire($('.hc-w--b'), tb, 700), popPort($('.hc-port--warm'), tb + 610), inn('warm', g.warm, 'bottom', tb + 680),
      riseIn($('.hc-frag--warm .hc-swap'), tb + 740), riseIn($('.hc-big'), tb + 710), riseIn($('.hc-note'), tb + 690));
    const tn = tb + 780;
    keep(drawWire(ln.current, tn + 100, 1000), popPort(dot.current?.firstElementChild, tn + 1000));
    show(0); later(tn, () => stops.push(tween(1100, (t) => show(LEADS[0].w * t))));
    openReply(tn + 700);

    /* 2. he points: the signal runs, the reply goes out */
    const send = () => {
      const q = now.current!, w = (s: string) => el.querySelector<SVGPathElement>(`.hc-w--${s}`);
      const legs = q.under ? [{ p: w('b')!, ms: 420 }, { p: w('c')!, ms: 380 }]
        : [...(q.ask ? [{ p: w('a')!, back: true, ms: 420 }] : []), { p: w('b')!, ms: 340 }, { p: w('c')!, back: true, ms: 480 }];
      const trail = el.querySelector<SVGPathElement>('.hc-w--trail')!, head = el.querySelector<SVGCircleElement>('.hc-w--head')!;
      setLit(q.ask ? 1 : 0);
      stops.push(runSignal(legs, trail, head, (i) => setLit(legs.length - i > 2 ? 1 : legs.length - i === 2 ? 3 : 4), () => { setLit(4); setSent(true); }));
    };

    /* 3. then the next person, for as long as the clip runs */
    let k = 0, first = true;
    const off = onBeat((b) => {
      if (b === 'point') { send(); return; }
      if (first) { first = false; return; }
      timers.splice(0).forEach(clearTimeout); stops.splice(0).forEach((f) => f());
      const va = vec(LEADS[k]), n = LEADS[(k = (k + 1) % LEADS.length)], vb = vec(n), to = k;
      closeReply();
      later(420, () => { setP(to); setSent(false); setLit(0); });
      later(760, () => stops.push(tween(900, (t) => {
        const v = va.map((q, i) => q + (vb[i] - q) * t);
        ln.current?.setAttribute('d', spark(v)); dot.current?.setAttribute('transform', `translate(188 ${sparkY(v[15]).toFixed(1)})`); show(v[15]);
      })));
      later(1500, () => openReply(0));
    });
    return () => { off(); timers.forEach(clearTimeout); stops.forEach((f) => f()); all.forEach((a) => a.cancel()); gone.forEach((a) => a.cancel()); };
  }, [calm, ready, phone]);

  const lead = LEADS[p];
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || calm) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const port = (n: string, q: XY | null, at: number) => q && <i key={n} className={`hc-port hc-port--${n}${lit >= at ? ' is-live' : ''}`} style={{ left: q[0], top: q[1] }} aria-hidden="true" />;
  /* the headline, the prompt, the room and the portrait stand in the prerendered page and arrive in CSS (boot.tsx
     carries CSS animations over, so they come in once). The cards and the wires are drawn by React and start with it. */
  const line = (i: number, text: string, cls: string) => (
    <span className="hc-line"><span className={cls} style={{ '--i': i } as CSSProperties}>{text}</span></span>
  );
  return (
    <section ref={ref} className={`hc${phone ? ' hc--phone' : ''}`} onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <div className="hc__copy">
        <h1 className="hc__h">{line(0, 'A customer asks for a quote.', 'hc__l1')}{' '}{line(1, 'The reply is already waiting.', 'hc__l2')}</h1>
        <p className="hc__sub">I build systems for B2B sales. The system drafts the reply and updates the CRM. You check it and send.</p>
        <div className="hc__ask">{ask}</div>
      </div>
      <div className="hc__stage" ref={stage}>
        <i className="hc__room" aria-hidden="true" />
        {geo && <motion.svg className="hc-wire" style={calm ? undefined : { x: sysX, y: sysY }} width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
          {geo.a && <path className="hc-w--a" pathLength={1} d={geo.a} />}
          <path className="hc-w--b" pathLength={1} d={geo.b} />
          <path className="hc-w--c" pathLength={1} d={geo.c} />
          <path className="hc-w--trail" pathLength={1} /><circle className="hc-w--head" r="5" />
        </motion.svg>}
        <motion.div className="hc__person" style={calm ? undefined : { x: meX }}>
          <div className="hc__me">{person}</div>
        </motion.div>
        <motion.div className="hc__sys" style={calm ? undefined : { x: sysX, y: sysY }}>
          {!phone && <div className="hc-frag hc-frag--ask"><div className="hc-card"><div className="hc-swap">
            <Swap id={lead.i}><p className="hc-when" translate="no">{lead.at}</p>
            <p className="hc-say">{lead.ask}</p></Swap></div></div></div>}
          <div className="hc-frag hc-frag--warm"><div className="hc-card">
            <div className="hc-swap"><Swap id={lead.i}><p className="hc-who"><i>{lead.i}</i><span><b>{lead.n}</b><small>{lead.org}</small></span></p></Swap></div>
            <p className="hc-big"><b ref={num}>{LEADS[0].w}</b><span>warmth</span></p>
            <svg className="hc-spark" viewBox="0 0 192 50" aria-hidden="true">
              <path ref={ln} d={FIRST} pathLength={1} />
              <g ref={dot} transform={`translate(188 ${sparkY(LEADS[0].w).toFixed(1)})`}><circle r="4" /></g>
            </svg>
            <p className="hc-note">Sample data</p>
          </div></div>
          <div className="hc-frag hc-frag--reply"><div className="hc-card">
            <p className="hc-ch"><b>Reply</b><span>4 of 4 lines sourced</span></p>
            <p className="hc-ct">{lead.reply}</p>
            <span className={`hc-btn${sent ? ' is-sent' : ''}`} onClick={() => { setSent(true); setLit(4); }}>
              {sent ? <><I d={P.check} />Sent</> : <>Approve and send<I d={P.send} /></>}
            </span>
          </div></div>
          {geo && <>{port('ask', geo.ask, 1)}{port('warm', geo.warm, geo.ask ? 2 : 1)}{port('out', geo.out, 3)}{port('rep', geo.rep, 4)}</>}
        </motion.div>
      </div>
    </section>
  );
}
