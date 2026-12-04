import NumberFlow from "@number-flow/react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { Fragment, useReducer } from "react"
import { BorderBeam } from "@/magicui/border-beam"
import { Bar, Stage } from "@/shared/Stage"
import { ANSWERS, METRICS, QUESTIONS, count, initial, reduce, rowCount, total, word, type Action, type Run, type State, type Verdict } from "./model"
import { mount, useDemoRoot } from "@/shared/embed"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const I = ({ d, size = 16 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const ICON = {
  scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8",
  lock: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3",
  check: "M4 12l5 5L20 6",
  cross: "M7 7l10 10M17 7L7 17",
  spark: "M12 3l2 6 6 3-6 2-2 7-2-7-6-2 6-3z",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  arrow: "M5 12h14M13 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
}
type Send = (a: Action) => void

const Mini = ({ r }: { r: Run }) => (
  <span className="mini" aria-hidden="true">{r.v.flatMap((row, i) => row.map((v, j) => <i key={`${i}${j}`} className={v === 1 ? "y" : v === 0 ? "n" : "u"} />))}</span>
)

function Rail({ s, send }: { s: State; send: Send }) {
  const ids = s.runs.map((_, i) => i + 1)
  return (
    <div className="rail" role="radiogroup" aria-label="Run" onKeyDown={(e) => {
      if (!e.key.startsWith("Arrow")) return
      e.preventDefault()
      const all: (number | "c")[] = [...ids, "c"]
      const next = all[(all.indexOf(s.view) + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length]
      send({ type: "view", view: next })
      ;(e.currentTarget.querySelector(`[data-run="${next}"]`) as HTMLElement).focus()
    }}>
      {s.runs.map((r, i) => {
        const n = i + 1
        const on = s.view === n || (s.view === "c" && n < 3)
        return (
          <Fragment key={n}>
            {n > 1 && <span className={`join${n === 2 || s.change ? " has" : ""}`} aria-hidden="true"><em>{n === 2 ? "1 page change" : s.change ? "1 change noted" : "no change noted"}</em></span>}
            <motion.button type="button" role="radio" aria-checked={s.view === n} tabIndex={s.view === n ? 0 : -1} data-run={n} className={`node${on ? " on" : ""}`} onClick={() => send({ type: "view", view: n })} initial={n === 3 ? { scale: 0.5, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }}>
              <Mini r={r} />
              <span><b>Run {n}</b><small>{r.date || (r.v.flat().some((x) => x != null) ? "scoring" : "not run yet")}</small></span>
              <strong><NumberFlow value={total(r)} /><small>/9</small></strong>
              {s.view === n && <BorderBeam size={60} duration={4} borderWidth={2} colorFrom="#0E7C74" colorTo="#8FE3D9" />}
            </motion.button>
          </Fragment>
        )
      })}
      {s.runs.length < 3 && <><span className="join" aria-hidden="true" /><button type="button" className="node add" data-add onClick={() => send({ type: "add" })}><I d={ICON.plus} />Add run</button></>}
      <button type="button" role="radio" aria-checked={s.view === "c"} tabIndex={s.view === "c" ? 0 : -1} data-run="c" className="cmpbtn" onClick={() => send({ type: "view", view: "c" })}>Compare 1 <I d={ICON.arrow} size={14} /> 2</button>
    </div>
  )
}

function Ring({ values, now, delta }: { values: Verdict[]; now: number; delta: number }) {
  return (
    <div className="donut">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        {values.map((v, i) => <circle key={i} cx="40" cy="40" r="33" pathLength="360" strokeDasharray={v == null ? "3 7 3 7 3 7 3 7 3 7 3 7 3 7 3 7 3 7 3 7 3 7 3 247" : "108 252"} transform={`rotate(${-84 + i * 120} 40 40)`} className={v === 1 ? "y" : v === 0 ? "n" : "u"} />)}
      </svg>
      <b><NumberFlow value={now} /><small>/3</small></b>
      <AnimatePresence>{delta !== 0 && <motion.em key={delta} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className={delta > 0 ? "up" : "down"}>{delta > 0 ? "+" : ""}{delta}</motion.em>}</AnimatePresence>
    </div>
  )
}

const Face = ({ v }: { v: Verdict }) => <>{v != null && <I d={v ? ICON.check : ICON.cross} size={15} />}{word(v)}</>

function Matrix({ s, send }: { s: State; send: Send }) {
  const c = s.view === "c"
  const n = c ? 2 : (s.view as number)
  const run = s.runs[n - 1]
  const prev = n > 1 ? s.runs[n - 2] : null
  // a delta only means something once every verdict it counts is set
  const full = (j: number) => run.v.every((r) => r[j] != null)
  return (
    <section className="matrix" aria-label="Verdicts">
      <div className="row head">
        <p className="cap">{c ? "Run 1 against run 2" : prev && [0, 1, 2].every(full) ? `Run ${n}, change since run ${n - 1}` : `Run ${n}`}</p>
        {METRICS.map((m, j) => <div key={m} data-ring={j}><Ring values={run.v.map((r) => r[j])} now={count(run, j)} delta={prev && full(j) ? count(run, j) - count(prev, j) : 0} /><span>{m}</span></div>)}
      </div>
      {QUESTIONS.map(([tag, q], i) => (
        <div key={tag} className={`row${s.q === i ? " sel" : ""}`}>
          <button type="button" className="question" data-q={i} aria-pressed={s.q === i} onClick={() => send({ type: "q", i })}>
            {s.q === i && <motion.i layoutId="qsel" />}
            <em>{tag}</em><span>{q}</span>
          </button>
          {METRICS.map((m, j) => {
            const v = run.v[i][j]
            if (c) {
              const a = s.runs[0].v[i][j], kind = a !== 1 && v === 1 ? "up" : a === 1 && v !== 1 ? "down" : ""
              return (
                <div key={m} className="cell"><small>{m}</small>
                  <div className={`pair ${kind}`}><span className={a === 1 ? "y" : "n"}><Face v={a} /></span><I d={ICON.arrow} size={13} /><span className={v === 1 ? "y" : "n"}><Face v={v} /></span></div>
                </div>
              )
            }
            return (
              <div key={m} className="cell"><small>{m}</small>
                <motion.button key={`${n}-${v}`} type="button" whileTap={{ scale: 0.92 }} initial={{ rotateX: 70 }} animate={{ rotateX: 0 }} className={`v ${v === 1 ? "y" : v === 0 ? "n" : "u"}`} data-cell={`${i}-${j}`} aria-label={`${m} for question ${i + 1}: ${v == null ? "not set" : word(v)}`} onClick={() => send({ type: "cell", q: i, m: j })}><Face v={v} /></motion.button>
              </div>
            )
          })}
        </div>
      ))}
      <ul className="conditions" aria-label="Conditions, the same in every run">
        {["wording frozen", "one answer engine", "EN-GB", "signed out"].map((t) => <li key={t}><I d={ICON.lock} size={13} />{t}</li>)}
      </ul>
    </section>
  )
}

function Saved({ s, n, old }: { s: State; n: number; old?: boolean }) {
  const a = ANSWERS[n]?.[s.q]
  const run = s.runs[n - 1]
  if (!a) return <div className="answer empty"><p>Nothing saved yet. Run the same question, keep the answer, then set the three verdicts.</p></div>
  const odd = METRICS.filter((_, j) => run.v[s.q][j] !== a.reads[j])
  let k = 0
  return (
    <div className={`answer${old ? " old" : ""}`}>
      <header><i><I d={ICON.spark} size={14} /></i><b>Answer engine</b><time>run {n} · saved {run.date}, {run.time}</time></header>
      <p className="text">{a.text.map((part, i) => {
        const marked = Array.isArray(part)
        return (marked ? part : part.split(/(?<= )/)).map((w, j) => {
          const d = old ? 0 : k++ * 0.025
          return <motion.span key={`${n}-${s.q}-${i}-${j}`} className={marked ? "hit" : ""} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d }}>{w}</motion.span>
        })
      })}</p>
      {a.src
        ? <motion.div key={a.src} className="source" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: old ? 0 : 0.35 }}><i>F</i><span><small>Source 1</small><b>{a.src}</b></span><I d={ICON.link} /></motion.div>
        : <div className="source none"><I d={ICON.link} /><span>{a.note}</span></div>}
      {!old && odd.length > 0 && <p className="odd">Your verdict differs from the saved text on: {odd.join(", ").toLowerCase()}. Worth a second reader.</p>}
    </div>
  )
}

function Other({ s, send, m }: { s: State; send: Send; m: number }) {
  return (
    <button type="button" className="other" data-other={m} onClick={() => send({ type: "view", view: m })}>
      <span><b>Same question in run {m}</b><em>{rowCount(s.runs[m - 1], s.q)} of 3 <I d={ICON.arrow} size={13} /></em></span>
      <q>{ANSWERS[m][s.q].text.flat().join("")}</q>
    </button>
  )
}

function Pane({ s, send }: { s: State; send: Send }) {
  const c = s.view === "c"
  const n = c ? 2 : (s.view as number)
  const same = ANSWERS[1][s.q] === ANSWERS[2][s.q]
  return (
    <section className="pane" aria-label="Saved answer" aria-live="polite">
      <p className="cap">{c ? "Saved answers, side by side" : "The raw answer, as saved"}</p>
      <motion.div key={s.q} className="ask" initial={{ x: 14, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>{QUESTIONS[s.q][1]}</motion.div>
      {c && (same ? <p className="same">Run 2 saved the same answer as run 1.</p> : <Saved s={s} n={1} old />)}
      <Saved s={s} n={n} />
      {!c && <Other s={s} send={send} m={n === 1 ? 2 : n - 1} />}
    </section>
  )
}

const Page = ({ after }: { after: boolean }) => (
  <figure className={`page${after ? " after" : ""}`}>
    <figcaption><span className="dots3"><i /><i /><i /></span>fernwood.example/pricing<b>{after ? "after" : "before"}</b></figcaption>
    <div>
      <strong>Pricing</strong>
      {after && <motion.p className="price" initial={{ y: 52 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.15 }}>Fernwood costs €12 per seat per month, or €10 billed yearly.</motion.p>}
      <s style={{ width: "92%" }} /><s style={{ width: "78%" }} /><s style={{ width: "86%" }} />
      {!after && <><s style={{ width: "40%" }} /><p className="price buried">…see the plan table for €12 per seat.</p></>}
      {after && <s style={{ width: "58%" }} />}
    </div>
  </figure>
)

function Change({ s, send }: { s: State; send: Send }) {
  const view = s.view === "c" ? 2 : s.view
  return (
    <section className="change" id="change">
      <div className="words">
        <p className="cap">{view === 1 ? "Baseline" : `The one change before run ${view}`}</p>
        {view === 1 && <h2>No page was changed before this run.</h2>}
        {view === 2 && <><h2>The pricing page now states the per-seat price in its first paragraph.</h2>
          <p className="effect">Pricing question <b>{rowCount(s.runs[0], 2)} of 3</b><I d={ICON.arrow} /><b className="now"><NumberFlow value={rowCount(s.runs[1], 2)} /> of 3</b></p></>}
        {view === 3 && <textarea aria-label="The change before run 3" placeholder="Write the one change here before you run again." value={s.change} onChange={(e) => send({ type: "change", value: e.target.value })} />}
      </div>
      <div className="pages">
        {view === 1 && <Page after={false} />}
        {view === 2 && <><Page after={false} /><I d={ICON.arrow} size={22} /><Page after /></>}
        {view === 3 && <><Page after /><I d={ICON.arrow} size={22} /><div className="next">{s.change || "next change"}</div></>}
      </div>
    </section>
  )
}

const NOTES: [string, string][] = [
  ["The wording is frozen.", "Three buyer intents: compare, how to, pricing."],
  ["The raw answer stays.", "A verdict can be checked against the text it came from."],
  ["One change between runs,", "written down, so a difference has a likely cause."],
]

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  return (
    <MotionConfig reducedMotion="user">
      <Stage title="Same questions, same conditions," mark="every run."
        below={<ol className="notes">{NOTES.map(([b, t], i) => <li key={b}><i>{i + 1}</i><p><b>{b}</b> {t}</p></li>)}</ol>}>
        <div className="win">
          <Bar name="Visibility scan" icon={<I d={ICON.scan} size={15} />} onReset={() => send({ type: "reset" })}><span className="hint">Click a verdict to change it</span></Bar>
          <Rail s={s} send={send} />
          <div className="main"><Matrix s={s} send={send} /><Pane s={s} send={send} /></div>
          <Change s={s} send={send} />
        </div>
      </Stage>
    </MotionConfig>
  )
}

mount("search", "b search", [stageCss, css], App)
