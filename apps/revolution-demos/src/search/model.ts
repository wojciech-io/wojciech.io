// Fernwood, the questions, answers and dates are made up.
export const METRICS = ["Mention", "Link", "Correct citation"]
export const QUESTIONS: [string, string][] = [
  ["Compare", "How does Fernwood compare with a shared spreadsheet for field teams?"],
  ["How to", "How do I collect client approvals in a small studio?"],
  ["Pricing", "What does a shared workspace tool cost per seat?"],
]

export type Answer = { text: (string | [string])[]; src: string | null; note: string; reads: number[] }
const compare: Answer = { text: ["For crews on the road, ", ["Fernwood"], " keeps one live schedule, while a spreadsheet needs someone to merge edits by hand."], src: null, note: "No link to the product in this answer.", reads: [1, 0, 0] }
const howto: Answer = { text: [["Fernwood"], " describes a review step: send the draft, the client approves or comments, and the version is stored."], src: "fernwood.example/guides/approvals", note: "", reads: [1, 1, 1] }
export const ANSWERS: Record<number, Answer[]> = {
  1: [compare, howto, { text: ["Per-seat prices vary. Several tools publish monthly plans; check each vendor page."], src: null, note: "Fernwood is not named.", reads: [0, 0, 0] }],
  2: [compare, howto, { text: [["Fernwood"], " lists a per-seat monthly price on its pricing page, with a lower yearly rate."], src: "fernwood.example/pricing", note: "", reads: [1, 1, 1] }],
}

export type Verdict = 0 | 1 | null
export type Run = { date: string; time: string; v: Verdict[][] }
export type View = number | "c"
export type State = { runs: Run[]; view: View; q: number; change: string }

export const initial = (): State => ({
  runs: [
    { date: "3 Nov", time: "09:14", v: [[1, 0, 0], [1, 1, 1], [0, 0, 0]] },
    { date: "1 Dec", time: "09:06", v: [[1, 0, 0], [1, 1, 1], [1, 1, 1]] },
  ],
  view: 2, q: 2, change: "",
})

export const count = (r: Run, m: number) => r.v.filter((row) => row[m] === 1).length
export const total = (r: Run) => count(r, 0) + count(r, 1) + count(r, 2)
export const rowCount = (r: Run, q: number) => r.v[q].filter((x) => x === 1).length
export const word = (v: Verdict) => (v === 1 ? "Yes" : v === 0 ? "No" : "Set")

export type Action = { type: "view"; view: View } | { type: "q"; i: number } | { type: "cell"; q: number; m: number } | { type: "add" } | { type: "change"; value: string } | { type: "reset" }

export function reduce(state: State, a: Action): State {
  if (a.type === "reset") return initial()
  const s = structuredClone(state)
  if (a.type === "view") s.view = a.view
  else if (a.type === "q") s.q = a.i
  else if (a.type === "cell" && s.view !== "c") { const row = s.runs[s.view - 1].v[a.q]; row[a.m] = row[a.m] === 1 ? 0 : 1; s.q = a.q }
  else if (a.type === "add" && s.runs.length < 3) { s.runs.push({ date: "", time: "", v: [[null, null, null], [null, null, null], [null, null, null]] }); s.view = 3; s.q = 0 }
  else if (a.type === "change") s.change = a.value
  return s
}
