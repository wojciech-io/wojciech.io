// Made-up tasks from made-up meetings. Today is Friday 4 December.
export const COLUMNS = ["Queued", "In progress", "Done"] as const
export type Column = (typeof COLUMNS)[number]
export type Due = "Yesterday" | "Today" | "Tomorrow" | "Next week"
export const DATES: Record<Due, string> = { Yesterday: "2026-12-03", Today: "2026-12-04", Tomorrow: "2026-12-05", "Next week": "2026-12-11" }
export const OWNERS = ["Data reviewer", "Growth analyst", "Sales owner", "Growth lead", "Web editor"]

export type Card = { id: string; key: string; title: string; owner: string; due: Due; status: Column; from: string; touched: string }
const SEED: Card[] = [
  { id: "mapping", key: "TB-101", title: "Check campaign mapping", owner: "Data reviewer", due: "Today", status: "Queued", from: "Weekly data check, 30 Nov", touched: "" },
  { id: "report", key: "TB-102", title: "Prepare the weekly report", owner: "Growth analyst", due: "Tomorrow", status: "Queued", from: "Growth sync, 1 Dec", touched: "" },
  { id: "call", key: "TB-103", title: "Review a lead handoff", owner: "Sales owner", due: "Today", status: "In progress", from: "Pipeline review, 2 Dec", touched: "" },
  { id: "brief", key: "TB-104", title: "Draft the experiment brief", owner: "Growth lead", due: "Next week", status: "In progress", from: "Growth sync, 1 Dec", touched: "" },
  { id: "tags", key: "TB-105", title: "Check form events", owner: "Web editor", due: "Yesterday", status: "Done", from: "Website standup, 2 Dec", touched: "" },
]

export type Log = { n: number; t: string; x: string; undo?: { id: string; from: Column } }
export type State = { cards: Card[]; today: boolean; owner: string | null; log: Log[]; clock: number; n: number; exported: { t: string; csv: string } | null; step: number; last: string }
export const initial = (): State => ({ cards: SEED.map((c) => ({ ...c })), today: false, owner: null, log: [{ n: 0, t: "08:30", x: "Five cards carried over from this week's meetings." }], clock: 40, n: 1, exported: null, step: 1, last: "" })

export const dueNow = (c: Card) => c.due === "Today" && c.status !== "Done"
export const visible = (s: State) => s.cards.filter((c) => (!s.today || dueNow(c)) && (!s.owner || c.owner === s.owner))
export const HEAD = ["card_id", "title", "owner", "due_date", "status", "updated"]
export const rows = (cards: Card[]) => cards.map((c) => [c.key, c.title, c.owner, DATES[c.due], c.status, c.touched ? `2026-12-04 ${c.touched}` : ""])
export const csv = (cards: Card[]) => [HEAD, ...rows(cards)].map((r) => r.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",")).join("\n")

export type Action =
  | { type: "move"; id: string; to: Column } | { type: "undo"; n: number } | { type: "today"; on: boolean } | { type: "owner"; name: string }
  | { type: "export" } | { type: "step"; n: number } | { type: "reset" }

export function reduce(state: State, a: Action): State {
  if (a.type === "reset") return initial()
  if (a.type === "step") {
    let s = initial()
    s.today = a.n === 1
    s.step = a.n
    if (a.n > 1) s = reduce(s, { type: "move", id: "call", to: "Done" })
    if (a.n === 3) s = reduce(s, { type: "export" })
    return s
  }
  const s = structuredClone(state)
  const add = (x: string, undo?: Log["undo"]) => { const t = `08:${++s.clock}`; s.log.unshift({ n: s.n++, t, x, undo }); return t }
  if (a.type === "today") { s.today = a.on; s.step = 1 }
  else if (a.type === "owner") s.owner = s.owner === a.name ? null : a.name
  else if (a.type === "move") {
    const c = s.cards.find((x) => x.id === a.id)!
    if (c.status === a.to) return state
    const from = c.status
    c.status = a.to
    c.touched = add(`${c.key} moved ${from} → ${a.to}. ${c.owner} still owns it.`, { id: c.id, from })
    s.last = c.id; s.step = 2
  } else if (a.type === "undo") {
    const i = s.log.findIndex((g) => g.n === a.n)
    const g = s.log[i]
    const c = s.cards.find((x) => x.id === g.undo!.id)!
    c.status = g.undo!.from
    delete g.undo
    c.touched = add(`Undone: ${c.key} is back in ${c.status}.`)
    s.last = c.id
  } else if (a.type === "export") { const t = add(`Exported ${s.cards.length} rows for reporting.`); s.exported = { t, csv: csv(s.cards) }; s.step = 3 }
  return s
}

/** Only the newest move of a card can be undone. */
export const canUndo = (s: State, g: Log) => !!g.undo && s.log.find((x) => x.undo?.id === g.undo!.id) === g && !s.log.slice(0, s.log.indexOf(g)).some((x) => x.x.startsWith(`Undone: ${s.cards.find((c) => c.id === g.undo!.id)!.key}`))
