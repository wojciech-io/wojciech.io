import NumberFlow from "@number-flow/react"
import { MotionConfig, motion } from "motion/react"
import { useEffect, useState } from "react"
import { CAMPAIGNS, FORECAST, PERIOD, PLAN, ROAS14, SPENT, TIMES, dayLabel, pln, type Id } from "./data"
import { Evidence } from "./Evidence"
import { Flow } from "./Flow"
import { CAMPAIGN_ICON, GadsIcon, Icon, Logo } from "./icons"
import { mount, useDemoRoot } from "@/shared/embed"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

type View = "Today" | "Month"
type Mode = "light" | "dark"
type Entry = { id: Id; t: string }
const camp = (id: Id) => CAMPAIGNS.find((c) => c.id === id)!
const BEFORE = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c.flow])) as Record<Id, (typeof CAMPAIGNS)[number]["flow"]>
const N = ({ v, d = 0, suffix }: { v: number; d?: number; suffix?: string }) => (
  <NumberFlow value={v} locales={d ? "en-US" : "pl-PL"} format={{ useGrouping: "always", minimumFractionDigits: d, maximumFractionDigits: d }} suffix={suffix} />
)

function RoasChart({ pt, setPt }: { pt: number; setPt: (i: number) => void }) {
  const x = (i: number) => ((i + 0.5) * 100) / 14
  const y = (v: number) => 100 - ((v - 2.7) / 0.56) * 100
  const line = ROAS14.map((v, i) => `${i ? "L" : "M"} ${x(i)} ${y(v)}`).join(" ")
  return (
    <div className="roas">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[2.8, 3.0, 3.2].map((v) => <line key={v} x1="0" x2="100" y1={y(v)} y2={y(v)} className="grid" vectorEffect="non-scaling-stroke" />)}
        <path d={`${line} L ${x(13)} 100 L ${x(0)} 100 Z`} className="area" />
        <path d={line} className="ln" vectorEffect="non-scaling-stroke" />
      </svg>
      {[2.8, 3.0, 3.2].map((v) => <span key={v} className="yl" style={{ top: `${y(v)}%` }}>{v.toFixed(1)}</span>)}
      <div className="pts">{ROAS14.map((v, i) => <button key={i} type="button" data-pt={i} className={i === pt ? "on" : ""} onClick={() => setPt(i)} onMouseEnter={() => setPt(i)} aria-label={`${dayLabel(i)}: ROAS ${v.toFixed(2)}`} />)}</div>
      <span className="dot" style={{ left: `${x(pt)}%`, top: `${y(ROAS14[pt])}%` }} />
      <span className="tip" style={{ left: `${Math.min(86, Math.max(14, x(pt)))}%`, top: `${y(ROAS14[pt])}%` }}>{dayLabel(pt)} · <b>{ROAS14[pt].toFixed(2)}x</b></span>
      <div className="axis"><span>19 Nov</span><span>26 Nov</span><span>2 Dec</span></div>
    </div>
  )
}

/** Spend since the 1st: solid up to today, dashed to the forecast, the plan dotted above it. */
function Pace({ value }: { value: number }) {
  const x = (d: number) => (d / 30) * 340, y = (v: number) => 320 - (v / 30000) * 312
  const days = [0, 700, 1500, 2600, 3300, 4400, 5500, 6200, 7300, 8500, 9300, 10200, 11400, 12300, 13000, 14100, 15300, 16200, 16900, 17900, 19000, 19800, SPENT]
  const line = days.map((v, d) => `${d ? "L" : "M"} ${x(d)} ${y(v)}`).join(" ")
  return (
    <div className="pacing">
      <svg viewBox="0 0 340 320" aria-hidden="true">
        <path d={`${line} L ${x(22)} 320 L 0 320 Z`} className="area" />
        <path d={`M 0 ${y(0)} L 340 ${y(PLAN)}`} className="plan" />
        <path d={line} className="ln" />
        <motion.path className="ln dash" initial={false} animate={{ d: `M ${x(22)} ${y(SPENT)} L 340 ${y(value)}` }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
        <line x1={x(22)} x2={x(22)} y1={y(SPENT)} y2="320" className="now" /><circle cx={x(22)} cy={y(SPENT)} r="5" />
      </svg>
      <div className="axis"><span>day 1</span><span>today, 22</span><span>30</span></div>
    </div>
  )
}

/** Light or dark. Starts from the theme of the page and follows it until someone picks one here. */
function useMode() {
  const { portal } = useDemoRoot()
  const page = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light") as Mode
  const [own, setOwn] = useState<Mode | null>(null)
  const [site, setSite] = useState<Mode>(page)
  useEffect(() => {
    const mo = new MutationObserver(() => setSite(page()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    return () => mo.disconnect()
  }, [])
  const mode = own ?? site
  useEffect(() => { portal.dataset.mode = mode }, [mode, portal])
  return [mode, setOwn] as const
}

function Tabs({ view, setView }: { view: View; setView: (v: View) => void }) {
  return (
    <nav className="tabs" aria-label="AdsAI">
      {(["Today", "Month"] as const).map((v) => <button key={v} type="button" data-view={v} aria-current={view === v ? "page" : undefined} onClick={() => setView(v)}>{v}{view === v && <motion.i layoutId="tab" transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} />}</button>)}
    </nav>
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

const STEPS = ["Spend", "Change", "Log"]
const WHY = [
  ["200 of today's 950 PLN pays for searches like “free software download”.", "One campaign does it."],
  ["You see the new budget before Google Ads does.", "Nothing changes until you confirm."],
  ["Every change has a time, a name and an Undo.", "The month forecast moves with it."],
]

function App() {
  const [mode, setMode] = useMode()
  const [view, setView] = useState<View>("Today")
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

  const slots = [...log.map((l) => camp(l.id)), ...[...open].sort((a, b) => b.stake - a.stake)]

  const select = (id: Id) => { setSelected(id); setArmed(null) }
  const undo = (id: Id) => { setLog((l) => l.filter((e) => e.id !== id)); setSelected(id); setArmed(null) }
  const confirm = (id: Id) => { setLog((l) => [...l, { id, t: TIMES[l.length] }]); setArmed(null) }
  const reset = () => { setLog([]); setArmed(null); setSelected("gen"); setPeriod("30"); setPt(13); setView("Today") }
  const goStep = (n: number) => { reset(); if (n === 2) setArmed("gen"); if (n === 3) setLog([{ id: "gen", t: TIMES[0] }]) }

  const budget = CAMPAIGNS.reduce((a, x) => a + Object.values(flows[x.id]).reduce((q, v) => q + (v ?? 0), 0), 0)

  const strip = (
    <section className="strip">
      <h3>Change log</h3>
      <ol className="line-log">
        <li className="past"><i><Icon n="sync" size={14} /></i><time>06:10</time><span>Google Ads sync, 4 campaigns.</span></li>
        <li className="past"><i><Icon n="flag" size={14} /></i><time>06:12</time><span>Agent flagged 3 campaigns.</span></li>
        {slots.map((x, i) => {
          const e = log[i]
          return e ? (
            <li key={x.id} className="mine"><i><Icon n="check" size={14} w={2.5} /></i><time>{e.t}</time><span><b>You</b> {x.act!.log}.</span><button type="button" className="undo" onClick={() => undo(x.id)}>Undo</button></li>
          ) : (
            <li key={x.id} className={`next${x.id === selected ? " on" : ""}`}><i><Icon n={CAMPAIGN_ICON[x.id]} size={14} /></i><button type="button" onClick={() => { select(x.id); setView("Today") }}><b>{x.short}</b>{x.stake} PLN a day</button></li>
          )
        })}
      </ol>
    </section>
  )

  return (
    <MotionConfig reducedMotion="user">
      <div className="stage">
        <header className="hero">
          <h2>Three ad decisions.<br /><u>Done by 8:34.</u></h2>
          <ol className="steps">
            {STEPS.map((t, i) => (
              <li key={t}><button type="button" data-step={i + 1} aria-current={step === i + 1 ? "step" : undefined} onClick={() => goStep(i + 1)}>
                {step === i + 1 && <motion.i layoutId="stepbg" />}<b>0{i + 1}</b><span>{t}</span>
              </button></li>
            ))}
          </ol>
        </header>

        <div className="win">
          <div className="bar">
            <span className="logo"><Logo />AdsAI</span>
            <Tabs view={view} setView={setView} />
            <span className="grow" />
            <span className="sample">sample data</span>
            <button type="button" className="reset" data-reset onClick={reset}><Icon n="reset" size={14} />Reset</button>
            <div className="mode" role="group" aria-label="Theme">{(["light", "dark"] as const).map((v) => <button key={v} type="button" data-mode-set={v} aria-pressed={mode === v} aria-label={v === "light" ? "Light" : "Dark"} onClick={() => setMode(v)}><Icon n={v === "light" ? "sun" : "moon"} /></button>)}</div>
          </div>

          {view === "Today" ? (
            <div className="body">
              <section className="scene">
                <header>
                  <div className="big"><span>At stake today</span><b data-stake><N v={stake} /> <small>PLN</small></b></div>
                  <div className="side"><h3>Where today's {pln(budget)} PLN goes</h3><p>{armed ? "preview, not applied" : open.length ? `${open.length} to decide, pick a campaign` : "all decided"}</p></div>
                </header>
                <Flow flows={flows} before={BEFORE} selected={selected} onSelect={select} done={done} />
              </section>

              <aside className="card">
                <h3><i className="gi"><GadsIcon size={19} /></i><span><b>{c.name}</b>{c.type} · ROAS {c.roas}</span><em className={`tag ${isDone ? "done" : c.tag.toLowerCase()}`}>{isDone ? "Done" : c.tag}</em></h3>
                <p className="line">{isArmed ? c.act!.question : c.line}</p>
                <Evidence id={selected} applied={applied(selected)} compact={isArmed} />
                {isArmed && c.act && (
                  <dl className="diff">{[...c.act.diff, ...(c.act.delta ? [["Month forecast", `${pln(forecast)} PLN`, `${pln(forecast + c.act.delta)} PLN`]] : [])].map(([k, a, b]) => <div key={k}><dt>{k}</dt><dd><s>{a}</s><Icon n="arrow" /><b>{b}</b></dd></div>)}</dl>
                )}
                <div className="actions" aria-live="polite">
                  {!c.act ? (
                    <><span>No decision needed today.</span>{nextOpen && <button type="button" className="btn" onClick={() => select(nextOpen.id)}>Go to {nextOpen.short}</button>}</>
                  ) : isDone ? (
                    <>
                      <div className="ok"><i><Icon n="check" size={20} w={2.25} /></i><span><b>{c.act.done}</b>by you at {log.find((l) => l.id === c.id)?.t}</span><button type="button" className="btn" data-undo={c.id} onClick={() => undo(c.id)}><Icon n="undo" />Undo</button></div>
                      {nextOpen && <button type="button" className="btn primary wide" data-next onClick={() => select(nextOpen.id)}>Next: {nextOpen.short}, {nextOpen.stake} PLN a day <Icon n="arrow" /></button>}
                    </>
                  ) : isArmed ? (
                    <div className="row"><button type="button" className="btn" data-no onClick={() => setArmed(null)}>Cancel</button><button type="button" className="btn primary" data-yes onClick={() => confirm(c.id)}>Confirm</button></div>
                  ) : (
                    <><span><b>{c.stake} PLN</b>a day at stake</span><button type="button" className="btn primary" data-act={c.id} onClick={() => setArmed(c.id)}>{c.act.label}</button></>
                  )}
                </div>
              </aside>

              {strip}
            </div>
          ) : (
            <div className="body month">
              <section className="scene">
                <header>
                  <div className="big"><span>ROAS</span><b><N v={p.roas} d={2} /><small>x {p.d[2]}</small></b></div>
                  <div className="side">
                    <Seg value={period} onChange={setPeriod} />
                    <dl><div><dt>Spend</dt><dd><N v={p.spend} /> PLN <em>{p.d[0]}</em></dd></div><div><dt>Conv. value</dt><dd><N v={p.value} /> PLN <em>{p.d[1]}</em></dd></div></dl>
                  </div>
                </header>
                <RoasChart pt={pt} setPt={setPt} />
              </section>

              <aside className="card">
                <h3><span><b>Month pacing</b>day 22 of 30</span></h3>
                <div className="pace"><b><N v={forecast} /> <small>PLN</small></b><span>forecast for the month</span></div>
                <Pace value={forecast} />
                <dl className="diff sums">
                  <div><dt>Spent so far</dt><dd>{pln(SPENT)} PLN</dd></div>
                  <div><dt>Plan</dt><dd>{pln(PLAN)} PLN</dd></div>
                  <div><dt>Under plan</dt><dd><span><N v={PLAN - forecast} /> PLN</span></dd></div>
                </dl>
              </aside>

              {strip}
            </div>
          )}
        </div>

        <p className="why"><small>0{step} {STEPS[step - 1]}</small><span><b>{WHY[step - 1][0]}</b> {WHY[step - 1][1]}</span></p>
      </div>
    </MotionConfig>
  )
}

mount("adsai", "a adsai dark", [stageCss, css], App)
