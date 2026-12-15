/* Hero, variant C (behind ?hero=c while Wojciech compares, 15.12): the person inside the system he runs. Not a cloud of
   tool logos: one real lead, three moments, one wire. Daniel asks, his account reads 82, the reply goes out, and the
   wire that joins them runs behind the person, because he is the one who signs it off. Two-tone headline, the portrait
   on a hairline. Motion: lines rise out of a mask, each card arrives when the wire reaches it, the system and the person
   sit at different depths under the pointer. Reduced motion shows the end state. */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { LEADS, onBeat, path, pts, tween, vec } from './data/hero-story';
import './hero-c.css';


const P = { send: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12.5l4.5 4.5L19 7' };
const I = ({ d }: { d: string }) => <svg className="hc-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const sparkY = (v: number) => 50 - v * 0.55;
const spark = (v: number[]) => path(pts(v), 188 / 640, sparkY);
const EASE = [0.16, 1, 0.3, 1] as const;

const FIRST = spark(vec(LEADS[0]));

/* one text leaves, the next one takes its place */
function Swap({ id, children }: { id: string; children: ReactNode }) {
  return <AnimatePresence mode="wait" initial={false}><motion.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: 'easeOut' }}>{children}</motion.div></AnimatePresence>;
}

function Card({ delay, className, children }: { delay: number; className: string; children: ReactNode }) {
  const calm = useReducedMotion();
  return (
    <div className={`hc-frag ${className}`}>
      <motion.div className="hc-card"
        initial={calm ? false : { opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 190, damping: 24, delay }}>{children}</motion.div>
    </div>
  );
}

/* the wire, measured from the cards themselves: down from a card, across behind the chest, up or into the next one */
type Wire = { w: number; h: number; a: string; b: string; ports: [number, number][] };
const R = 12;
function measure(el: HTMLElement): Wire | null {
  const box = (s: string) => { const n = el.querySelector<HTMLElement>(s); return n && n.offsetWidth ? { l: n.offsetLeft, t: n.offsetTop, r: n.offsetLeft + n.offsetWidth, b: n.offsetTop + n.offsetHeight } : null; };
  const ask = box('.hc-frag--ask'), warm = box('.hc-frag--warm'), rep = box('.hc-frag--reply');
  if (!warm || !rep) return null;
  const wx = warm.l + (warm.r - warm.l) * .34, wx2 = warm.l + (warm.r - warm.l) * (ask ? .7 : .55), ry = rep.t + (rep.b - rep.t) * .5;
  /* when the reply sits right under the account (phone) the wire drops straight into it */
  const under = wx2 < rep.r - R;
  const b = under ? `M${wx2} ${warm.b} V${rep.t}` : `M${wx2} ${warm.b} V${ry - R} Q${wx2} ${ry} ${wx2 - R} ${ry} H${rep.r}`;
  const ports: [number, number][] = [[wx2, warm.b], under ? [wx2, rep.t] : [rep.r, ry]];
  let a = '';
  if (ask) {
    const ax = ask.l + (ask.r - ask.l) * .5, y = Math.max(ask.b, warm.b) + 44;
    a = `M${ax} ${ask.b} V${y - R} Q${ax} ${y} ${ax + R} ${y} H${wx - R} Q${wx} ${y} ${wx} ${y - R} V${warm.b}`;
    ports.push([ax, ask.b], [wx, warm.b]);
  }
  return { w: el.clientWidth, h: el.clientHeight, a, b, ports };
}

/* behind him: the other accounts. Nine warmth lines of the same kind as Daniel's, at hairline strength, rising to the
   right and fading out before the headline. Written out as a function so every render and the prerender agree. */
const LINES = Array.from({ length: 9 }, (_, i) => {
  const base = 250 + i * 66, rise = 70 + ((i * 37) % 5) * 26, a = 16 + ((i * 53) % 4) * 7, f = 1.5 + ((i * 29) % 5) * 0.28, o = i * 1.7;
  let d = '';
  for (let x = 0; x <= 1440; x += 24) {
    const t = x / 1440, y = base - rise * t * t * (3 - 2 * t) - a * Math.sin(t * Math.PI * 2 * f + o) * (0.4 + 0.6 * t);
    d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  return d;
});
function Field({ calm }: { calm: boolean }) {
  return (
    <svg className="hc-field" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
      {LINES.map((d, i) => <motion.path key={i} d={d} initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, ease: EASE, delay: 0.2 + i * 0.07 }} />)}
    </svg>
  );
}

export function HeroC({ phone, ask, person }: { phone: boolean; ask: ReactNode; person: ReactNode }) {
  const calm = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  /* pointer, eased by a spring; mouse only */
  const mx = useMotionValue(0), my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 }), py = useSpring(my, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sy = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const bgX = useTransform(px, (v) => v * -24), meX = useTransform(px, (v) => v * -10), sysX = useTransform(px, (v) => v * 16);
  const sysY = useTransform([py, sy], ([p, s]: number[]) => p * 10 - s * 70);
  const stage = useRef<HTMLDivElement>(null);
  const [wire, setWire] = useState<Wire | null>(null);
  useLayoutEffect(() => {
    const el = stage.current; if (!el) return;
    const on = () => setWire(measure(el)); on();
    const ro = new ResizeObserver(on); ro.observe(el); el.querySelectorAll('.hc-frag').forEach((f) => ro.observe(f));
    return () => ro.disconnect();
  }, [phone]);
  /* the round: the clip starts, the next person asks, the account redraws, the reply slides in, he points, it goes out.
     Then the next person, for as long as the hero is on screen. The button works for the visitor too. */
  const [p, setP] = useState(0);
  const [inn, setInn] = useState(!!calm);
  const [sent, setSent] = useState(!!calm);
  const num = useRef<HTMLElement>(null), ln = useRef<SVGPathElement>(null), dot = useRef<SVGGElement>(null);
  useEffect(() => {
    if (calm) return;
    let k = 0, first = true, stop = () => {}, timers: number[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    stop = tween(1100, (t) => { if (num.current) num.current.textContent = String(Math.round(LEADS[0].w * t)); });
    later(2300, () => setInn(true));
    const off = onBeat((b) => {
      if (b === 'point') { setSent(true); return; }
      if (first) { first = false; return; }
      timers.forEach(clearTimeout); timers = []; stop();
      const a = LEADS[k], n = LEADS[(k = (k + 1) % LEADS.length)], va = vec(a), vb = vec(n);
      setInn(false);
      later(500, () => { setP(k); setSent(false); });
      later(950, () => { stop = tween(1000, (t) => {
        const v = va.map((q, i) => q + (vb[i] - q) * t);
        ln.current?.setAttribute('d', spark(v)); dot.current?.setAttribute('transform', `translate(188 ${sparkY(v[15]).toFixed(1)})`);
        if (num.current) num.current.textContent = String(Math.round(v[15]));
      }); });
      later(2100, () => setInn(true));
    });
    return () => { off(); stop(); timers.forEach(clearTimeout); };
  }, [calm]);
  const lead = LEADS[p];
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || calm) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const line = (i: number, text: string, cls: string) => (
    <span className="hc-line"><motion.span className={cls} initial={calm ? false : { y: '105%' }} animate={{ y: '0%' }} transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.12 }}>{text}</motion.span></span>
  );
  return (
    <section ref={ref} className={`hc${phone ? ' hc--phone' : ''}`} onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <motion.div className="hc__bg" style={calm ? undefined : { x: bgX }}><Field calm={!!calm} /></motion.div>
      <div className="hc__copy">
        <h1 className="hc__h">{line(0, 'Show me the leak.', 'hc__l1')}{' '}{line(1, 'I’ll build the fix.', 'hc__l2')}</h1>
        {!phone && <motion.div className="hc__ask" initial={calm ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.45 }}>{ask}</motion.div>}
      </div>
      <div className="hc__stage" ref={stage}>
        {wire && <motion.svg className="hc-wire" style={calm ? undefined : { x: sysX, y: sysY }} width={wire.w} height={wire.h} viewBox={`0 0 ${wire.w} ${wire.h}`} aria-hidden="true">
          {wire.a && <motion.path d={wire.a} initial={calm ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.8 }} />}
          <motion.path d={wire.b} initial={calm ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: inn ? 1 : 0, opacity: inn ? 1 : 0 }} transition={{ duration: inn ? 0.7 : 0.35, ease: EASE, opacity: { duration: 0.15, delay: inn ? 0 : 0.2 } }} />
        </motion.svg>}
        <motion.div className="hc__person" style={calm ? undefined : { x: meX }}>
          <motion.div className="hc__me" initial={calm ? false : { opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.15 }}>{person}</motion.div>
        </motion.div>
        <motion.div className="hc__sys" style={calm ? undefined : { x: sysX, y: sysY }}>
          {!phone && <Card delay={0.55} className="hc-frag--ask">
            <Swap id={lead.i}><p className="hc-when" translate="no">{lead.at}</p>
            <p className="hc-say">{lead.ask}</p></Swap>
          </Card>}
          <Card delay={phone ? 0.6 : 1.35} className="hc-frag--warm">
            <Swap id={lead.i}><p className="hc-who"><i>{lead.i}</i><span><b>{lead.n}</b><small>{lead.org}</small></span></p></Swap>
            <p className="hc-big"><b ref={num}>{LEADS[0].w}</b><span>warmth</span></p>
            <svg className="hc-spark" viewBox="0 0 192 50" aria-hidden="true">
              <motion.path ref={ln} d={FIRST} initial={calm ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: EASE, delay: 1.6 }} />
              <g ref={dot} transform={`translate(188 ${sparkY(LEADS[0].w).toFixed(1)})`}><motion.circle r="4" initial={calm ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 2.2 }} /></g>
            </svg>
            <p className="hc-note">Sample data</p>
          </Card>
          {/* solid from the first frame: it rises from behind the floor line, never see-through over him */}
          <div className="hc-frag hc-frag--reply">
            <motion.div className="hc-card" initial={false} animate={{ y: inn ? '0%' : '135%' }} transition={inn ? { duration: 0.7, ease: EASE } : { duration: 0.45, ease: [0.5, 0, 0.75, 0] }}>
              <p className="hc-ch"><b>Reply</b><span>4 of 4 lines sourced</span></p>
              <p className="hc-ct">{lead.reply}</p>
              <span className={`hc-btn${sent ? ' is-sent' : ''}`} onClick={() => setSent(true)}>
                {sent ? <><I d={P.check} />Sent</> : <>Approve and send<I d={P.send} /></>}
              </span>
            </motion.div>
          </div>
          {wire?.ports.map(([x, y], i) => <motion.i key={i} className={`hc-port${sent && i === 1 ? ' is-live' : ''}`} style={{ left: x, top: y }} aria-hidden="true" initial={calm ? false : { scale: 0 }} animate={{ scale: i < 2 && !inn ? 0 : 1 }} transition={{ delay: i < 2 ? (inn ? i * 0.5 : 0) : 0.8 + (i - 2) * 0.7, type: 'spring', stiffness: 400, damping: 30 }} />)}
        </motion.div>
      </div>
      {phone && <div className="hc__ask">{ask}</div>}
    </section>
  );
}
