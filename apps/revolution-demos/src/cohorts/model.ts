// Monthly cohorts of new patients, October to September, two years. Synthetic data of a take-home exercise.
// back30/60/90: how many of them bought again within that many days, as far as the data reaches (30 September 2026).
export const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"]
export const LONG = ["October", "November", "December", "January", "February", "March", "April", "May", "June", "July", "August", "September"]

export type Days = 30 | 60 | 90
type Year = { n: number[]; back: Record<Days, number[]> }

export const Y1: Year = {
  n: [1285, 1400, 1502, 1631, 1564, 1603, 1430, 1267, 1124, 1117, 1075, 1251],
  back: {
    30: [132, 158, 191, 198, 158, 197, 164, 148, 117, 101, 107, 130],
    60: [236, 276, 324, 353, 298, 323, 263, 252, 218, 205, 187, 249],
    90: [294, 340, 399, 447, 371, 398, 331, 324, 269, 250, 236, 311],
  },
}
export const Y2: Year = {
  n: [1383, 1694, 1889, 2423, 2304, 2683, 2256, 2199, 1974, 1958, 1887, 2041],
  back: {
    30: [153, 166, 170, 224, 203, 197, 139, 136, 117, 155, 146, 43],
    60: [269, 276, 301, 387, 357, 342, 261, 244, 235, 257, 149, 43],
    90: [335, 350, 367, 499, 456, 440, 323, 313, 296, 259, 149, 43],
  },
}

/** The first month in which some patients have not had the whole window yet. */
export const OPEN: Record<Days, number> = { 30: 11, 60: 10, 90: 9 }
/** The last day whose patients had the whole window before the data ends. */
export const LAST: Record<Days, string> = { 30: "31 Aug", 60: "1 Aug", 90: "2 Jul" }

export type Rule = "all" | "full"
export type Step = 1 | 2 | 3
export type State = { days: Days; rule: Rule; month: number; saved: { days: Days; rule: Rule } | null; step: Step }
export const initial = (): State => ({ days: 90, rule: "all", month: 11, saved: null, step: 1 })

export type Action = { type: "days"; v: Days } | { type: "rule"; v: Rule } | { type: "month"; v: number } | { type: "step"; n: number } | { type: "save" } | { type: "undo" } | { type: "reset" }

export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case "days": return { ...s, days: a.v, month: s.rule === "full" ? OPEN[a.v] - 1 : s.month }
    case "rule": return { ...s, rule: a.v, step: 2, month: a.v === "full" ? OPEN[s.days] - 1 : 11 }
    case "month": return { ...s, month: a.v }
    case "step": return { ...s, step: a.n as Step }
    case "save": return { ...s, saved: { days: s.days, rule: s.rule }, step: 3 }
    case "undo": return { ...s, saved: null, step: 2 }
    case "reset": return initial()
  }
}

const sum = (v: number[], to: number) => v.slice(0, to).reduce((a, b) => a + b, 0)
/** Every rate is a sum over a sum, and both years cover the same months. */
export function rate(days: Days, rule: Rule) {
  const to = rule === "full" ? OPEN[days] : 12
  const one = (y: Year) => { const back = sum(y.back[days], to), n = sum(y.n, to); return { back, n, pct: (back / n) * 100 } }
  return { now: one(Y2), before: one(Y1), to }
}
export const monthly = (y: Year, days: Days) => y.n.map((n, i) => (y.back[days][i] / n) * 100)
/** Thousands with a thin gap, as in the other demos. */
export const fmt = (v: number) => `${v}`.replace(/\B(?=(\d{3})+$)/g, "\u00a0")
