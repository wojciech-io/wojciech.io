import { motion } from "motion/react"
import { useState } from "react"
import { CAMPAIGNS, FORECAST, PERIOD, PLAN, ROAS14, SPENT, TIMES, dayLabel, pln, type Id } from "./data"
import { Evidence } from "./Evidence"
import { Flow } from "./Flow"
import { CAMPAIGN_ICON, GadsIcon, Logo } from "./icons"
import { mount } from "@/shared/embed"
import { Big, Diff, Done, Frame, N, Seg, Timeline } from "@/shared/Frame"
import { Icon } from "@/shared/icons"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

type View = "Today" | "Month"
type Entry = { id: Id; t: string }
const camp = (id: Id) => CAMPAIGNS.find((c) => c.id === id)!
const BEFORE = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c.flow])) as Record<Id, (typeof CAMPAIGNS)[number]["flow"]>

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

const WHY: [string, string][] = [
  ["200 of today's 950 PLN pays for searches like “free software download”.", "One campaign does it."],
  ["You see the new budget before Google Ads does.", "Nothing changes until you confirm."],
  ["Every change has a time, a name and an Undo.", "The month forecast moves with it."],
]

function App() {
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

  const strip = <Timeline title="Change log" items={[
    { key: "sync", icon: "sync", t: "06:10", x: "Google Ads sync, 4 campaigns." },
    { key: "flag", icon: "flag", t: "06:12", x: "Agent flagged 3 campaigns." },
    ...slots.map((x, i) => log[i]
      ? { key: x.id, icon: "check" as const, t: log[i].t, x: <><b className="you">You</b> {x.act!.log}.</>, undo: { id: x.id, run: () => undo(x.id) } }
      : { key: x.id, icon: CAMPAIGN_ICON[x.id], next: true, on: x.id === selected, x: <><b>{x.short}</b>{x.stake} PLN a day</>, open: () => { select(x.id); setView("Today") } }),
  ]} />

  return (
    <Frame name="Spendra" mark={<Logo />} title={["Three ad decisions.", "Done by 8:34."]} steps={["Spend", "Change", "Log"]} step={step} onStep={goStep} why={WHY[step - 1]} tabs={["Today", "Month"] as const} view={view} onView={setView} onReset={reset}>
      {view === "Today" ? (
        <div className="body">
          <section className="scene">
            <header>
              <Big label="At stake today" unit="PLN"><N v={stake} /></Big>
              <div className="side"><h3>Where today's {pln(budget)} PLN goes</h3><p>{armed ? "preview, not applied" : open.length ? `${open.length} to decide, pick a campaign` : "all decided"}</p></div>
            </header>
            <Flow flows={flows} before={BEFORE} selected={selected} onSelect={select} done={done} />
          </section>

          <aside className="card">
            <h3><i className="tile"><GadsIcon size={18} /></i><span><b>{c.name}</b>{c.type} · ROAS {c.roas}</span><em className={`tag${isDone ? " ink" : c.tag === "Urgent" ? " hot" : ""}`}>{isDone ? "Done" : c.tag}</em></h3>
            <p className="line">{isArmed ? c.act!.question : c.line}</p>
            <Evidence id={selected} applied={applied(selected)} compact={isArmed} />
            {isArmed && c.act && <Diff rows={[...c.act.diff, ...(c.act.delta ? [["Month forecast", `${pln(forecast)} PLN`, `${pln(forecast + c.act.delta)} PLN`] as const] : [])]} />}
            <div className="actions" aria-live="polite">
              {!c.act ? (
                <><span>No decision needed today.</span>{nextOpen && <button type="button" className="btn" onClick={() => select(nextOpen.id)}>Go to {nextOpen.short}</button>}</>
              ) : isDone ? (
                <><Done title={c.act.done} by={`by you at ${log.find((l) => l.id === c.id)?.t}`} undo={() => undo(c.id)} id={c.id} />
                  {nextOpen && <button type="button" className="btn primary wide" data-next onClick={() => select(nextOpen.id)}>Next: {nextOpen.short}, {nextOpen.stake} PLN a day</button>}</>
              ) : isArmed ? (
                <div className="pair"><button type="button" className="btn" data-no onClick={() => setArmed(null)}>Cancel</button><button type="button" className="btn primary" data-yes onClick={() => confirm(c.id)}>Confirm</button></div>
              ) : (
                <><span><b>{c.stake} PLN</b>a day at stake</span><button type="button" className="btn primary" data-act={c.id} onClick={() => setArmed(c.id)}>{c.act.label}</button></>
              )}
            </div>
          </aside>
          {strip}
        </div>
      ) : (
        <div className="body">
          <section className="scene">
            <header>
              <Big label="ROAS" unit={`x ${p.d[2]}`}><N v={p.roas} d={2} /></Big>
              <div className="side col">
                <Seg id="period" label="Period" value={period} options={[["7", "7 days"], ["30", "30 days"]] as const} onChange={setPeriod} />
                <dl><div><dt>Spend</dt><dd><N v={p.spend} /> PLN <em>{p.d[0]}</em></dd></div><div><dt>Conv. value</dt><dd><N v={p.value} /> PLN <em>{p.d[1]}</em></dd></div></dl>
              </div>
            </header>
            <RoasChart pt={pt} setPt={setPt} />
          </section>

          <aside className="card">
            <h3><span><b>Month pacing</b>day 22 of 30</span></h3>
            <div className="pace"><b><N v={forecast} /> <small>PLN</small></b><span>forecast for the month</span></div>
            <Pace value={forecast} />
            <div className="push"><Diff sums rows={[["Spent so far", null, `${pln(SPENT)} PLN`], ["Plan", null, `${pln(PLAN)} PLN`], ["Under plan", null, <><N v={PLAN - forecast} /> PLN</>]]} /></div>
          </aside>
          {strip}
        </div>
      )}
    </Frame>
  )
}

mount("adsai", "adsai", [stageCss, css], App)
