import { LayoutGroup, motion, useDragControls } from "motion/react"
import { useReducer, useState } from "react"
import { COLUMNS, DATES, HEAD, OWNERS, canUndo, csv, dueNow, initial, reduce, rows, visible, type Action, type Card, type Column, type State } from "./model"
import { Pick, Toggle } from "@/shared/controls"
import { mount, useDemoRoot } from "@/shared/embed"
import { Big, Diff, Done, Frame, Mark, N, Timeline, type Event } from "@/shared/Frame"
import { Icon } from "@/shared/icons"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const initials = (s: string) => s.split(" ").map((w) => w[0]).join("").toUpperCase()
const when = (c: Card) => (c.status === "Done" ? "Done" : `Due ${c.due.toLowerCase()}`)
type Send = (a: Action) => void

const columnAt = (root: ShadowRoot, x: number, y: number) => (root.elementsFromPoint(x, y).find((e) => e.hasAttribute("data-col"))?.getAttribute("data-col") ?? null) as Column | null

function Task({ c, on, dim, pick, send, over }: { c: Card; on: boolean; dim: boolean; pick: () => void; send: Send; over: (col: Column | null) => void }) {
  const drag = useDragControls()
  const { root } = useDemoRoot()
  const [held, setHeld] = useState(false)
  return (
    <motion.li layout="position" layoutId={c.id} className={`task${on ? " on" : ""}${dim ? " dim" : ""}${held ? " held" : ""}`} data-card={c.id}
      drag dragControls={drag} dragListener={false} dragSnapToOrigin
      onDragStart={() => setHeld(true)}
      onDrag={(e) => { const p = e as PointerEvent; over(columnAt(root, p.clientX, p.clientY)) }}
      onDragEnd={(e) => { const p = e as PointerEvent; const to = columnAt(root, p.clientX, p.clientY); setHeld(false); over(null); if (to) send({ type: "move", id: c.id, to }) }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
      <button type="button" className="open" aria-pressed={on} onClick={pick}><small className={dueNow(c) ? "warn" : ""}>{when(c)}</small><b>{c.title}</b><span>{c.owner}</span></button>
      <span className="grip" aria-hidden="true" title="Drag to another column" onPointerDown={(e) => { e.preventDefault(); drag.start(e) }}><Icon n="grip" size={16} /></span>
      <Pick className="status" label={`Status of ${c.title}`} value={c.status} options={COLUMNS} onChange={(to) => send({ type: "move", id: c.id, to })} />
    </motion.li>
  )
}

const WHY: [string, string][] = [
  ["Two tasks are due today.", "Each one has an owner you can ask."],
  ["A move is saved with the time.", "The owner and the date stay on the card."],
  ["The export has the same six columns every time.", "The weekly report keeps working."],
]

function Sheet({ s }: { s: State }) {
  return (
    <div className="sheet" role="table" aria-label="Rows for reporting">
      <div className="gr head" role="row">{HEAD.map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
      {rows(s.cards).map((r, i) => <div key={r[0]} className={`gr${s.last === s.cards[i].id ? " on" : ""}`} role="row">{r.map((v, j) => <span key={j} role="cell" data-h={HEAD[j]}>{v.replace("2026-12-04 ", "") || "not yet"}</span>)}</div>)}
    </div>
  )
}

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const [view, setView] = useState<"Board" | "Export">("Board")
  const [sel, setSel] = useState("call")
  const [target, setTarget] = useState<Column | null>(null)
  const act: Send = (a) => { send(a); if (a.type === "move") setSel(a.id) }
  const lit = visible(s)
  const due = s.cards.filter(dueNow)
  const c = s.cards.find((x) => x.id === sel)!
  const back = s.log.find((g) => g.undo?.id === c.id && canUndo(s, g))
  const next = due.find((x) => x.id !== c.id)
  const stale = !!s.exported && s.exported.csv !== csv(s.cards)
  const fresh = !!s.exported && !stale
  const step = (n: number) => { send({ type: "step", n }); setSel("call"); setView(n === 3 ? "Export" : "Board") }

  const log = s.log.slice(0, 3).reverse()
  const items: Event[] = [
    ...log.map((g): Event => ({ key: `${g.n}`, t: g.t, icon: /^Exported/.test(g.x) ? "table" : /^Undone/.test(g.x) ? "undo" : g.undo ? "check" : "kanban", x: g.x.replace(/\. .* still owns it\.$/, ".").replace("→", "to"), undo: canUndo(s, g) ? { id: g.undo!.id, run: () => { send({ type: "undo", n: g.n }); setSel(g.undo!.id) } } : undefined })),
    ...due.map((x): Event => ({ key: x.id, icon: "bell", next: true, on: x.id === sel && view === "Board", x: <><b>{x.title}</b>{x.owner}, today</>, open: () => { setSel(x.id); setView("Board") } })),
    ...(fresh ? [] : [{ key: "exp", icon: "table", next: true, on: view === "Export", x: <><b>Export</b>{s.exported ? "older than the board" : "not yet today"}</>, open: () => setView("Export") } as Event]),
  ].slice(0, 5)

  return (
    <Frame name="Task board" mark={<Mark n="kanban" />} title={["Every action item", "has a name on it."]} steps={["Due", "Move", "Export"]} step={s.step} onStep={step} why={WHY[s.step - 1]} tabs={["Board", "Export"] as const} view={view} onView={setView} onReset={() => { send({ type: "reset" }); setSel("call"); setView("Board") }}>
      <div className="body">
        <section className="scene">
          <header>
            <Big label="Due today, Friday 4 December" unit={`of ${s.cards.length} tasks`}><N v={due.length} /></Big>
            {view === "Board" && (
              <div className="side col">
                <div className="owners" role="group" aria-label="Show one owner">{OWNERS.map((o) => <button key={o} type="button" data-owner={o} title={o} aria-label={o} aria-pressed={s.owner === o} onClick={() => send({ type: "owner", name: o })}>{initials(o)}</button>)}</div>
                <Toggle id="today" on={s.today} onChange={(on) => send({ type: "today", on })}>Only due today</Toggle>
              </div>
            )}
          </header>
          {view === "Board" ? (
            <LayoutGroup>
              <div className="columns">
                {COLUMNS.map((col) => {
                  const list = s.cards.filter((x) => x.status === col)
                  return (
                    <section key={col} className={`column${target === col ? " target" : ""}`} data-col={col} aria-label={col}>
                      <h3>{col} <span>{list.length}</span></h3>
                      <ul>{list.map((x) => <Task key={x.id} c={x} on={x.id === sel} dim={!lit.includes(x)} pick={() => setSel(x.id)} send={act} over={setTarget} />)}</ul>
                    </section>
                  )
                })}
              </div>
            </LayoutGroup>
          ) : <Sheet s={s} />}
        </section>

        {view === "Board" ? (
          <aside className="card">
            <h3><i className="tile">{initials(c.owner)}</i><span><b>{c.owner}</b>{c.key}</span><em className={`tag${dueNow(c) ? " hot" : ""}`}>{when(c)}</em></h3>
            <p className="line">{c.title}</p>
            <Diff sums rows={[["Agreed in", null, c.from], ["Due", null, DATES[c.due]], ["Status", null, c.status], ["Last change", null, c.touched ? `today, ${c.touched}` : "none yet"]]} />
            <p className="line-out"><span className="cap">Its row in the export</span>{[c.key, c.owner, DATES[c.due], c.status].join(", ")}</p>
            <div className="actions" aria-live="polite">
              {c.status === "Done" ? (
                <>{back ? <Done title="Marked done" by={`by you at ${back.t}`} undo={() => send({ type: "undo", n: back.n })} id={c.id} /> : <span><b>Done</b>before today</span>}
                  {next && <button type="button" className="btn wide" onClick={() => setSel(next.id)}>Next: {next.title}</button>}</>
              ) : (
                <div className="pair"><button type="button" className="btn" disabled={c.status === "In progress"} onClick={() => act({ type: "move", id: c.id, to: "In progress" })}>{c.status === "In progress" ? "Started" : "Start"}</button><button type="button" className="btn primary" data-done onClick={() => act({ type: "move", id: c.id, to: "Done" })}>Mark done</button></div>
              )}
            </div>
          </aside>
        ) : (
          <aside className="card">
            <h3><i className="tile"><Icon n="table" size={18} /></i><span><b>tasks.csv</b>for the weekly report</span><em className={`tag${stale ? " hot" : ""}`}>{stale ? "Out of date" : fresh ? "Exported" : "Not exported"}</em></h3>
            <p className="line">{stale ? "The board changed after the last export." : "Five rows, six columns. Same as last week."}</p>
            <Diff sums rows={[["Rows", null, `${s.cards.length}`], ["Columns", null, `${HEAD.length}`], ["Last export", null, s.exported ? `today, ${s.exported.t}` : "none today"]]} />
            <p className="line-out"><span className="cap">Columns, in this order</span>{HEAD.join(", ")}</p>
            <div className="actions" aria-live="polite">{fresh ? <Done title="Rows exported" by={`by you at ${s.exported!.t}`} /> : <button type="button" className="btn primary wide" data-export onClick={() => send({ type: "export" })}>{s.exported ? "Export again" : "Export rows"}</button>}</div>
          </aside>
        )}

        <Timeline title="Today" items={items} />
      </div>
    </Frame>
  )
}

mount("board", "board", [stageCss, css], App)
