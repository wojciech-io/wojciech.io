// All people and companies are made up.
export const LINK = "\n\nPick a 20 minute slot: [booking link]"
export const OWNERS = ["Sales owner", "Solutions engineer", "Support lead"]

type Seed = { who: string; co: string; seg: string; title: string; at: string; email: string; msg: (string | [string])[]; facts: string[]; miss: [string, string][]; reply: string }

const SEED: Seed[] = [
  { who: "Dana K.", co: "Northgate Field Co", seg: "Field teams", title: "Trial for a support rota", at: "08:12", email: "dana@northgate.example",
    msg: ["We want to ", ["try a shared workflow with our support team"], ". Can we ", ["start next month"], "?"],
    facts: ["Wants a trial for a support workflow", "Named next month as the start"],
    miss: [["Team size", "How many people would join the trial?"], ["Success criteria", "What would a good first month look like?"]],
    reply: "Hi Dana, a trial for your support team next month works. Before I set it up I need one or two details." },
  { who: "Priya S.", co: "Loft Nine", seg: "Workspaces", title: "Integration guide", at: "07:48", email: "priya@loftnine.example",
    msg: ["We are ", ["bringing two internal systems together"], ". Do you ", ["have an integration guide"], "?"],
    facts: ["Connecting two internal systems", "Asked for an integration guide"],
    miss: [["System types", "Which two systems do you need to connect?"], ["Owner", "Who will help evaluate the integration?"]],
    reply: "Hi Priya, I can send the integration guide today. To point you to the right part of it, I have a question." },
  { who: "Marek T.", co: "Studio Marlow", seg: "Studios", title: "Price for eight people", at: "07:15", email: "marek@studiomarlow.example",
    msg: ["What would it ", ["cost for eight people"], ", and ", ["can we pay monthly"], "?"],
    facts: ["Eight users", "Prefers monthly billing"],
    miss: [["Start date", "When would you like to start?"], ["Current tool", "What do you use for this today?"]],
    reply: "Hi Marek, here is how pricing works for a team of eight on monthly billing." },
]

export type Log = { t: string; x: string; write?: boolean }
export type Lead = Seed & { v: number; text: string; dirty: boolean; ok: { v: number; t: string; owner: string; text: string } | null; owner: string; link: boolean; log: Log[] }
export type State = { leads: Lead[]; cur: number; fact: number; step: number; clock: number }

export const initial = (): State => ({
  leads: SEED.map((s) => ({ ...s, v: 1, text: s.reply, dirty: false, ok: null, owner: OWNERS[0], link: false, log: [{ t: s.at, x: "Agent drafted v1." }] })),
  cur: 0, fact: 0, step: 1, clock: 41,
})

export const approvedNow = (l: Lead) => !!l.ok && l.ok.v === l.v && !l.dirty
const now = (s: State) => `08:${s.clock++}`

// Any change after an approval (or to the agent's draft) starts a new, unapproved version.
function touch(s: State, l: Lead) {
  if (!l.dirty && ((l.ok && l.ok.v === l.v) || l.v === 1)) { l.v++; l.log.unshift({ t: now(s), x: `You started v${l.v}.` }) }
  l.dirty = true
  s.step = 2
}

export type Action =
  | { type: "lead"; i: number } | { type: "fact"; i: number } | { type: "ask"; i: number } | { type: "text"; value: string }
  | { type: "link"; on: boolean } | { type: "owner"; value: string } | { type: "approve" } | { type: "undo" } | { type: "step"; n: number } | { type: "reset" }

export function reduce(state: State, a: Action): State {
  if (a.type === "reset") return initial()
  if (a.type === "step") {
    let s = initial()
    if (a.n > 1) s = reduce(s, { type: "ask", i: 0 })
    if (a.n === 3) s = reduce(s, { type: "approve" })
    return s
  }
  const s = structuredClone(state)
  const l = s.leads[s.cur]
  if (a.type === "lead") { s.cur = a.i; s.fact = 0; const n = s.leads[a.i]; s.step = approvedNow(n) ? 3 : n.v > 1 ? 2 : 1 }
  else if (a.type === "fact") { s.fact = a.i; s.step = 1 }
  else if (a.type === "ask") {
    const q = l.miss[a.i][1]
    if (!l.text.includes(q)) { touch(s, l); const k = l.text.indexOf(LINK); l.text = k < 0 ? `${l.text} ${q}` : `${l.text.slice(0, k)} ${q}${l.text.slice(k)}` }
  }
  else if (a.type === "text") { touch(s, l); l.text = a.value }
  else if (a.type === "link") { touch(s, l); l.link = a.on; l.text = a.on ? l.text + LINK : l.text.replace(LINK, "") }
  else if (a.type === "owner" && a.value !== l.owner) { l.owner = a.value; if (approvedNow(l)) { l.ok!.owner = a.value; l.log.unshift({ t: now(s), x: `You moved the owner to ${a.value}.` }) } }
  else if (a.type === "approve" && !approvedNow(l)) { const t = now(s); l.dirty = false; l.ok = { v: l.v, t, owner: l.owner, text: l.text }; l.log.unshift({ t, x: `You approved v${l.v}. CRM note written.`, write: true }); s.step = 3 }
  else if (a.type === "undo") { l.ok = null; l.dirty = l.v > 1; l.log.unshift({ t: now(s), x: "You removed the CRM write." }); s.step = 2 }
  return s
}

/** Word diff (longest common subsequence). */
export function diff(a: string, b: string): { t: string; k: "same" | "add" | "del" }[] {
  const x = a.split(/(\s+)/).filter(Boolean), y = b.split(/(\s+)/).filter(Boolean)
  const m = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0))
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) m[i][j] = x[i] === y[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1])
  const out: { t: string; k: "same" | "add" | "del" }[] = []
  const push = (t: string, k: "same" | "add" | "del") => { const p = out[out.length - 1]; if (p && p.k === k) p.t += t; else out.push({ t, k }) }
  let i = 0, j = 0
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { push(x[i], "same"); i++; j++ }
    else if (j < y.length && (i >= x.length || m[i][j + 1] >= m[i + 1][j])) push(y[j++], "add")
    else push(x[i++], "del")
  }
  return out
}
