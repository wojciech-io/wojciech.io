import { motion } from "motion/react"
import { useReducer, useState } from "react"
import { siGoogleads, siMeta } from "simple-icons"
import { FEEDS, OCTOBER, RULES, SEGMENTS, compute, daily, fmt, initial, reduce, type Rule, type State } from "./model"
import { Toggle } from "@/shared/controls"
import { mount } from "@/shared/embed"
import { Big, Diff, Done, Frame, Mark, N, Seg, Timeline, type Event } from "@/shared/Frame"
import { Icon, type IconName } from "@/shared/icons"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const ease = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const
const Brand = ({ d }: { d: string }) => <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={d} /></svg>
const Source = ({ id, mono }: { id: string; mono: string }) => <i className="tile">{id === "google" ? <Brand d={siGoogleads.path} /> : id === "meta" ? <Brand d={siMeta.path} /> : id === "linkedin" ? mono : <Icon n={id === "organic" ? "search" : "calendar"} size={17} />}</i>

const WHY: [string, string][] = [
  ["LinkedIn sent 28 of 30 days.", "Divide that by a full month of leads and the cost looks too low."],
  ["You pick how to fill the gap.", "The rule is written next to the number."],
  ["The published number says provisional.", "Nobody reads an estimate as final."],
]
const RULE_NOTE: Record<Rule, string> = { wait: "no number yet", est: "LinkedIn's usual daily spend", last: "October's cost per SQL", ex: "no LinkedIn spend or leads" }

function Chart({ s }: { s: State }) {
  const data = daily(s.seg, s.late, s.rule)
  const max = Math.max(...daily(s.seg, false, "wait").map((d) => d.google + d.meta + d.linkedin)) * 1.04
  const [pt, setPt] = useState<number | null>(null)
  const d = pt == null ? null : data[pt]
  const h = (v: number) => ({ height: `${(v / max) * 100}%` })
  const gap = { wait: "29 and 30 Nov missing", est: "29 and 30 Nov estimated", last: "29 and 30 Nov at October's rate", ex: "LinkedIn left out" }[s.rule]
  return (
    <section className="chart" aria-label="Daily paid spend in November">
      <p className="read"><b>{d ? `${d.day} November` : "Daily paid spend"}</b>{d ? <span>LinkedIn {d.missing && s.rule === "wait" ? "no data" : s.late && s.rule === "ex" ? "left out" : `${d.missing ? "≈ " : ""}${fmt(d.linkedin)}`} · Google {fmt(d.google)} · Meta {fmt(d.meta)} PLN</span> : s.late && <span className="warn">{gap}</span>}</p>
      <div className="days" onMouseLeave={() => setPt(null)}>
        {data.map((x, i) => (
          <button key={x.day} type="button" data-day={x.day} className={`${x.missing ? `gap ${s.rule}` : ""}${pt === i ? " on" : ""}`} aria-label={`${x.day} November`} onMouseEnter={() => setPt(i)} onFocus={() => setPt(i)} onClick={() => setPt(i)}>
            <motion.i className="m" initial={false} animate={h(x.meta)} transition={ease} /><motion.i className="g" initial={false} animate={h(x.google)} transition={ease} /><motion.i className="l" initial={false} animate={h(x.linkedin)} transition={ease} />
          </button>
        ))}
      </div>
      <p className="axis"><span>1 Nov</span><span className="key"><i className="l" />LinkedIn<i className="g" />Google<i className="m" />Meta</span><span>30 Nov</span></p>
    </section>
  )
}

function Channels({ s, pick }: { s: State; pick: (id: string) => void }) {
  const c = compute(s.seg, s.late, s.rule)
  return (
    <div className="chans">
      <div className="tr th" aria-hidden="true"><span>Channel</span><span>Spend</span><span>SQL</span><span>Cost per SQL</span></div>
      {c.rows.map((r) => (
        <button key={r.c.id} type="button" className={`tr${r.off ? " off" : ""}`} data-row={r.c.id} aria-pressed={s.row === r.c.id} onClick={() => pick(r.c.id)}>
          <span className="ch"><Source id={r.c.id} mono={r.c.mono} /><span><b>{r.c.name}</b><small className={r.late ? "warn" : ""}>{r.c.id === "linkedin" && !s.late ? "just landed" : FEEDS[r.c.id].state}</small></span></span>
          <span data-l="Spend">{r.off ? "left out" : r.spend == null ? "no cost" : `${r.approx}${fmt(r.spend)}`}</span>
          <span data-l="SQL">{r.sql}</span>
          <span data-l="Cost per SQL" className={r.late && r.cpl == null && !r.off ? "warn" : ""}>{r.cpl == null ? (r.late && !r.off ? "pending" : "none") : `${r.approx}${fmt(r.cpl)}`}</span>
        </button>
      ))}
    </div>
  )
}

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const [view, setView] = useState<"Report" | "Channels">("Report")
  const c = compute(s.seg, s.late, s.rule)
  const p = s.published
  const outdated = !!p && (p.seg !== s.seg || p.status !== c.status || p.note !== c.note)
  const live = !!p && !outdated
  const shown = p ?? { ...c, seg: s.seg }
  const row = c.rows.find((r) => r.c.id === s.row)!
  const feed = FEEDS[s.row]
  const li = s.row === "linkedin"
  const segment = SEGMENTS.find((x) => x[0] === shown.seg)![1]
  const reset = () => { send({ type: "reset" }); setView("Report") }
  const r = (v: number | null, approx: string) => (v == null ? "none" : `${approx}${fmt(v)} PLN`)
  const choose = (v: Rule) => send({ type: "rule", v })

  const log = [...s.mine, ...FEEDS.linkedin.log].slice(0, 4).reverse()
  const items: Event[] = [
    ...log.map((g): Event => ({ key: g.t + g.x, t: g.t, x: g.x, icon: /published/.test(g.x) ? "check" : /chose|withdrew/.test(g.x) ? "pen" : /rejected/.test(g.x) ? "x" : /pending|missing/.test(g.x) ? "clock" : "sync" as IconName })),
    live ? { key: "final", icon: "flag", next: true, x: <><b>Final report</b>when LinkedIn lands</> } : { key: "pub", icon: "file", next: true, on: true, x: <><b>Report</b>{c.cpl == null ? "waits for your rule" : "ready to publish"}</> },
  ]

  return (
    <Frame name="Performance hub" mark={<Mark n="chart" />} title={["One feed is late.", "The report says so."]} steps={["Gap", "Rule", "Publish"]} step={s.step} onStep={(n) => { send({ type: "step", n }); setView("Report") }} why={WHY[s.step - 1]} tabs={["Report", "Channels"] as const} view={view} onView={setView} onReset={reset}>
      <div className="body">
        <section className="scene">
          <header>
            <div data-kpi="cpl"><Big label="Cost per SQL, November" unit={c.cpl == null ? null : s.seg === "all" && !(s.late && s.rule === "ex") ? `PLN, October ${OCTOBER}` : "PLN"}>{c.cpl == null ? <span className="none">Pending</span> : <>{c.approx}<N v={Math.round(c.cpl)} /></>}</Big></div>
            <div className="side col">
              <Seg id="seg" label="Segment" value={s.seg} options={SEGMENTS.map(([v, t]) => [v, v === "all" ? "All" : t] as const)} onChange={(v) => send({ type: "seg", v })} />
              <dl>
                <div data-kpi="spend"><dt>Spend</dt><dd>{c.approx}<N v={c.spend} /> PLN</dd></div>
                <div data-kpi="sql"><dt>SQL</dt><dd><N v={c.sql} /></dd></div>
                <div data-kpi="status"><dt>Report</dt><dd className={c.status === "Waiting" ? "warn" : ""}>{c.status}</dd></div>
              </dl>
            </div>
          </header>
          {view === "Report" ? <Chart s={s} /> : <Channels s={s} pick={(id) => send({ type: "row", id })} />}
        </section>

        {view === "Report" ? (
          <aside className="card">
            <h3><i className="tile">in</i><span><b>LinkedIn Ads</b>{s.late ? "28 of 30 days" : "30 of 30 days"}</span><em className={`tag${s.late ? " hot" : ""}`}>{s.late ? "2 days late" : "Final"}</em></h3>
            <p className="line">{s.late ? "What should the report show for 29 and 30 November?" : "All five sources are in. The number is final."}</p>
            {s.late && (
              <div className="rules" role="radiogroup" aria-label="Rule for the missing days" data-seg="rule" onKeyDown={(e) => {
                if (!e.key.startsWith("Arrow")) return
                e.preventDefault()
                const i = RULES.findIndex(([v]) => v === s.rule), next = RULES[(i + (/Right|Down/.test(e.key) ? 1 : -1) + RULES.length) % RULES.length][0]
                choose(next)
                ;(e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement).focus()
              }}>
                {RULES.map(([v, t]) => {
                  const r = compute(s.seg, true, v)
                  return <button key={v} type="button" role="radio" aria-checked={s.rule === v} tabIndex={s.rule === v ? 0 : -1} data-v={v} onClick={() => choose(v)}><i /><span><b>{t}</b>{RULE_NOTE[v]}</span><em>{r.cpl == null ? "none" : `${r.approx}${fmt(r.cpl)}`}</em></button>
                })}
              </div>
            )}
            <div className="reads">
              <p className="cap">{p ? `Published at ${p.t}` : "The report will say"}</p>
              <p><b>{shown.cpl == null ? "Cost per SQL pending." : `${shown.approx}${fmt(shown.cpl)} PLN, ${shown.status.toLowerCase()}.`}</b> {segment}. {shown.note}</p>
            </div>
            <div className="actions" aria-live="polite">
              {outdated && <p className="warn">The published report still shows the old number.</p>}
              {live ? <Done title={`Published as ${p!.status.toLowerCase()}`} by={`by you at ${p!.t}`} undo={() => send({ type: "undo" })} /> : (
                <div className={p ? "pair" : "whole"}>{p && <button type="button" className="btn" data-undo onClick={() => send({ type: "undo" })}>Undo</button>}<button type="button" className="btn primary wide" data-publish disabled={c.cpl == null} onClick={() => send({ type: "publish" })}>{c.cpl == null ? "Choose a rule first" : `Publish as ${c.status.toLowerCase()}`}</button></div>
              )}
              <Toggle id="late" on={s.late} onChange={(on) => send({ type: "late", on })}>LinkedIn is late</Toggle>
            </div>
          </aside>
        ) : (
          <aside className="card">
            <h3><Source id={row.c.id} mono={row.c.mono} /><span><b>{row.c.name}</b>{feed.owner.split(" · ")[0]}</span><em className={`tag${row.late ? " hot" : ""}`}>{row.late ? "2 days late" : "Complete"}</em></h3>
            <p className="line">{row.late ? "Days 29 and 30 are still missing." : row.c.id === "events" ? "Events have no export." : "Every day of November is in."}</p>
            {row.c.id !== "events" && <><div className="strip30" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <i key={i} className={row.late && i > 27 ? "no" : ""} />)}</div><p className="axis"><span>1 Nov</span><span>30 Nov</span></p></>}
            <ul className="feed">{feed.log.filter(() => !li || s.late).map((g) => <li key={g.t}><time>{g.t}</time>{g.x}</li>)}{li && !s.late && <li><time>now</time>Export complete, 30 of 30 days.</li>}</ul>
            <Diff sums rows={[["Spend", null, r(row.spend, row.approx)], ["SQL", null, `${row.sql}`], ["Cost per SQL", null, row.cpl == null ? (row.late && !row.off ? "pending" : "none") : r(row.cpl, row.approx)]]} />
            <div className="actions">{li && s.late ? <><span><b>2 hours</b>late before the owner gets an alert</span><button type="button" className="btn" onClick={() => setView("Report")}>Choose a rule</button></> : <span><b>{feed.state === "2 days late" ? "just landed" : feed.state}</b>last update</span>}</div>
          </aside>
        )}

        <Timeline title="LinkedIn feed, 1 December" items={items} />
      </div>
    </Frame>
  )
}

mount("hub", "hub", [stageCss, css], App)
