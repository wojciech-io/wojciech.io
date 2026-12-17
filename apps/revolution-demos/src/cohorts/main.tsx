import { useReducer } from "react"
import { LAST, LONG, MONTHS, OPEN, Y1, Y2, fmt, initial, monthly, rate, reduce, type Days, type Rule, type State } from "./model"
import { mount } from "@/shared/embed"
import { Big, Diff, Done, Frame, Mark, N, Seg, Timeline, type Event } from "@/shared/Frame"
import { Icon } from "@/shared/icons"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const WHY: [string, string][] = [
  ["September looks like 2%.", "Most of those patients have had no time to come back yet."],
  ["You choose who counts.", "The rule is written next to the rate, with the counts behind it."],
  ["The same months, both years.", "The drop is smaller than it looked, and it is still a drop."],
]
const RULES: readonly (readonly [Rule, string])[] = [["all", "Everyone who paid"], ["full", "Only after the full window"]]
const DAYS = [["30", "30 days"], ["60", "60 days"], ["90", "90 days"]] as const

const W = 1000, H = 300, TOP = { 30: 13.5, 60: 23, 90: 29 } as const
function Chart({ s, pick }: { s: State; pick: (i: number) => void }) {
  const a = monthly(Y1, s.days), b = monthly(Y2, s.days), open = OPEN[s.days], full = s.rule === "full"
  const x = (i: number) => ((i + 0.5) / 12) * W, y = (v: number) => H - (v / TOP[s.days]) * H
  const line = (v: number[], from = 0) => v.map((p, i) => `${i ? "L" : "M"}${x(i + from).toFixed(1)} ${y(p).toFixed(1)}`).join("")
  const m = s.month, out = full && m >= open
  return (
    <section className="chart" aria-label={`Patients who came back within ${s.days} days, by month of the first payment`}>
      <p className="read" aria-live="polite"><b>{LONG[m]}</b>{out ? <span className="warn">{s.days} days have not passed yet</span> : <span className={m >= open ? "warn" : ""}>{fmt(Y2.back[s.days][m])} of {fmt(Y2.n[m])} came back, {b[m].toFixed(1)}%. A year before {a[m].toFixed(1)}%</span>}</p>
      <div className="plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="y1" d={line(a)} />
          <path className="y2" d={line(b.slice(0, open))} />
          <path className={`early${full ? " off" : ""}`} d={line(b.slice(open - 1), open - 1)} />
        </svg>
        <i className="dot" style={{ left: `${(x(m) / W) * 100}%`, top: `${(y(out ? a[m] : b[m]) / H) * 100}%` }} data-late={m >= open || undefined} data-past={out || undefined} />
        <div className="hits">{MONTHS.map((t, i) => <button key={t} type="button" data-month={i} aria-pressed={m === i} aria-label={LONG[i]} onClick={() => pick(i)} onMouseEnter={() => pick(i)} onFocus={() => pick(i)}><span>{t}</span></button>)}</div>
      </div>
      <p className="axis"><span className="key"><i className="b" />Oct 2025 to Sep 2026<i className="a" />A year before</span></p>
    </section>
  )
}

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const r = rate(s.days, s.rule), open = OPEN[s.days], full = s.rule === "full"
  const live = !!s.saved && s.saved.days === s.days && s.saved.rule === s.rule
  const range = full ? `Oct to ${MONTHS[open - 1]}` : "Oct to Sep"
  const choose = (v: Rule) => send({ type: "rule", v })
  const items: Event[] = [
    { key: "y2", icon: "flag", t: "1 Oct", x: "Year 2 starts." },
    { key: "dup", icon: "x", t: "10 Jun", x: "Duplicated orders, left out of the counts." },
    { key: "last", icon: "clock", t: LAST[s.days], on: full, x: `Last patients with a full ${s.days} days.` },
    { key: "end", icon: "db", t: "30 Sep", x: "The data ends." },
    live ? { key: "rule", icon: "check", x: <><b>Rule saved</b>{range}</> } : { key: "rule", icon: "pen", next: true, x: <><b>Your rule</b>not saved yet</> },
  ]
  return (
    <Frame name="Growth analytics" mark={<Mark n="undo" />} title={["More patients.", "Fewer come back."]} steps={["Compare", "Rule", "Save"]} step={s.step} onStep={(n) => send({ type: "step", n })} why={WHY[s.step - 1]} onReset={() => send({ type: "reset" })}>
      <div className="body">
        <section className="scene">
          <header>
            <div data-kpi="rate"><Big label={`Came back within ${s.days} days`} unit={`${r.before.pct.toFixed(1)}% a year before`}><N v={+r.now.pct.toFixed(1)} d={1} />%</Big></div>
            <div className="side col">
              <Seg id="days" label="Days" value={`${s.days}` as "30" | "60" | "90"} options={DAYS} onChange={(v) => send({ type: "days", v: +v as Days })} />
              <dl>
                <div><dt>New patients</dt><dd><N v={r.now.n} /></dd></div>
                <div><dt>Months</dt><dd data-kpi="months">{range}</dd></div>
              </dl>
            </div>
          </header>
          <Chart s={s} pick={(v) => send({ type: "month", v })} />
        </section>

        <aside className="card">
          <h3><i className="tile"><Icon n="calendar" size={18} /></i><span><b>Who counts</b>within {s.days} days</span>{!full && <em className="tag hot">{12 - open} {open === 11 ? "month" : "months"} too early</em>}</h3>
          <p className="line">{full ? `Every patient counted had the full ${s.days} days.` : `Should patients who paid after ${LAST[s.days]} count?`}</p>
          <div className="rules" role="radiogroup" aria-label="Who counts in the rate" data-seg="rule" onKeyDown={(e) => {
            if (!e.key.startsWith("Arrow")) return
            e.preventDefault()
            const next: Rule = full ? "all" : "full"
            choose(next)
            ;(e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement).focus()
          }}>
            {RULES.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={s.rule === v} tabIndex={s.rule === v ? 0 : -1} data-v={v} onClick={() => choose(v)}><i /><span><b>{t}</b>{v === "all" ? "October to September" : `October to ${LONG[open - 1]}`}</span><em>{rate(s.days, v).now.pct.toFixed(1)}%</em></button>)}
          </div>
          <Diff sums rows={[
            ["Came back", null, fmt(r.now.back)],
            ["Counted", null, `${fmt(r.now.n)} new patients`],
            ["Against a year before", null, `−${(r.before.pct - r.now.pct).toFixed(1)} points`],
          ]} />
          <div className="reads">
            <p className="cap">The report will say</p>
            <p><b>{r.now.pct.toFixed(1)}% came back within {s.days} days.</b> {full ? `October to ${LONG[open - 1]}, the same months as a year before.` : `It includes patients who have not had ${s.days} days yet.`}</p>
          </div>
          <div className="actions" aria-live="polite">
            {live ? <Done title="Rule saved" by={`${r.now.pct.toFixed(1)}%, ${range}`} undo={() => send({ type: "undo" })} /> : <button type="button" className="btn primary wide" data-save disabled={!full} onClick={() => send({ type: "save" })}>{full ? "Save this rule" : "Too early to save"}</button>}
          </div>
        </aside>

        <Timeline title="What the rate rests on, 2025/26" items={items} />
      </div>
    </Frame>
  )
}

mount("cohorts", "cohorts", [stageCss, css], App)
