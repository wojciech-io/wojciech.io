import NumberFlow from "@number-flow/react"
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useDragControls } from "motion/react"
import { Select, Switch } from "radix-ui"
import { useReducer, useState } from "react"
import { BorderBeam } from "@/magicui/border-beam"
import { Bar, Stage } from "@/shared/Stage"
import { COLUMNS, HEAD, OWNERS, canUndo, csv, dueNow, initial, reduce, rows, visible, type Action, type Card, type Column, type State } from "./model"
import { mount, useDemoRoot } from "@/shared/embed"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const I = ({ d, size = 16 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const ICON = { board: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z", bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", check: "M4 12l5 5L20 6", sheet: "M4 4h16v16H4zM4 10h16M4 15h16M10 4v16", clock: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18" }
const initials = (s: string) => s.split(" ").map((w) => w[0]).join("").toUpperCase()
type Send = (a: Action) => void

const columnAt = (root: ShadowRoot, x: number, y: number) => (root.elementsFromPoint(x, y).find((e) => e.hasAttribute("data-col"))?.getAttribute("data-col") ?? null) as Column | null

function Task({ c, last, send, over }: { c: Card; last: boolean; send: Send; over: (col: Column | null) => void }) {
  const drag = useDragControls()
  const { root, portal } = useDemoRoot()
  const [held, setHeld] = useState(false)
  const done = c.status === "Done"
  return (
    <motion.li layout layoutId={c.id} className={`task${dueNow(c) ? " due" : ""}${done ? " done" : ""}${held ? " held" : ""}`} data-card={c.id}
      drag dragControls={drag} dragListener={false} dragSnapToOrigin whileDrag={{ scale: 1.04, rotate: 1.5 }}
      onDragStart={() => setHeld(true)}
      onDrag={(e) => { const p = e as PointerEvent; over(columnAt(root, p.clientX, p.clientY)) }}
      onDragEnd={(e) => { const p = e as PointerEvent; const to = columnAt(root, p.clientX, p.clientY); setHeld(false); over(null); if (to) send({ type: "move", id: c.id, to }) }}
      initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
      <header>
        <span className="key">{c.key}</span>
        <span className="when">{dueNow(c) ? <><I d={ICON.bell} size={13} />Due today</> : done ? <><I d={ICON.check} size={13} />Done</> : <><I d={ICON.clock} size={13} />{c.due}</>}</span>
        <span className="grip" aria-hidden="true" title="Drag to another column" onPointerDown={(e) => { e.preventDefault(); drag.start(e) }}>⠿</span>
      </header>
      <h4>{c.title}</h4>
      <p>From: {c.from}</p>
      <footer>
        <span className="who"><i>{initials(c.owner)}</i>{c.owner}</span>
        <Select.Root value={c.status} onValueChange={(to) => send({ type: "move", id: c.id, to: to as Column })}>
          <Select.Trigger className="status" aria-label={`Status for ${c.title}`}><Select.Value /><Select.Icon>▾</Select.Icon></Select.Trigger>
          <Select.Portal container={portal}><Select.Content className="menu" position="popper" sideOffset={6} align="end"><Select.Viewport>
            {COLUMNS.map((o) => <Select.Item key={o} value={o} className="opt"><Select.ItemText>{o}</Select.ItemText><Select.ItemIndicator>✓</Select.ItemIndicator></Select.Item>)}
          </Select.Viewport></Select.Content></Select.Portal>
        </Select.Root>
      </footer>
      {last && <BorderBeam size={60} duration={4} borderWidth={2} colorFrom="#F472B6" colorTo="#FBCFE8" />}
    </motion.li>
  )
}

function Owners({ s, send }: { s: State; send: Send }) {
  return (
    <div className="owners" role="group" aria-label="Filter by owner">
      {OWNERS.map((name) => {
        const mine = s.cards.filter((c) => c.owner === name)
        const now = mine.filter(dueNow).length
        return (
          <button key={name} type="button" aria-pressed={s.owner === name} className={now ? "hot" : ""} data-owner={name} onClick={() => send({ type: "owner", name })}>
            <i>{initials(name)}{now > 0 && <b>{now}</b>}</i>
            <span><strong>{name}</strong><small>{now ? "due today" : mine.every((c) => c.status === "Done") ? "all done" : "on time"}</small></span>
          </button>
        )
      })}
    </div>
  )
}

function Sheet({ s, send }: { s: State; send: Send }) {
  const stale = !!s.exported && s.exported.csv !== csv(s.cards)
  return (
    <section className="panel sheet" aria-label="Export">
      <header><p className="cap"><I d={ICON.sheet} size={14} /> What reporting gets</p><button type="button" className="btn small primary" data-export disabled={!!s.exported && !stale} onClick={() => send({ type: "export" })}>{s.exported && !stale ? "Exported" : s.exported ? "Export again" : "Export rows"}</button></header>
      <div className="xls" role="table">
        <div className="gr head" role="row">{HEAD.map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
        {rows(s.cards).map((r, i) => (
          <motion.div key={`${r[0]}${r[4]}${r[5]}`} className={`gr${s.last === s.cards[i].id ? " changed" : ""}`} role="row" initial={{ opacity: 0.2 }} animate={{ opacity: 1 }}>
            {r.map((v, j) => <span key={j} role="cell" data-h={HEAD[j]}>{v || "–"}</span>)}
          </motion.div>
        ))}
      </div>
      <p className={`foot${stale ? " stale" : ""}`}>{s.exported ? (stale ? `The file exported at ${s.exported.t} is older than the board.` : `File exported ${s.exported.t}. Same six columns as before.`) : "Nothing exported yet. Six columns, the same every time."}</p>
    </section>
  )
}

const WHY = [
  "Every card has one owner and a date, so a stalled follow-up has a name on it.",
  "A move is written down with the time, and it can be taken back.",
  "Reporting keeps its columns, so the old routine keeps working.",
]

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const [target, setTarget] = useState<Column | null>(null)
  const shown = visible(s)
  const now = s.cards.filter(dueNow).length
  const tallest = Math.max(...COLUMNS.map((col) => shown.filter((c) => c.status === col).length))
  return (
    <MotionConfig reducedMotion="user">
      <Stage title="Every action item" mark="has a name on it." steps={["See what is due", "Move a card", "Export it"]} step={s.step} onStep={(n) => send({ type: "step", n })} why={WHY}>
        <div className="win">
          <Bar name="Task board" icon={<I d={ICON.board} size={15} />} onReset={() => send({ type: "reset" })}>
            <label className="sw"><Switch.Root className="track" checked={s.today} onCheckedChange={(on) => send({ type: "today", on })} data-sw="today"><Switch.Thumb className="thumb" /></Switch.Root>Due today <b><NumberFlow value={now} /></b></label>
          </Bar>
          <Owners s={s} send={send} />
          <p className="count" aria-live="polite">{shown.length} of {s.cards.length} tasks shown{s.owner ? ` · ${s.owner}` : ""}</p>
          <LayoutGroup>
            <div className="columns">
              {COLUMNS.map((col) => {
                const list = shown.filter((c) => c.status === col)
                return (
                  <section key={col} className={`column${target === col ? " target" : ""}`} data-col={col} aria-label={col}>
                    <header><h3>{col}</h3><b><NumberFlow value={list.length} /></b></header>
                    <ul>
                      <AnimatePresence initial={false}>{list.map((c) => <Task key={c.id} c={c} last={s.last === c.id} send={send} over={setTarget} />)}</AnimatePresence>
                      {!list.length ? <li className="none">No visible tasks.</li> : list.length < tallest && <li className="none">Drop a card here</li>}
                    </ul>
                  </section>
                )
              })}
            </div>
          </LayoutGroup>
          <div className="under">
            <section className="panel history" aria-label="History">
              <p className="cap">History</p>
              <ul>
                <AnimatePresence initial={false}>
                  {s.log.slice(0, 5).map((g) => (
                    <motion.li layout key={g.n} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={canUndo(s, g) ? "live" : ""}>
                      <time>{g.t}</time><span>{g.x}</span>{canUndo(s, g) && <button type="button" data-undo={g.undo!.id} onClick={() => send({ type: "undo", n: g.n })}>Undo</button>}
                    </motion.li>
                  ))}
                </AnimatePresence>
                {Array.from({ length: Math.max(0, 5 - s.log.length) }, (_, i) => <li key={`ghost${i}`} className="ghost" aria-hidden={i > 0}><time>··:··</time><span>{i === 0 ? "Your moves land here, each with Undo" : ""}</span></li>)}
              </ul>
            </section>
            <Sheet s={s} send={send} />
          </div>
        </div>
      </Stage>
    </MotionConfig>
  )
}

mount("board", "a board", [stageCss, css], App)
