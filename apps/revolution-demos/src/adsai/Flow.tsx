import NumberFlow from "@number-flow/react"
import { animate, useReducedMotion } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { CAMPAIGNS, SEGMENTS, pln, type Id, type Seg } from "./data"
import { CAMPAIGN_ICON, Icon, SEGMENT_ICON } from "./icons"

type Flows = Record<Id, Partial<Record<Seg, number>>>
const format = { useGrouping: "always" } as const
const PORT = 3
const sum = (f: Flows, s: Seg) => CAMPAIGNS.reduce((a, c) => a + (f[c.id][s] ?? 0), 0)
const budget = (f: Flows, id: Id) => Object.values(f[id]).reduce((a, b) => a + (b ?? 0), 0)

/** The money on its way from the old split to the new one. Shapes are drawn from these values, so they always fit the current width. */
function useMoving(target: Flows) {
  const [shown, setShown] = useState(target)
  const last = useRef(target)
  const still = useReducedMotion()
  const key = JSON.stringify(target)
  useEffect(() => {
    const from = last.current
    const set = (p: number) => {
      last.current = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, Object.fromEntries(SEGMENTS.filter((s) => target[c.id][s.id] != null).map((s) => {
        const a = from[c.id][s.id] ?? 0
        return [s.id, a + (target[c.id][s.id]! - a) * p]
      }))])) as Flows
      setShown(last.current)
    }
    if (still) { set(1); return }
    const run = animate(0, 1, { duration: 0.7, ease: [0.16, 1, 0.3, 1], onUpdate: set })
    return () => run.stop()
  }, [key, still])
  return shown
}

/** Where today's budget lands: campaigns on the left, segments on the right, band height is money. What leaves the segments is hatched orange. The state before a decision stays as a dotted outline. */
export function Flow({ flows, before, selected, onSelect, done }: { flows: Flows; before: Flows; selected: Id; onSelect: (id: Id) => void; done: Id[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(800)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current!)
    return () => ro.disconnect()
  }, [])

  const small = w < 480
  const H = small ? 372 : 404, GAP = small ? 34 : 36
  const total = SEGMENTS.reduce((a, s) => a + sum(before, s.id), 0)
  const k = (H - GAP * 3) / total
  const L = small ? 92 : w < 640 ? 180 : 244
  const R = small ? 90 : 122
  const x0 = L + PORT, x1 = w - R - PORT, mx = (x0 + x1) / 2
  // Nodes keep the place they had before any decision, so only the money moves.
  const centres = (sizes: number[]) => { let y = 0; return sizes.map((v) => { const c = y + (v * k) / 2; y += v * k + GAP; return c }) }
  const left = centres(CAMPAIGNS.map((c) => budget(before, c.id)))
  const right = centres(SEGMENTS.map((s) => sum(before, s.id)))

  const bands = (f: Flows) => {
    const out: Record<string, number> = {}, into: Record<string, number> = {}
    return CAMPAIGNS.flatMap((c, ci) => SEGMENTS.flatMap((s, si) => {
      if (before[c.id][s.id] == null) return []
      const t = (f[c.id][s.id] ?? 0) * k
      const y0 = left[ci] - (budget(f, c.id) * k) / 2 + (out[c.id] ?? 0)
      const y1 = right[si] - (sum(f, s.id) * k) / 2 + (into[s.id] ?? 0)
      out[c.id] = (out[c.id] ?? 0) + t
      into[s.id] = (into[s.id] ?? 0) + t
      return [{ key: `${c.id}-${s.id}`, c, s, t, d: `M ${x0} ${y0} C ${mx} ${y0} ${mx} ${y1} ${x1} ${y1} L ${x1} ${y1 + t} C ${mx} ${y1 + t} ${mx} ${y0 + t} ${x0} ${y0 + t} Z` }]
    }))
  }
  const moving = useMoving(flows)
  const rank = (r: { c: { id: Id }; s: { id: Seg } }) => (r.c.id === selected ? 2 : 0) + (r.s.id === "out" ? 1 : 0)
  const now = bands(moving).sort((a, b) => rank(a) - rank(b))
  // What a decision adds to the selected campaign is lit along the edge of the old band.
  const grown = (r: { c: { id: Id }; s: { id: Seg } }) => r.c.id === selected && (flows[r.c.id][r.s.id] ?? 0) > (before[r.c.id][r.s.id] ?? 0)
  const port = (y: number, v: number) => ({ y: y - (v * k) / 2, height: v * k })

  return (
    <div ref={ref} className={`flow${small ? " sm" : ""}`} style={{ height: H }}>
      <svg width={w} height={H} className="flow-svg" aria-hidden="true">
        <defs>{["hatch", "hatch-dim"].map((id) => <pattern key={id} id={id} className={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" /><rect width="1.75" height="7" /></pattern>)}</defs>
        {now.map((r) => <path key={r.key} d={r.d} className={`rib${r.s.id === "out" ? " leak" : ""}${r.c.id === selected ? " sel" : ""}${grown(r) ? " gain" : ""}`} />)}
        {bands(before).filter(grown).map((r) => <path key={"b" + r.key} d={r.d} className="rib sel" />)}
        {bands(before).filter((r) => flows[r.c.id][r.s.id] === 0).map((r) => <path key={"g" + r.key} d={r.d} className="ghost" />)}
        {CAMPAIGNS.map((c, i) => <rect key={c.id} x={L} width={PORT} {...port(left[i], budget(moving, c.id))} className={`port${c.flow.out ? " leak" : ""}${c.id === selected ? " sel" : ""}`} />)}
        {SEGMENTS.map((s, i) => <rect key={s.id} x={x1} width={PORT} {...port(right[i], sum(moving, s.id))} className={`port${s.id === "out" ? " leak" : ""}${(flows[selected][s.id] ?? 0) > 0 ? " sel" : ""}`} />)}
      </svg>

      {CAMPAIGNS.map((c, i) => (
        <button key={c.id} type="button" className={`node camp${selected === c.id ? " on" : ""}`} aria-pressed={selected === c.id} style={{ top: left[i], width: L - (small ? 10 : 16) }} onClick={() => onSelect(c.id)}>
          {!small && <i className="tile"><Icon n={done.includes(c.id) ? "check" : CAMPAIGN_ICON[c.id]} size={18} /></i>}
          <span><b>{small ? c.short : w < 640 ? c.name.split(" · ")[0] : c.name}</b><em><NumberFlow value={budget(flows, c.id)} format={format} locales="pl-PL" /> {small ? "PLN" : "PLN a day"}</em></span>{done.includes(c.id) && <span className="sr">Done</span>}
        </button>
      ))}

      {SEGMENTS.map((s, i) => {
        const v = sum(flows, s.id), was = sum(before, s.id), all = SEGMENTS.reduce((a, x) => a + sum(flows, x.id), 0)
        return (
          <div key={s.id} className={`node segn${s.id === "out" && v > 0 ? " out" : ""}${(flows[selected][s.id] ?? 0) > 0 || (v !== was && s.id === "out") ? " on" : ""}`} style={{ top: right[i], width: R - (small ? 10 : 14) }}>
            <span><b>{!small && <Icon n={SEGMENT_ICON[s.id]} size={14} />}{s.name}</b><em><NumberFlow value={v} format={format} locales="pl-PL" /> PLN</em><i>{v !== was ? `${v > was ? "+" : "−"}${pln(Math.abs(v - was))}` : `${Math.round((v / all) * 100)}%`}</i></span>
          </div>
        )
      })}
    </div>
  )
}
