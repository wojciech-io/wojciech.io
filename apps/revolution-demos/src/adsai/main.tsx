import NumberFlow from "@number-flow/react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { useState } from "react"
import { Toaster, toast } from "sonner"
import sonnerCss from "sonner/dist/styles.css?inline"
import { BorderBeam } from "@/magicui/border-beam"
import { RetroGrid } from "@/magicui/retro-grid"
import { CAMPAIGNS, FORECAST, PERIOD, PLAN, ROAS14, TIMES, dayLabel, pln, type Id } from "./data"
import { Evidence } from "./Evidence"
import { Flow, GadsIcon } from "./Flow"
import { mount } from "@/shared/embed"
import css from "./styles.css?inline"

type Entry = { id: Id; t: string }
const camp = (id: Id) => CAMPAIGNS.find((c) => c.id === id)!
const BEFORE = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c.flow])) as Record<Id, (typeof CAMPAIGNS)[number]["flow"]>
const N = ({ v, d = 0, suffix }: { v: number; d?: number; suffix?: string }) => (
  <NumberFlow value={v} locales={d ? "en-US" : "pl-PL"} format={{ useGrouping: "always", minimumFractionDigits: d, maximumFractionDigits: d }} suffix={suffix} />
)

function Spark({ data, id }: { data: number[]; id: string }) {
  const color = "#8090C4"
  const min = Math.min(...data), max = Math.max(...data)
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26}`).join(" ")
  return (
    <svg className="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".45" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,32 ${pts} 100,32`} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function RoasChart({ pt, setPt }: { pt: number; setPt: (i: number) => void }) {
  const x = (i: number) => ((i + 0.5) * 100) / 14
  const y = (v: number) => 108 - ((v - 2.72) / 0.52) * 96
  const line = ROAS14.map((v, i) => `${i ? "L" : "M"} ${x(i)} ${y(v)}`).join(" ")
  return (
    <div className="roas">
      <svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="roas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F97316" stopOpacity=".6" /><stop offset="1" stopColor="#F97316" stopOpacity="0" /></linearGradient></defs>
        {[2.8, 3.0, 3.2].map((v) => <line key={v} x1="0" x2="100" y1={y(v)} y2={y(v)} stroke="#2A365F" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />)}
        <path d={`${line} L ${x(13)} 120 L ${x(0)} 120 Z`} fill="url(#roas)" />
        <motion.path d={line} fill="none" stroke="#FDBA74" strokeWidth="2.5" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} style={{ filter: "drop-shadow(0 0 6px #F97316)" }} />
      </svg>
      <div className="pts">{ROAS14.map((v, i) => <button key={i} type="button" data-pt={i} className={i === pt ? "on" : ""} onClick={() => setPt(i)} onMouseEnter={() => setPt(i)} aria-label={`${dayLabel(i)}: ROAS ${v.toFixed(2)}`} />)}</div>
      <motion.span className="dot" animate={{ left: `${x(pt)}%`, top: `${y(ROAS14[pt]) / 1.2}%` }} initial={false} />
      <div className="axis"><span>19 Nov</span><span>26 Nov</span><span>2 Dec</span></div>
      <motion.span className="tip" animate={{ left: `${Math.min(86, Math.max(12, x(pt)))}%`, top: `${y(ROAS14[pt]) / 1.2}%` }} initial={false}>{dayLabel(pt)} · <b>{ROAS14[pt].toFixed(2)}x</b></motion.span>
    </div>
  )
}

function Gauge({ value }: { value: number }) {
  const share = value / PLAN
  const arc = "M 14 92 A 76 76 0 0 1 166 92"
  return (
    <div className="gauge">
      <svg viewBox="0 0 180 104" aria-hidden="true">
        <defs><linearGradient id="gz" x1="0" x2="1"><stop stopColor="#FDBA74" /><stop offset="1" stopColor="#F97316" /></linearGradient></defs>
        <path d={arc} fill="none" stroke="#243056" strokeWidth="14" strokeLinecap="round" />
        <motion.path d={arc} fill="none" stroke="url(#gz)" strokeWidth="14" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ duration: 0.9, ease: "easeOut" }} />
      </svg>
      <div><b><N v={value} /></b><span>forecast of {pln(PLAN)} PLN plan</span></div>
    </div>
  )
}

function Seg({ value, onChange }: { value: "7" | "30"; onChange: (v: "7" | "30") => void }) {
  return (
    <div className="seg" role="radiogroup" aria-label="Period" onKeyDown={(e) => { if (e.key.startsWith("Arrow")) { e.preventDefault(); const n = value === "7" ? "30" : "7"; onChange(n); (e.currentTarget.querySelector(`[data-v="${n}"]`) as HTMLElement).focus() } }}>
      {(["7", "30"] as const).map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} tabIndex={value === v ? 0 : -1} data-v={v} onClick={() => onChange(v)}>
          {value === v && <motion.i layoutId="segbg" />}<span>{v} days</span>
        </button>
      ))}
    </div>
  )
}

const WHY = [
  "The first screen shows where today's money goes. The leak is visible before anyone reads a number.",
  "The change is drawn before it happens, so the click is a decision, not a guess.",
  "Next week nobody has to remember why the budget moved. It is written down, with a way back.",
]

function App() {
  const [period, setPeriod] = useState<"7" | "30">("30")
  const [selected, setSelected] = useState<Id>("gen")
  const [armed, setArmed] = useState<Id | null>(null)
  const [log, setLog] = useState<Entry[]>([])
  const [pt, setPt] = useState(13)

  const done = log.map((l) => l.id)
  const applied = (id: Id) => done.includes(id) || armed === id
  const flows = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, applied(c.id) && c.act ? c.act.next : c.flow])) as typeof BEFORE
  const open = CAMPAIGNS.filter((c) => c.act && !done.includes(c.id))
  const stake = open.reduce((a, c) => a + c.stake, 0)
  const forecast = FORECAST + done.reduce((a, id) => a + camp(id).act!.delta, 0)
  const p = PERIOD[period]
  const c = camp(selected)
  const isDone = done.includes(selected)
  const isArmed = armed === selected
  const step = isArmed ? 2 : log.length ? 3 : 1
  const nextOpen = [...open].sort((a, b) => b.stake - a.stake)[0]

  const select = (id: Id) => { setSelected(id); setArmed(null) }
  const undo = (id: Id) => { setLog((l) => l.filter((e) => e.id !== id)); setSelected(id); toast.dismiss(id) }
  const confirm = (id: Id) => {
    setLog((l) => [...l, { id, t: TIMES[l.length] }]); setArmed(null)
    toast.success(camp(id).act!.done, { id, description: "Written to the change log.", action: { label: "Undo", onClick: () => undo(id) } })
  }
  const reset = () => { setLog([]); setArmed(null); setSelected("gen"); setPeriod("30"); setPt(13); toast.dismiss() }
  const goStep = (n: number) => { reset(); if (n === 2) setArmed("gen"); if (n === 3) setLog([{ id: "gen", t: TIMES[0] }]) }

  return (
    <MotionConfig reducedMotion="user">
      <div className="stage">
        <div className="floor"><RetroGrid angle={68} cellSize={54} opacity={0.45} darkLineColor="#4b4b52" lightLineColor="#4b4b52" /></div>
        <header className="hero">
          <h2>Three decisions.<br /><u>Before the first call.</u></h2>
          <ol className="steps">
            {["What leaks", "Decide", "Logged"].map((t, i) => (
              <li key={t}><button type="button" data-step={i + 1} aria-current={step === i + 1 ? "step" : undefined} onClick={() => goStep(i + 1)}>
                {step === i + 1 && <motion.i layoutId="stepbg" />}<b>0{i + 1}</b><span>{t}</span>
              </button></li>
            ))}
          </ol>
        </header>

        <div className="win">
          <div className="bar">
            <span className="dots"><i /><i /><i /></span>
            <span className="logo"><s><svg viewBox="0 0 24 24" width="15" height="15" fill="#0B1020"><path d="M13 2 4 14h6l-1 8 9-12h-6z" /></svg></s>AdsAI</span>
            <span className="sample">sample data</span>
            <span className="grow" />
            <Seg value={period} onChange={setPeriod} />
            <button type="button" className="reset" data-reset onClick={reset}>Reset</button>
          </div>

          <div className="kpis">
            <div className="kpi"><span>Spend</span><b><N v={p.spend} /> <small>PLN</small></b><em>{p.d[0]}</em><Spark id="sp1" data={[8, 9, 8, 10, 11, 10, 12, 11, 13, 12, 14]} /></div>
            <div className="kpi"><span>Conv. value</span><b><N v={p.value} /> <small>PLN</small></b><em>{p.d[1]}</em><Spark id="sp2" data={[5, 6, 6, 8, 7, 9, 10, 10, 12, 13, 15]} /></div>
            <div className="kpi"><span>ROAS</span><b><N v={p.roas} d={2} suffix="x" /></b><em>{p.d[2]}</em><Spark id="sp3" data={ROAS14} /></div>
            <div className={`kpi risk${stake ? "" : " calm"}`}><span>At stake today</span><b data-stake><N v={stake} /> <small>PLN</small></b><em>{open.length ? `${open.length} to decide` : "all decided"}</em>
              <div className="pips">{CAMPAIGNS.filter((x) => x.act).sort((a, b) => b.stake - a.stake).map((x) => <button key={x.id} type="button" aria-label={x.name} className={done.includes(x.id) ? "ok" : ""} style={{ flexGrow: Math.max(x.stake, 50) }} onClick={() => select(x.id)} />)}</div>
              {stake > 0 && <BorderBeam size={90} duration={5} borderWidth={2} colorFrom="#F97316" colorTo="#FDE047" />}
            </div>
          </div>

          <div className="body">
            <section className="panel flowp">
              <h3>Today's budget, where it goes<span>{armed ? "preview, not applied" : "pick a campaign"}</span></h3>
              <Flow flows={flows} before={BEFORE} selected={selected} onSelect={select} done={done} preview={armed} />
            </section>

            <aside className={`panel insp${c.tag === "Urgent" && !isDone ? " hot" : ""}`}>
              <h3><i className="gi"><GadsIcon size={15} color="#fff" /></i><span><b>{c.name}</b>{c.type} · ROAS {c.roas}</span></h3>
              <p className="line">{c.line}</p>
              <Evidence id={selected} applied={applied(selected)} compact={isArmed} />
              <div className="actions">
                <AnimatePresence mode="wait" initial={false}>
                  {!c.act ? (
                    <motion.div key="none" className="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>No decision needed today.{nextOpen && <button type="button" className="btn" onClick={() => select(nextOpen.id)}>Go to {nextOpen.short}</button>}</motion.div>
                  ) : isDone ? (
                    <motion.div key="done" className="donebox" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <i>✓</i><span><b>{c.act.done}</b>by you at {log.find((l) => l.id === c.id)?.t}</span>
                      <button type="button" className="btn" data-undo={c.id} onClick={() => undo(c.id)}>Undo</button>
                      {nextOpen && <button type="button" className="btn primary wide" data-next onClick={() => select(nextOpen.id)}>Next: {nextOpen.short}, {nextOpen.stake} PLN a day →</button>}
                    </motion.div>
                  ) : isArmed ? (
                    <motion.div key="armed" className="armed" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <h4>{c.act.question}</h4>
                      <dl>{[...c.act.diff, ...(c.act.delta ? [["Month forecast", `${pln(forecast)} PLN`, `${pln(forecast + c.act.delta)} PLN`]] : [])].map(([k, a, b]) => <div key={k}><dt>{k}</dt><dd><s>{a}</s><i>→</i><b>{b}</b></dd></div>)}</dl>
                      <div className="row"><button type="button" className="btn" data-no onClick={() => setArmed(null)}>Cancel</button><button type="button" className="btn primary" data-yes onClick={() => confirm(c.id)}>Confirm</button></div>
                    </motion.div>
                  ) : (
                    <motion.div key="idle" className="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <span><b>{c.stake} PLN</b> a day at stake</span>
                      <button type="button" className="btn primary" data-act={c.id} onClick={() => setArmed(c.id)}>{c.act.label}<BorderBeam size={44} duration={3.5} borderWidth={2} colorFrom="#fff" colorTo="#FDE047" /></button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </aside>

            <section className="panel low-chart"><h3>ROAS, 14 days<span>point at a day</span></h3><RoasChart pt={pt} setPt={setPt} /></section>
            <section className="panel low-side">
              <h3>Month pacing<span>day 22 of 30</span></h3>
              <Gauge value={forecast} />
              <ul className="log" aria-label="Change log">
                <AnimatePresence initial={false}>
                  {[...log].reverse().map((l) => (
                    <motion.li layout key={l.id} initial={{ opacity: 0, scale: 0.85, y: -14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className="mine">
                      <time>{l.t}</time><span><b>You</b> {camp(l.id).act!.log}.</span><button type="button" onClick={() => undo(l.id)}>Undo</button>
                    </motion.li>
                  ))}
                  <motion.li layout key="a"><time>06:12</time><span>Agent flagged 3 campaigns.</span></motion.li>
                  <motion.li layout key="b"><time>06:10</time><span>Google Ads sync, 4 campaigns.</span></motion.li>
                </AnimatePresence>
              </ul>
            </section>
          </div>
        </div>

        <AnimatePresence mode="wait"><motion.p key={step} className="why" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><small>0{step} · why it matters</small>{WHY[step - 1]}</motion.p></AnimatePresence>
      </div>
      <Toaster theme="dark" position="bottom-right" duration={4000} />
    </MotionConfig>
  )
}

mount("adsai", "a adsai dark", [css, sonnerCss], App)
