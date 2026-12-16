import { useReducer, useState } from "react"
import { ANSWERS, METRICS, QUESTIONS, count, initial, reduce, rowCount, total, word, type State, type Verdict, type View } from "./model"
import { mount } from "@/shared/embed"
import { Big, Frame, Mark, N, Seg, Timeline } from "@/shared/Frame"
import { Icon } from "@/shared/icons"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const Face = ({ v }: { v: Verdict }) => <>{v != null && <Icon n={v ? "check" : "x"} size={14} w={2} />}{word(v)}</>
const signed = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n)}`

const WHY: Record<string, [string, string]> = {
  1: ["Three questions a buyer asks, worded once and frozen.", "Three checks on every answer."],
  2: ["One page changed between the two runs.", "So a better answer has a likely cause."],
  3: ["Write the change down before you run again.", "Change two things and you will not know which one worked."],
  c: ["The whole gain sits in one question.", "The other two answers did not move."],
}

function Answer({ s, n, old }: { s: State; n: number; old?: boolean }) {
  const a = ANSWERS[n][s.q], run = s.runs[n - 1]
  const odd = METRICS.filter((_, j) => run.v[s.q][j] !== a.reads[j])
  return (
    <div className={`answer${old ? " old" : ""}`}>
      <p className="cap">Run {n}, saved {run.date} at {run.time}</p>
      <p className="text">{a.text.map((p, i) => (Array.isArray(p) ? <mark key={i}>{p[0]}</mark> : p))}</p>
      <p className={`source${a.src ? "" : " none"}`}><Icon n="link" size={15} />{a.src ?? a.note}</p>
      {!old && odd.length > 0 && <p className="warn">Your check differs from the saved text: {odd.join(", ").toLowerCase()}.</p>}
    </div>
  )
}

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const [page, setPage] = useState(false) // the card shows the page change instead of the answer
  const c = s.view === "c"
  const n = c ? 2 : (s.view as number)
  const run = s.runs[n - 1], prev = n > 1 ? s.runs[n - 2] : null
  const all = run.v.flat().every((v) => v != null)
  const full = (j: number) => run.v.every((r) => r[j] != null)
  const go = (view: View) => { send({ type: "view", view }); setPage(false) }
  const other = n === 1 ? 2 : n - 1
  const same = ANSWERS[1][s.q] === ANSWERS[2][s.q]
  const options: (readonly [string, string])[] = [...s.runs.map((_, i) => [`${i + 1}`, `Run ${i + 1}`] as const), ["c", "Compare"]]

  return (
    <Frame name="Visibility scan" mark={<Mark n="scan" />} title={["Same questions,", "same conditions, every run."]} label={c ? "Run 1 and run 2" : `Run ${n}`} why={WHY[s.view]} onReset={() => { send({ type: "reset" }); setPage(false) }}>
      <div className="body">
        <section className="scene">
          <header>
            <Big label={`Checks passed, run ${n}`} unit={<>of 9{prev && all && <> · {total(run) === total(prev) ? "no change" : `${signed(total(run) - total(prev))} since run ${n - 1}`}</>}</>}><N v={total(run)} /></Big>
            <div className="side"><Seg id="run" label="Run" value={`${s.view}`} options={options} onChange={(v) => go(v === "c" ? "c" : +v)} /></div>
          </header>
          <div className="matrix">
            <div className="row head"><span />{METRICS.map((m, j) => <span key={m}>{m}<em><b>{count(run, j)}/3</b>{prev && full(j) && count(run, j) !== count(prev, j) && ` ${signed(count(run, j) - count(prev, j))}`}</em></span>)}</div>
            {QUESTIONS.map(([tag, q], i) => (
              <div key={tag} className={`row${s.q === i ? " sel" : ""}`}>
                <button type="button" className="question" data-q={i} aria-pressed={s.q === i} onClick={() => { send({ type: "q", i }); setPage(false) }}><b>{tag}</b>{q}</button>
                {METRICS.map((m, j) => {
                  const v = run.v[i][j], a = s.runs[0].v[i][j]
                  return c
                    ? <span key={m} className={`v both${a === v ? " flat" : ""}`}><small>{m}</small>{a === v ? <Face v={v} /> : <><s>{word(a)}</s><Icon n="arrow" size={13} /><b>{word(v)}</b></>}</span>
                    : <button key={m} type="button" className={`v ${v === 1 ? "y" : v === 0 ? "n" : "u"}`} data-cell={`${i}-${j}`} aria-label={`${m} for question ${i + 1}: ${v == null ? "not set" : word(v)}`} onClick={() => { send({ type: "cell", q: i, m: j }); setPage(false) }}><small>{m}</small><Face v={v} /></button>
                })}
              </div>
            ))}
          </div>
          <p className="cap held"><Icon n="lock" size={14} />Fixed in every run: wording, answer engine, EN-GB, signed out.{!c && " Click a check to change it."}</p>
        </section>

        <aside className="card" aria-live="polite">
          {page ? (
            <>
              <h3><i className="tile"><Icon n="file" size={18} /></i><span><b>Pricing page</b>fernwood.example/pricing</span></h3>
              <p className="line">The price moved to the first paragraph.</p>
              <div className="pages">
                <figure><figcaption>Before run 1</figcaption><s /><s /><s /><p>…see the plan table for €12 per seat.</p></figure>
                <figure className="after"><figcaption>Before run 2</figcaption><p>Fernwood costs €12 per seat per month, or €10 billed yearly.</p><s /><s /><s /></figure>
              </div>
              <div className="actions"><span><b>{rowCount(s.runs[0], 2)} to {rowCount(s.runs[1], 2)} of 3</b>on the pricing question</span><button type="button" className="btn" onClick={() => { send({ type: "q", i: 2 }); setPage(false) }}>See the answer</button></div>
            </>
          ) : (
            <>
              <h3><i className="tile"><Icon n={n === 3 ? "pen" : "sparkles"} size={18} /></i><span><b>{n === 3 ? "Next run" : "Saved answer"}</b>{n === 3 ? "not run yet" : QUESTIONS[s.q][0]}</span></h3>
              <p className="line">{n === 3 ? "What will you change first?" : QUESTIONS[s.q][1]}</p>
              {n === 3 ? (
                <><textarea className="field" aria-label="The change before run 3" placeholder="One change, for example: add a comparison table." value={s.change} onChange={(e) => send({ type: "change", value: e.target.value })} />
                  <p className="cap after-field">Then ask the same three questions, save the answers and set the checks.</p></>
              ) : c && !same ? <><Answer s={s} n={1} old /><Answer s={s} n={2} /></> : <Answer s={s} n={n} />}
              {c && same && <p className="cap same">Run 1 saved the same answer.</p>}
              {!c && n < 3 && <blockquote><span className="cap">Run {other} answered</span>{ANSWERS[other][s.q].text.flat().join("")}</blockquote>}
              {!c && <div className="actions"><span><b>{rowCount(s.runs[other - 1], s.q)} of 3</b>same question, run {other}</span><button type="button" className="btn" data-other={other} onClick={() => go(other)}>Open run {other}</button></div>}
            </>
          )}
        </aside>

        <Timeline title="Runs and changes" items={[
          { key: "r1", icon: "scan", t: s.runs[0].date, on: n === 1 && !page, x: <><b>Run 1</b>{total(s.runs[0])} of 9</>, open: () => go(1), data: { "data-run": 1 } },
          { key: "c1", icon: "file", t: "Nov", on: page, x: <><b>Page change</b>price in the first paragraph</>, open: () => { send({ type: "view", view: 2 }); setPage(true) }, data: { "data-change": 1 } },
          { key: "r2", icon: "scan", t: s.runs[1].date, on: n === 2 && !page, x: <><b>Run 2</b>{total(s.runs[1])} of 9</>, open: () => go(2), data: { "data-run": 2 } },
          { key: "c2", icon: "pen", next: true, x: <><b>Next change</b>{s.change || "not written yet"}</> },
          s.runs[2]
            ? { key: "r3", icon: "scan", next: true, on: n === 3, x: <><b>Run 3</b>{s.runs[2].v.flat().some((v) => v != null) ? `${total(s.runs[2])} of 9` : "not run yet"}</>, open: () => go(3), data: { "data-run": 3 } }
            : { key: "r3", icon: "plus", next: true, x: <><b>Add run 3</b>same questions</>, open: () => { send({ type: "add" }); setPage(false) }, data: { "data-add": "" } },
        ]} />
      </div>
    </Frame>
  )
}

mount("search", "search", [stageCss, css], App)
