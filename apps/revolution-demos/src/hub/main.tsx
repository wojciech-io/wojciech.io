import NumberFlow from "@number-flow/react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { Switch } from "radix-ui"
import { useReducer, useState } from "react"
import { BorderBeam } from "@/magicui/border-beam"
import { Bar, Segmented, Stage } from "@/shared/Stage"
import { FEEDS, OCTOBER, RULES, SEGMENTS, compute, daily, fmt, initial, reduce, type Action, type State } from "./model"
import { mount, useDemoRoot } from "@/shared/embed"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const I = ({ d, size = 16 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const ICON = { chart: "M4 20V10M10 20V4M16 20v-7M22 20H2", check: "M4 12l5 5L20 6" }
type Send = (a: Action) => void
const Num = ({ v }: { v: number }) => <NumberFlow value={Math.round(v)} locales="pl-PL" format={{ useGrouping: "always" }} />

function Kpis({ s }: { s: State }) {
  const c = compute(s.seg, s.late, s.rule)
  const soft = c.status !== "Final"
  return (
    <div className="kpis">
      <div className={soft ? "soft" : ""} data-kpi="spend"><span>Spend</span><b><i>{c.approx}</i><Num v={c.spend} /><small> PLN</small></b><em>{c.status === "Final" ? "invoiced and exported" : c.status === "Waiting" ? "known so far" : s.rule === "ex" ? "without LinkedIn" : "includes a filled gap"}</em></div>
      <div data-kpi="sql"><span>Qualified leads (SQL)</span><b><Num v={c.sql} /></b><em>{s.late && s.rule === "ex" ? "LinkedIn leads left out too" : "counted in the CRM"}</em></div>
      <div className={`main${soft ? " soft" : ""}`} data-kpi="cpl"><span>Cost per SQL</span><b>{c.cpl == null ? <u>Pending</u> : <><i>{c.approx}</i><Num v={c.cpl} /><small> PLN</small></>}</b><em>{c.cpl == null ? "no ratio from mismatched days" : s.late && s.rule === "ex" ? "not comparable with October" : s.seg === "all" ? `October, final: ${OCTOBER} PLN` : "this segment only"}</em></div>
      <div className={`state ${c.status.toLowerCase()}`} data-kpi="status"><span>Report status</span><AnimatePresence mode="popLayout" initial={false}><motion.b key={c.status} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }}>{c.status}</motion.b></AnimatePresence><em>{c.status === "Final" ? "safe to quote" : c.status === "Waiting" ? "choose a rule or wait" : "label travels with it"}</em></div>
    </div>
  )
}

function Chart({ s }: { s: State }) {
  const data = daily(s.seg, s.late, s.rule)
  const max = Math.max(...daily(s.seg, false, "wait").map((d) => d.google + d.meta + d.linkedin)) * 1.08
  const [pt, setPt] = useState<number | null>(null)
  const d = pt == null ? null : data[pt]
  const h = (v: number) => `${(v / max) * 100}%`
  const kind = !s.late ? "" : s.rule
  return (
    <section className="panel chart">
      <header><h3>Daily paid spend, 1–30 November</h3><ul className="key"><li><i className="g" />Google</li><li><i className="l" />LinkedIn</li><li><i className="m" />Meta</li>{s.late && <li><i className="x" />missing days</li>}</ul></header>
      <div className="bars" onMouseLeave={() => setPt(null)}>
        {data.map((x, i) => (
          <button key={x.day} type="button" data-day={x.day} className={`${x.missing ? `gap ${kind}` : ""}${pt === i ? " on" : ""}`} aria-label={`${x.day} November`} onMouseEnter={() => setPt(i)} onFocus={() => setPt(i)} onClick={() => setPt(i)}>
            <motion.i className="m" animate={{ height: h(x.meta) }} />
            <motion.i className="l" animate={{ height: h(x.linkedin) }} />
            <motion.i className="g" animate={{ height: h(x.google) }} />
          </button>
        ))}
        {s.late && <motion.span key={s.rule} className="flag" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{s.rule === "wait" ? "29–30: no data yet" : s.rule === "est" ? "29–30: estimated" : s.rule === "last" ? "29–30: October rate" : "LinkedIn removed"}</motion.span>}
      </div>
      <p className="read" aria-live="polite">{d ? <><b>{d.day} Nov</b> Google {fmt(d.google)} · LinkedIn {d.missing && s.rule === "wait" ? "no data" : s.late && s.rule === "ex" ? "left out" : `${d.missing ? "≈ " : ""}${fmt(d.linkedin)}`} · Meta {fmt(d.meta)} PLN</> : "Point at a day to read it. Events are invoices and sit only in the table."}</p>
    </section>
  )
}

function Table({ s, send }: { s: State; send: Send }) {
  const c = compute(s.seg, s.late, s.rule)
  const top = Math.max(...c.rows.map((r) => r.sql))
  return (
    <section className="panel channels" aria-label="Channels">
      <div className="tr th" aria-hidden="true"><span>Channel</span><span>Spend</span><span>SQL</span><span>Cost / SQL</span></div>
      {c.rows.map((r) => {
        const state = r.c.id === "linkedin" && !s.late ? "just landed" : FEEDS[r.c.id].state
        return (
          <button key={r.c.id} type="button" className={`tr${r.late ? " late" : ""}${r.off ? " off" : ""}`} data-row={r.c.id} aria-pressed={s.row === r.c.id} onClick={() => send({ type: "row", id: r.c.id })}>
            {s.row === r.c.id && <motion.i layoutId="rowbg" className="rowbg" />}
            <span className="ch"><s>{r.c.mono}</s><span><b>{r.c.name}</b><small>{state}</small></span></span>
            <span data-l="Spend">{r.off ? "left out" : r.spend == null ? "no cost" : `${r.approx}${fmt(r.spend)}`}</span>
            <span data-l="SQL" className="sql"><i style={{ width: `${(r.sql / top) * 100}%` }} />{r.sql}</span>
            <span data-l="Cost / SQL">{r.cpl == null ? (r.late && !r.off ? "pending" : "–") : `${r.approx}${fmt(r.cpl)}`}</span>
          </button>
        )
      })}
    </section>
  )
}

function Reader({ s, send }: { s: State; send: Send }) {
  const c = compute(s.seg, s.late, s.rule)
  const p = s.published
  const view = p ?? { seg: s.seg, status: c.status, cpl: c.cpl, approx: c.approx, note: c.note, t: "" }
  const outdated = !!p && (p.seg !== s.seg || p.status !== c.status || p.note !== c.note)
  const name = SEGMENTS.find((x) => x[0] === view.seg)![1]
  return (
    <section className="panel reader" aria-label="What the reader gets">
      <p className="cap">What the reader gets</p>
      <motion.article key={p ? p.t : "draft"} className={p ? "sent" : "draft"} initial={{ scale: 0.96, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }}>
        <header><span>Fernwood · November</span><em className={view.status.toLowerCase()}>{view.status}</em></header>
        <small>Cost per SQL · {name}</small>
        <strong>{view.cpl == null ? "not yet" : `${view.approx}${fmt(view.cpl)} PLN`}</strong>
        <p>{view.note}</p>
        <footer>{p ? <><I d={ICON.check} size={14} />Published {p.t}</> : "Draft, nothing sent"}</footer>
        {p && !outdated && <BorderBeam size={70} duration={5} borderWidth={2} colorFrom="#16181A" colorTo="#F59E0B" />}
      </motion.article>
      <AnimatePresence>{outdated && <motion.p className="stale" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>The page now shows {c.status.toLowerCase()} figures. The published copy has not changed.</motion.p>}</AnimatePresence>
      <div className="acts">
        <button type="button" className="btn primary" data-publish disabled={c.cpl == null || (!!p && !outdated)} onClick={() => send({ type: "publish" })}>{c.cpl == null ? "Choose a rule to publish" : p && !outdated ? "Published" : `Publish as ${c.status.toLowerCase()}`}</button>
        {p && <button type="button" className="btn" data-undo onClick={() => send({ type: "undo" })}>Undo</button>}
      </div>
    </section>
  )
}

function Feed({ s }: { s: State }) {
  const f = FEEDS[s.row]
  const li = s.row === "linkedin"
  const name = compute(s.seg, s.late, s.rule).rows.find((r) => r.c.id === s.row)!.c.name
  const log = li ? [...s.mine, ...f.log] : f.log
  const missing = li && s.late
  return (
    <section className="panel feed" aria-label="Feed log">
      <p className="cap">{name} · feed log</p>
      <div className="days" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} className={missing && i > 11 ? "g" : ""} />)}</div>
      <p className="range"><span>17 Nov</span><b>{missing ? "12 of 14 days final" : "14 of 14 days final"}</b><span>30 Nov</span></p>
      <ul>
        <AnimatePresence initial={false}>
          {log.slice(0, 4).map((g) => <motion.li layout key={`${s.row}${g.t}${g.x}`} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={g.warn && s.late ? "warn" : ""}><time>{g.t}</time><span>{g.x}</span></motion.li>)}
        </AnimatePresence>
      </ul>
      <p className="owner">Owner: {f.owner}</p>
    </section>
  )
}

const WHY = [
  "A late feed is visible before anyone quotes the number.",
  "A person chooses the rule, and it is written next to the figure.",
  "The label travels with the export, so an estimate is never read as final.",
]

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  return (
    <MotionConfig reducedMotion="user">
      <Stage title="One feed is late." mark="The report says so." steps={["Spot the gap", "Choose a rule", "Publish it"]} step={s.step} onStep={(n) => send({ type: "step", n })} why={WHY}>
        <div className="win">
          <Bar name="Performance hub" icon={<I d={ICON.chart} size={15} />} onReset={() => send({ type: "reset" })}><Segmented id="seg" label="Segment" value={s.seg} options={SEGMENTS} onChange={(v) => send({ type: "seg", v })} /></Bar>
          <div className={`ctrl${s.late ? " late" : ""}`}>
            <label className="sw"><Switch.Root className="track" checked={s.late} onCheckedChange={(on) => send({ type: "late", on })} data-sw="late"><Switch.Thumb className="thumb" /></Switch.Root>LinkedIn feed is late</label>
            {s.late
              ? <div className="rule"><span>Missing days:</span><Segmented id="rule" label="Rule for the missing days" value={s.rule} options={RULES} onChange={(v) => send({ type: "rule", v })} /></div>
              : <span className="ok"><I d={ICON.check} />All five sources are final.</span>}
          </div>
          <Kpis s={s} />
          <div className="cols">
            <div className="stack"><Chart s={s} /><Table s={s} send={send} /></div>
            <div className="stack"><Reader s={s} send={send} /><Feed s={s} /></div>
          </div>
        </div>
      </Stage>
    </MotionConfig>
  )
}

mount("hub", "a hub", [stageCss, css], App)
