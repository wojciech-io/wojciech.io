// Fernwood and every figure here are made up. PLN, November.
export type Seg = "all" | "ws" | "ft" | "st"
export type Rule = "wait" | "est" | "last" | "ex"
type Part = Exclude<Seg, "all">
export const SEGMENTS: [Seg, string][] = [["all", "All segments"], ["ws", "Workspaces"], ["ft", "Field teams"], ["st", "Studios"]]
export const RULES: [Rule, string][] = [["wait", "Wait"], ["est", "Estimate"], ["last", "Last rate"], ["ex", "Exclude"]]
const PARTS: Part[] = ["ws", "ft", "st"]

type By = Record<Part, number>
export type Channel = { id: string; name: string; mono: string; spend: By | null; sql: By }
export const CHANNELS: Channel[] = [
  { id: "google", name: "Google Ads", mono: "G", spend: { ws: 8600, ft: 11700, st: 4500 }, sql: { ws: 36, ft: 45, st: 15 } },
  { id: "linkedin", name: "LinkedIn Ads", mono: "in", spend: { ws: 6430, ft: 7430, st: 2540 }, sql: { ws: 22, ft: 26, st: 10 } },
  { id: "meta", name: "Meta", mono: "M", spend: { ws: 4200, ft: 3100, st: 2000 }, sql: { ws: 9, ft: 7, st: 5 } },
  { id: "organic", name: "Organic search", mono: "O", spend: null, sql: { ws: 11, ft: 12, st: 6 } },
  { id: "events", name: "Events", mono: "E", spend: { ws: 3000, ft: 5000, st: 1000 }, sql: { ws: 3, ft: 4, st: 1 } },
]
/** LinkedIn: `spend` above covers 28 final days. */
const LI_ESTIMATE: By = { ws: 667, ft: 770, st: 263 } // the two missing days
const LI_FINAL: By = { ws: 7220, ft: 8330, st: 2790 } // the month, once the export lands
const LAST_RATE = 296 // October cost per SQL on LinkedIn
export const OCTOBER = 301

const sum = (by: By, seg: Seg) => (seg === "all" ? PARTS.reduce((t, p) => t + by[p], 0) : by[seg])

export function liSpend(seg: Seg, late: boolean, rule: Rule) {
  const li = CHANNELS[1]
  if (!late) return sum(LI_FINAL, seg)
  if (rule === "est") return sum(li.spend!, seg) + sum(LI_ESTIMATE, seg)
  if (rule === "last") return sum(li.sql, seg) * LAST_RATE
  if (rule === "ex") return 0
  return sum(li.spend!, seg)
}

export type Row = { c: Channel; spend: number | null; sql: number; cpl: number | null; late: boolean; off: boolean; approx: string }
export function compute(seg: Seg, late: boolean, rule: Rule) {
  const rows: Row[] = CHANNELS.map((c) => {
    const isLi = c.id === "linkedin"
    const spend = isLi ? liSpend(seg, late, rule) : c.spend ? sum(c.spend, seg) : null
    const sql = sum(c.sql, seg)
    const off = isLi && late && rule === "ex"
    const pending = isLi && late && rule === "wait"
    return { c, spend: off ? null : spend, sql, off, late: isLi && late, cpl: off || pending || spend == null ? null : spend / sql, approx: isLi && late && (rule === "est" || rule === "last") ? "≈ " : isLi && pending ? "≥ " : "" }
  })
  const counted = rows.filter((r) => !r.off)
  const spend = counted.reduce((t, r) => t + (r.spend ?? 0), 0)
  const sql = counted.reduce((t, r) => t + r.sql, 0)
  const waiting = late && rule === "wait"
  const approx = !late || rule === "ex" ? "" : waiting ? "≥ " : "≈ "
  const status = !late ? "Final" : waiting ? "Waiting" : "Provisional"
  const note = !late ? "All five sources final, 30 of 30 days."
    : rule === "est" ? `LinkedIn: 2 days estimated, ±${fmt(Math.round(sum(LI_ESTIMATE, seg) * 0.035) * 10)} PLN.`
    : rule === "last" ? `LinkedIn: held at October's ${LAST_RATE} PLN per SQL.`
    : rule === "ex" ? "LinkedIn left out. Not comparable with October."
    : "Waiting for 2 days of LinkedIn spend."
  return { rows, spend, sql, cpl: waiting ? null : spend / sql, approx, status: status as "Final" | "Waiting" | "Provisional", note }
}

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US").replace(/,/g, " ")

// Daily paid spend. Weekdays carry more than weekends; each series adds up to its monthly figure.
const WEIGHT = Array.from({ length: 30 }, (_, i) => ([0, 6].includes((i + 0) % 7) ? 0.62 : 1) * (1 + 0.09 * Math.sin(i * 1.7)))
const spread = (total: number, days: number) => { const w = WEIGHT.slice(0, days), s = w.reduce((a, b) => a + b, 0); return w.map((x) => (x / s) * total) }
export function daily(seg: Seg, late: boolean, rule: Rule) {
  const g = spread(sum(CHANNELS[0].spend!, seg), 30), m = spread(sum(CHANNELS[2].spend!, seg), 30)
  const final = spread(sum(LI_FINAL, seg), 30)
  const known = spread(sum(CHANNELS[1].spend!, seg), 28)
  const gap = late ? (liSpend(seg, late, rule) - sum(CHANNELS[1].spend!, seg)) / 2 : 0
  return g.map((google, i) => {
    const missing = late && i > 27
    const linkedin = late && rule === "ex" ? 0 : !late ? final[i] : missing ? (rule === "wait" ? known[27] : gap) : known[i]
    return { day: i + 1, google, meta: m[i], linkedin, missing }
  })
}

export type Log = { t: string; x: string; warn?: boolean }
export const FEEDS: Record<string, { state: string; log: Log[]; owner: string }> = {
  google: { state: "06:10 today", owner: "marketing ops", log: [{ t: "06:10", x: "Export complete, 30 of 30 days." }] },
  linkedin: { state: "2 days late", owner: "marketing ops · alert after 2 h", log: [{ t: "08:15", x: "Still pending. Owner notified.", warn: true }, { t: "07:00", x: "Retry accepted, export queued." }, { t: "06:00", x: "Request rejected: rate limit (429).", warn: true }] },
  meta: { state: "06:12 today", owner: "marketing ops", log: [{ t: "06:12", x: "Export complete, 30 of 30 days." }] },
  organic: { state: "05:55 today", owner: "web analytics", log: [{ t: "05:55", x: "Sessions and sign-ups matched to CRM." }] },
  events: { state: "manual, 18 Nov", owner: "events lead", log: [{ t: "18 Nov", x: "Entered by hand from two invoices." }] },
}

export type Published = { t: string; seg: Seg; status: string; cpl: number; approx: string; note: string }
export type State = { seg: Seg; late: boolean; rule: Rule; row: string; published: Published | null; mine: Log[]; clock: number; step: number }
export const initial = (): State => ({ seg: "all", late: true, rule: "wait", row: "linkedin", published: null, mine: [], clock: 40, step: 1 })

export type Action =
  | { type: "seg"; v: Seg } | { type: "late"; on: boolean } | { type: "rule"; v: Rule } | { type: "row"; id: string }
  | { type: "publish" } | { type: "undo" } | { type: "step"; n: number } | { type: "reset" }

export function reduce(state: State, a: Action): State {
  if (a.type === "reset") return initial()
  if (a.type === "step") {
    let s = initial()
    if (a.n > 1) s = reduce(s, { type: "rule", v: "est" })
    if (a.n === 3) s = reduce(s, { type: "publish" })
    return s
  }
  const s = structuredClone(state)
  const log = (x: string, warn?: boolean) => { s.clock++; s.mine.unshift({ t: `08:${s.clock}`, x, warn }) }
  if (a.type === "seg") s.seg = a.v
  else if (a.type === "row") s.row = a.id
  else if (a.type === "rule" && a.v !== s.rule) { s.rule = a.v; s.row = "linkedin"; s.step = a.v === "wait" ? 1 : 2; log(`You chose “${RULES.find((r) => r[0] === a.v)![1]}” for the missing days.`) }
  else if (a.type === "late") { s.late = a.on; s.row = "linkedin"; s.step = a.on ? (s.rule === "wait" ? 1 : 2) : s.step; log(a.on ? "Late feed simulated: 2 days missing." : "LinkedIn export arrived, 30 of 30 days.", a.on) }
  else if (a.type === "publish") {
    const c = compute(s.seg, s.late, s.rule)
    if (c.cpl == null) return state
    log(`You published the report as ${c.status.toLowerCase()}.`)
    s.published = { t: s.mine[0].t, seg: s.seg, status: c.status, cpl: c.cpl, approx: c.approx, note: c.note }
    s.step = 3
  } else if (a.type === "undo") { s.published = null; s.step = 2; log("You withdrew the published copy.") }
  return s
}
