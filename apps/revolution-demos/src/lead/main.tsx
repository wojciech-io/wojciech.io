import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { Select, Switch } from "radix-ui"
import { useReducer, useRef, type ReactNode, type RefObject } from "react"
import { AnimatedBeam } from "@/magicui/animated-beam"
import { BorderBeam } from "@/magicui/border-beam"
import { Bar, Stage } from "@/shared/Stage"
import { OWNERS, approvedNow, diff, initial, reduce, type Lead } from "./model"
import { mount, useDemoRoot } from "@/shared/embed"
import stageCss from "@/shared/stage.css?inline"
import css from "./styles.css?inline"

const I = ({ d, size = 18 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const ICON = {
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  spark: "M12 3l2 6 6 3-6 2-2 7-2-7-6-2 6-3zM19 3v4M17 5h4",
  pen: "M4 20l4-1L19 8a2.8 2.8 0 0 0-4-4L4 15zM13 6l4 4",
  db: "M4 6c0-4 16-4 16 0s-16 4-16 0zM4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  check: "M4 12l5 5L20 6",
  cross: "M6 6l12 12M18 6L6 18",
}
const initials = (s: string) => s.split(" ").map((w) => w[0]).join("")
const status = (l: Lead): [string, string] => (approvedNow(l) ? ["ok", `v${l.v} approved`] : l.v > 1 ? ["due", `v${l.v} to approve`] : ["", "to review"])

function Pipeline({ l }: { l: Lead }) {
  const box = useRef<HTMLDivElement>(null)
  const a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), c = useRef<HTMLDivElement>(null), d = useRef<HTMLDivElement>(null)
  const ok = approvedNow(l)
  const nodes: [RefObject<HTMLDivElement | null>, string, string, ReactNode, string][] = [
    [a, ICON.mail, "Web form", <>{l.at}<i> · {l.seg}</i></>, "done"],
    [b, ICON.spark, "Agent", "drafted v1", "done"],
    [c, ICON.pen, "You", ok ? `signed v${l.v}` : `v${l.v} waits for you`, ok ? "done" : "now"],
    [d, ICON.db, "CRM", l.ok ? `holds v${l.ok.v}` : "nothing written", ok ? "done" : l.ok ? "stale" : "idle"],
  ]
  const beam = { containerRef: box, pathColor: "#4F46E5", pathOpacity: 0.16, gradientStartColor: "#4F46E5", gradientStopColor: "#A5A0FF", pathWidth: 3, duration: 2.6 }
  return (
    <div className="pipe" ref={box}>
      {nodes.map(([ref, icon, name, sub, k]) => (
        <div key={name} className={`stop ${k}`}>
          <div className="orb" ref={ref}><I d={icon} size={22} />{k === "now" && <BorderBeam size={34} duration={3} borderWidth={2.5} colorFrom="#4F46E5" colorTo="#C7C4FF" />}</div>
          <b>{name}</b><span>{sub}</span>
        </div>
      ))}
      <AnimatedBeam {...beam} fromRef={a} toRef={b} />
      <AnimatedBeam {...beam} fromRef={b} toRef={c} delay={0.5} />
      {ok ? <AnimatedBeam key="live" {...beam} fromRef={c} toRef={d} delay={1} /> : <AnimatedBeam key="cut" {...beam} fromRef={c} toRef={d} pathOpacity={0.1} gradientStartColor="transparent" gradientStopColor="transparent" />}
    </div>
  )
}

function Owner({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { portal } = useDemoRoot()
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger className="btn small owner" aria-label="Owner"><Select.Value /><Select.Icon>▾</Select.Icon></Select.Trigger>
      <Select.Portal container={portal}><Select.Content className="menu" position="popper" sideOffset={6}><Select.Viewport>
        {OWNERS.map((o) => <Select.Item key={o} value={o} className="opt"><Select.ItemText>{o}</Select.ItemText><Select.ItemIndicator>✓</Select.ItemIndicator></Select.Item>)}
      </Select.Viewport></Select.Content></Select.Portal>
    </Select.Root>
  )
}

const Prop = ({ k, v, on }: { k: string; v: ReactNode; on: boolean }) => (
  <div className={on ? "prop on" : "prop"}><dt>{k}</dt><dd><AnimatePresence mode="popLayout" initial={false}><motion.span key={String(v)} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }}>{v}</motion.span></AnimatePresence></dd></div>
)

const RULES: [boolean, string][] = [[true, "Read the form message"], [true, "Draft a reply"], [false, "Send anything"], [false, "Write to the CRM without you"]]

const WHY = [
  "A reviewer checks the claim against the sentence it came from, in one glance.",
  "The old approval never carries over to new wording.",
  "The CRM holds exactly what a person approved, with their name, the time and a way back.",
]

function App() {
  const [s, send] = useReducer(reduce, undefined, initial)
  const l = s.leads[s.cur]
  const ok = approvedNow(l)
  const base = l.ok ? l.ok.text : l.reply
  const changed = l.text !== base
  const stale = !!l.ok && !ok
  let m = -1
  return (
    <MotionConfig reducedMotion="user">
      <Stage title="The agent drafts." mark="You sign the wording." steps={["Check the facts", "Edit the reply", "Approve"]} step={s.step} onStep={(n) => send({ type: "step", n })} why={WHY}>
        <div className="win">
          <Bar name="Lead review" icon={<I d={ICON.pen} size={15} />} onReset={() => send({ type: "reset" })}><span className="count">{s.leads.filter((x) => !approvedNow(x)).length} waiting</span></Bar>
          <Pipeline l={l} />
          <div className="cols">
            <nav className="queue" aria-label="Queue">
              {s.leads.map((x, i) => {
                const [k, t] = status(x)
                return (
                  <button key={x.title} type="button" data-lead={i} aria-current={i === s.cur || undefined} onClick={() => send({ type: "lead", i })}>
                    {i === s.cur && <motion.i layoutId="qbg" />}
                    <span className="av">{initials(x.who)}</span>
                    <span className="qt"><b>{x.title}</b><small>{x.who} · {x.at}</small><q>{x.msg.flat().join("")}</q><em className={`tag ${k}`}>{t}</em></span>
                  </button>
                )
              })}
              <div className="rules">
                <p className="cap">What the agent may do</p>
                <ul>{RULES.map(([can, t]) => <li key={t} className={can ? "can" : "cannot"}><i><I d={can ? ICON.check : ICON.cross} size={12} /></i>{t}<span className="sr">{can ? " (allowed)" : " (blocked)"}</span></li>)}</ul>
              </div>
            </nav>

            <section className="card enquiry">
              <header><span className="av big">{initials(l.who)}</span><span><b>{l.who} · {l.co}</b><small>{l.email}</small></span></header>
              <p className="cap">Message from the web form</p>
              <blockquote>{l.msg.map((p, i) => {
                if (!Array.isArray(p)) return p
                const n = ++m
                return <mark key={i} className={n === s.fact ? "on" : ""} onClick={() => send({ type: "fact", i: n })}>{p[0]}<sup>{n + 1}</sup></mark>
              })}</blockquote>
              <p className="cap">Facts the agent used</p>
              <ul className="facts">{l.facts.map((f, i) => <li key={f}><button type="button" data-fact={i} aria-pressed={i === s.fact} onClick={() => send({ type: "fact", i })}><b>{i + 1}</b>{f}</button></li>)}</ul>
              <p className="cap">Still missing</p>
              <ul className="miss">{l.miss.map(([name, q], i) => <li key={name}><span><b>{name}</b><small>{q}</small></span>{l.text.includes(q) ? <em className="tag ok">in the reply</em> : <button type="button" className="btn small" data-ask={i} onClick={() => send({ type: "ask", i })}>+ Ask</button>}</li>)}</ul>
            </section>

            <section className="card reply">
              <header className="vers">
                <span className="cap">Reply</span>
                <ol aria-label="Versions">{Array.from({ length: l.v }, (_, i) => <motion.li key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className={`${i + 1 === l.v ? "cur" : ""}${l.ok?.v === i + 1 ? " signed" : ""}`}>v{i + 1}{l.ok?.v === i + 1 ? " ✓" : ""}</motion.li>)}</ol>
              </header>
              <div className="mail">
                <dl><div><dt>To</dt><dd>{l.email}</dd></div><div><dt>Subject</dt><dd>Re: {l.title}</dd></div></dl>
                <textarea id="ta" aria-label="Draft reply" value={l.text} onChange={(e) => send({ type: "text", value: e.target.value })} />
                <AnimatePresence>
                  {ok && <motion.div key={`s${l.ok!.t}`} className="stamp" initial={{ scale: 2.4, opacity: 0, rotate: -22 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} exit={{ y: 90, opacity: 0, rotate: 20 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}><b>Approved v{l.v}</b><span>by you · {l.ok!.t}</span></motion.div>}
                </AnimatePresence>
              </div>
              <div className="changes" aria-live="polite">
                <span className="cap">{changed ? `Changed since ${l.ok ? `signed v${l.ok.v}` : "the agent's v1"}` : l.ok ? "Same wording as signed" : "Agent draft, untouched"}</span>
                {changed && <p>{diff(base, l.text).map((p, i) => p.k === "same" ? <span key={i}>{p.t}</span> : p.k === "add" ? <ins key={i}>{p.t}</ins> : <del key={i}>{p.t}</del>)}</p>}
              </div>
              <div className="opts">
                <label className="sw"><Switch.Root className="track" checked={l.link} onCheckedChange={(on) => send({ type: "link", on })} data-sw="link"><Switch.Thumb className="thumb" /></Switch.Root>Add booking link</label>
                <span className="own">Owner <Owner value={l.owner} onChange={(value) => send({ type: "owner", value })} /></span>
              </div>
              <button type="button" className={`btn go ${ok ? "signed" : "primary"}`} data-ok disabled={ok} onClick={() => send({ type: "approve" })}>{ok ? <><I d={ICON.check} />v{l.v} approved and written</> : `Approve v${l.v} and write to CRM`}</button>
            </section>
          </div>

          <section className={`crm${stale ? " stale" : ""}`} id="crm">
            <div className="rec">
              <header><span className="cap"><I d={ICON.db} size={14} /> CRM record · {l.co}</span><em className={`tag ${ok ? "ok" : stale ? "due" : ""}`}>{l.ok ? `holds v${l.ok.v}` : "nothing written"}</em></header>
              <dl>
                <Prop k="Stage" v={l.ok ? "Reply approved" : "New enquiry"} on={!!l.ok} />
                <Prop k="Owner" v={l.ok ? l.ok.owner : "Unassigned"} on={!!l.ok} />
                <Prop k="Next step" v={l.ok ? `Send reply v${l.ok.v}` : "Review the draft"} on={!!l.ok} />
              </dl>
              <AnimatePresence>{stale && <motion.p className="warn" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>v{l.v} is not approved. The CRM still holds v{l.ok!.v}.</motion.p>}</AnimatePresence>
            </div>
            <ul className="log" aria-label="History">
              <AnimatePresence initial={false}>
                {l.log.slice(0, 3).map((g) => (
                  <motion.li layout key={`${l.co}${g.t}${g.x}`} initial={{ opacity: 0, y: -12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className={g.write && l.ok?.t === g.t ? "write" : ""}>
                    <time>{g.t}</time><span>{g.x}</span>{g.write && l.ok?.t === g.t && <button type="button" data-undo onClick={() => send({ type: "undo" })}>Undo</button>}
                  </motion.li>
                ))}
              </AnimatePresence>
              {Array.from({ length: Math.max(0, 3 - l.log.length) }, (_, i) => <li key={`ghost${i}`} className="ghost" aria-hidden={i > 0}><time>··:··</time><span>{i === 0 ? "Your edits and the CRM write land here" : ""}</span></li>)}
            </ul>
          </section>
        </div>
      </Stage>
    </MotionConfig>
  )
}

mount("lead", "a lead", [stageCss, css], App)
