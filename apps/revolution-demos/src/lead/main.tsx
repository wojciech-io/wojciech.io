import { useReducer } from "react"
import { OWNERS, approvedNow, diff, initial, reduce, type Lead } from "./model"
import { Pick, Toggle } from "@/shared/controls"
import { mount } from "@/shared/embed"
import { Diff, Done, Frame, Mark, Timeline, type Event } from "@/shared/Frame"
import { Icon } from "@/shared/icons"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const initials = (s: string) => s.split(" ").map((w) => w[0]).join("")
const status = (l: Lead) => (approvedNow(l) ? `v${l.v} approved` : l.v > 1 ? `v${l.v} to approve` : "to review")

const WHY: [string, string][] = [
  ["Every fact in the draft points to the sentence it came from.", "What the message leaves out is listed as a question."],
  ["Change one word and it is a new version.", "An old approval does not cover it."],
  ["The CRM gets the wording you approved, your name and the time.", "One click takes it back."],
]

/** Form, draft, your edits, your approval, CRM. Places still empty say what goes there. */
function trail(l: Lead, undo: () => void): Event[] {
  const ok = approvedNow(l)
  const mine = l.log.slice(0, 3).reverse()
  const open: Event[] = ok ? [] : [
    { key: "edit", icon: "pen", next: true, on: true, x: <><b>Your edits</b>each one is a new version</> },
    { key: "sign", icon: "check", next: true, on: l.v > 1, x: <><b>Your approval</b>v{l.v} waits for you</> },
  ]
  return [
    { key: "form", icon: "mail", t: l.at, x: "Web form." },
    ...mine.map((g): Event => ({ key: g.t + g.x, icon: g.x.startsWith("Agent") ? "sparkles" : g.write ? "check" : "pen", t: g.t, x: g.x, undo: g.write && l.ok?.t === g.t ? { id: "", run: undo } : undefined })),
    ...open.slice(Math.min(open.length, mine.length - 1)),
    { key: "crm", icon: "db", next: !l.ok, x: <span className="rec"><b>CRM</b>{l.ok ? `Holds v${l.ok.v}. Owner: ${l.ok.owner}.` : "Nothing written."}</span> },
  ]
}

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const l = s.leads[s.cur]
  const ok = approvedNow(l)
  const base = l.ok ? l.ok.text : l.reply
  const changes = diff(base, l.text).filter((p) => p.k !== "same" && p.t.trim())
  const stale = !!l.ok && !ok
  const first = l.who.split(" ")[0]
  let m = -1
  return (
    <Frame name="Lead review" mark={<Mark n="inbox" />} title={["The agent drafts.", "You sign the wording."]} steps={["Facts", "Reply", "Approve"]} step={s.step} onStep={(n) => send({ type: "step", n })} why={WHY[s.step - 1]} onReset={() => send({ type: "reset" })}>
      <div className="body">
        <section className="scene">
          <nav className="queue" aria-label="Enquiries">
            {s.leads.map((x, i) => (
              <button key={x.title} type="button" data-lead={i} aria-current={i === s.cur || undefined} onClick={() => send({ type: "lead", i })}><b>{x.who}</b><span>{x.title}</span><small>{status(x)}</small></button>
            ))}
          </nav>
          <blockquote>{l.msg.map((p, i) => {
            if (!Array.isArray(p)) return p
            const n = ++m
            return <mark key={i} className={n === s.fact ? "on" : ""} onClick={() => send({ type: "fact", i: n })}>{p[0]}<sup>{n + 1}</sup></mark>
          })}</blockquote>
          <div className="found">
            <div>
              <h3>The draft uses</h3>
              <ul className="facts">{l.facts.map((f, i) => <li key={f}><button type="button" data-fact={i} aria-pressed={i === s.fact} onClick={() => send({ type: "fact", i })}><i>{i + 1}</i>{f}</button></li>)}</ul>
            </div>
            <div>
              <h3>{first} did not say</h3>
              <ul className="miss">{l.miss.map(([name, q], i) => <li key={name}><span><b>{name}</b>{q}</span>{l.text.includes(q) ? <em><Icon n="check" size={14} />in reply</em> : <button type="button" className="btn small" data-ask={i} aria-label={`Ask about ${name.toLowerCase()}`} onClick={() => send({ type: "ask", i })}>Ask</button>}</li>)}</ul>
            </div>
          </div>
          <p className="cap may"><Icon n="lock" size={14} />The agent reads the form and drafts. It cannot send, or write to the CRM without you.</p>
        </section>

        <aside className="card">
          <h3><i className="tile">{initials(l.who)}</i><span><b>Reply to {l.who}</b>{l.co}</span><em className="tag ink">v{l.v}</em></h3>
          <p className="cap subject">Re: {l.title}</p>
          <textarea id="ta" className="field" aria-label={`Reply to ${l.who}`} value={l.text} onChange={(e) => send({ type: "text", value: e.target.value })} />
          <div className="changes" aria-live="polite">
            {changes.length ? <p><span>Since {l.ok ? `approved v${l.ok.v}` : "v1"}: </span>{changes.map((p, i) => p.k === "add" ? <ins key={i}>{p.t} </ins> : <del key={i}>{p.t} </del>)}</p> : <p><span>{l.ok ? "Same wording as you approved." : "The agent's wording, unchanged."}</span></p>}
          </div>
          <Toggle id="link" on={l.link} onChange={(on) => send({ type: "link", on })}>Add booking link</Toggle>
          <Diff sums rows={[
            ["Owner", null, <Pick key="o" className="owner" label="Owner" value={l.owner} options={OWNERS} onChange={(value) => send({ type: "owner", value })} />],
            ["CRM stage", null, l.ok ? "Reply approved" : "New enquiry"],
            ["Next step", null, l.ok ? `Send v${l.ok.v}` : "Review the draft"],
          ]} />
          <div className="actions" aria-live="polite">
            {stale && <p className="warn">The CRM still holds v{l.ok!.v}.</p>}
            {ok ? <Done title={`v${l.v} approved, in the CRM`} by={`by you at ${l.ok!.t}`} undo={() => send({ type: "undo" })} /> : <button type="button" className="btn primary wide" data-ok onClick={() => send({ type: "approve" })}>Approve v{l.v}</button>}
          </div>
        </aside>

        <Timeline id="crm" title={`${first}'s enquiry`} items={trail(l, () => send({ type: "undo" }))} />
      </div>
    </Frame>
  )
}

mount("lead", "lead", [stageCss, css], App)
