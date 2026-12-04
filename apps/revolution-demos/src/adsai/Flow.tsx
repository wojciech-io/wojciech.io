import NumberFlow from "@number-flow/react"
import { motion, useReducedMotion } from "motion/react"
import { useLayoutEffect, useRef, useState } from "react"
import { siGoogleads } from "simple-icons"
import { CAMPAIGNS, SEGMENTS, pln, type Id, type Seg } from "./data"

export const GadsIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-label="Google Ads"><path d={siGoogleads.path} /></svg>
)

type Flows = Record<Id, Partial<Record<Seg, number>>>
const format = { useGrouping: "always" } as const

/** Today's budget as a two-column flow. Horizontal on wide screens, vertical on phones. */
export function Flow({ flows, before, selected, onSelect, done, preview }: {
  flows: Flows; before: Flows; selected: Id; onSelect: (id: Id) => void; done: Id[]; preview: Id | null
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(800)
  const reduce = useReducedMotion()
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current!)
    return () => ro.disconnect()
  }, [])

  const vertical = w < 560
  const k = vertical ? 0.19 : 0.215
  const gap = vertical ? 6 : 18
  const nodeH = vertical ? 92 : 98
  const H = vertical ? 356 : nodeH * 4 + gap * 3
  const L = vertical ? (w - gap * 3) / 4 : Math.min(248, w * 0.33)
  const R = vertical ? L : Math.min(184, w * 0.25)

  const leftPos = (i: number) => (vertical ? { x: i * (L + gap), y: 0, w: L, h: nodeH } : { x: 0, y: i * (nodeH + gap), w: L, h: nodeH })
  const rightPos = (i: number) => (vertical ? { x: i * (R + gap), y: H - nodeH, w: R, h: nodeH } : { x: w - R, y: i * (nodeH + gap), w: R, h: nodeH })

  const sum = (f: Flows, s: Seg) => CAMPAIGNS.reduce((a, c) => a + (f[c.id][s] ?? 0), 0)
  const total = SEGMENTS.reduce((a, s) => a + sum(flows, s.id), 0)

  // Ribbon ports are stacked inside each node, centred on its edge.
  const outUsed: Record<string, number> = {}
  const inUsed: Record<string, number> = {}
  const ribbons = CAMPAIGNS.flatMap((c, ci) =>
    SEGMENTS.flatMap((s, si) => {
      if (before[c.id][s.id] == null) return []
      const v = flows[c.id][s.id] ?? 0
      const t = v * k
      const a = leftPos(ci), b = rightPos(si)
      const outTotal = SEGMENTS.reduce((x, q) => x + (flows[c.id][q.id] ?? 0), 0) * k
      const inTotal = sum(flows, s.id) * k
      const o = outUsed[c.id] ?? 0, n = inUsed[s.id] ?? 0
      outUsed[c.id] = o + t
      inUsed[s.id] = n + t
      let d: string, mid: string
      if (vertical) {
        const x0 = a.x + (a.w - outTotal) / 2 + o, x1 = b.x + (b.w - inTotal) / 2 + n
        const y0 = a.y + a.h, y1 = b.y, my = (y0 + y1) / 2
        d = `M ${x0} ${y0} C ${x0} ${my} ${x1} ${my} ${x1} ${y1} L ${x1 + t} ${y1} C ${x1 + t} ${my} ${x0 + t} ${my} ${x0 + t} ${y0} Z`
        mid = `M ${x0 + t / 2} ${y0} C ${x0 + t / 2} ${my} ${x1 + t / 2} ${my} ${x1 + t / 2} ${y1}`
      } else {
        const y0 = a.y + (a.h - outTotal) / 2 + o, y1 = b.y + (b.h - inTotal) / 2 + n
        const x0 = a.x + a.w, x1 = b.x, mx = (x0 + x1) / 2
        d = `M ${x0} ${y0} C ${mx} ${y0} ${mx} ${y1} ${x1} ${y1} L ${x1} ${y1 + t} C ${mx} ${y1 + t} ${mx} ${y0 + t} ${x0} ${y0 + t} Z`
        mid = `M ${x0} ${y0 + t / 2} C ${mx} ${y0 + t / 2} ${mx} ${y1 + t / 2} ${x1} ${y1 + t / 2}`
      }
      return [{ key: `${c.id}-${s.id}`, c, s, v, t, d, mid }]
    }),
  )

  return (
    <div ref={ref} className="flow" style={{ height: H }}>
      <svg width={w} height={H} className="flow-svg" aria-hidden="true">
        {ribbons.map((r) => (
          <g key={r.key}>
            <motion.path initial={false} animate={{ d: r.d, opacity: r.v === 0 ? 0 : 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className={`rib${r.s.id === "out" ? " leak" : ""}${r.c.id === selected ? " sel" : ""}`} />
            {!reduce && r.v > 0 && Array.from({ length: Math.max(1, Math.round(r.v / 55)) }, (_, i, ) => (
              <circle key={`${i}-${r.mid}`} r={r.c.id === selected ? 2.6 : 1.8} fill="#fff" opacity={r.c.id === selected ? 0.95 : 0.55}>
                <animateMotion dur={`${r.c.id === selected ? 2.2 : 3.6}s`} begin={`${-(i * 3.6) / Math.max(1, Math.round(r.v / 55)) - r.t / 90}s`} repeatCount="indefinite" path={r.mid} />
              </circle>
            ))}
          </g>
        ))}
        {preview && ribbons.filter((r) => r.c.id === preview).map((r) => (
          <path key={"p" + r.key} d={r.d} fill="none" stroke="#FDBA74" strokeWidth={1.5} strokeDasharray="4 5" />
        ))}
      </svg>

      {CAMPAIGNS.map((c, i) => {
        const p = leftPos(i)
        const budget = Object.values(flows[c.id]).reduce((a, b) => a + (b ?? 0), 0)
        const isDone = done.includes(c.id)
        return (
          <button key={c.id} type="button" className={`node camp${selected === c.id ? " on" : ""}${vertical ? " v" : ""}`} aria-pressed={selected === c.id}
            style={{ left: p.x, top: p.y, width: p.w, height: p.h }} onClick={() => onSelect(c.id)}>
            <span className="nm">{vertical ? <GadsIcon size={14} color="#C9D1F0" /> : <i className="gi"><GadsIcon size={15} color="#fff" /></i>}<b>{vertical ? c.short : c.name}</b></span>
            <span className="amt"><NumberFlow value={budget} format={format} locales="pl-PL" /> <small>{vertical ? "PLN" : "PLN a day"}</small></span>
            <span className={`pill ${isDone ? "ok" : c.tag.toLowerCase()}`}>{isDone ? "✓ Done" : c.tag}</span>
          </button>
        )
      })}

      {SEGMENTS.map((s, i) => {
        const p = rightPos(i)
        const v = sum(flows, s.id)
        const was = sum(before, s.id)
        return (
          <div key={s.id} className={`node segn${s.id === "out" ? " out" : ""}${v === 0 ? " empty" : ""}${vertical ? " v" : ""}`}
            style={{ left: p.x, top: p.y, width: p.w, height: p.h }}>
            <span className="nm"><b>{s.name}</b></span>
            <span className="amt"><NumberFlow value={v} format={format} locales="pl-PL" /> <small>PLN</small></span>
            <span className="sh">{v !== was ? <em>{v > was ? "+" : "−"}{pln(Math.abs(v - was))}</em> : `${total ? Math.round((v / total) * 100) : 0}%`}</span>
          </div>
        )
      })}
    </div>
  )
}
