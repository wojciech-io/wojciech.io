import { AnimatePresence, motion } from "motion/react"
import type { Id } from "./data"

const Mark = () => <i className="fw">F</i>

function SearchAd({ title, path, text }: { title: string; path: string; text: string }) {
  return (
    <div className="serp">
      <small>Sponsored</small>
      <div className="site"><Mark /><span><b>Fernwood</b>fernwood.example/{path}</span></div>
      <h5>{title}</h5>
      <p>{text}</p>
    </div>
  )
}

const TERMS: [string, number, boolean][] = [["free software download", 212, false], ["software jobs", 97, false], ["what is software", 64, false], ["client approval tool", 18, true]]

function Generic({ off, compact }: { off: boolean; compact: boolean }) {
  return (
    <>
      <div className={`creative${off ? " off" : ""}`}>
        <SearchAd path="software" title="Software For Every Team | Try Free" text="One tool for everything your business does. Start today, no card needed." />
        {off && <span className="stamp">Paused</span>}
      </div>
      {!compact && <div className="proof">
        <div className="waffle" role="img" aria-label="61 of 100 clicks come from outside the three segments">
          {Array.from({ length: 100 }, (_, i) => (
            <motion.i key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.004 }} className={i < 61 ? "x" : ""} />
          ))}
        </div>
        <div className="terms">
          <h6><b>61%</b> of clicks from outside your segments</h6>
          <ul>{TERMS.map(([t, n, ok]) => <li key={t} className={ok ? "in" : ""}><span>{t}</span><b>{n}</b></li>)}</ul>
        </div>
      </div>}
    </>
  )
}

function Competitor({ raised, compact }: { raised: boolean; compact: boolean }) {
  // Cumulative spend over one day, 06:00 to 20:00.
  const x = (h: number) => ((h - 6) / 14) * 300
  const y = (v: number) => 84 - (v / 360) * 78
  const base = `M ${x(6)} ${y(0)} C ${x(8)} ${y(20)} ${x(9)} ${y(90)} ${x(10)} ${y(140)} S ${x(12.6)} ${y(235)} ${x(14)} ${y(300)}`
  return (
    <>
      {!compact && <div className="creative pmax">
        <div>
          <small>Sponsored · Fernwood</small>
          <h5>Still chasing approvals in a spreadsheet?</h5>
          <span className="cta">See how it works</span>
        </div>
        <ul aria-hidden="true">
          <li><i className="ok">✓</i><span>Homepage copy</span><em>Approved</em></li>
          <li><i className="ok">✓</i><span>Site photos</span><em>Approved</em></li>
          <li><i>●</i><span>Quote v3</span><em>Waiting</em></li>
        </ul>
      </div>}
      <div className="proof col">
        <h6><b>{raised ? "about 16:00" : "14:00"}</b> {raised ? "budget now lasts to" : "the budget is gone, people are still searching"}</h6>
        <svg viewBox="0 0 300 104" className="day" role="img" aria-label="Spend over the day">
          <defs><linearGradient id="spend" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F97316" stopOpacity=".5" /><stop offset="1" stopColor="#F97316" stopOpacity="0" /></linearGradient></defs>
          {[14, 15, 16, 17, 18, 19].map((h, i) => (
            <motion.rect key={h} x={x(h) + 5} width={x(h + 1) - x(h) - 10} initial={false} rx={3}
              animate={{ y: 84 - [54, 50, 41, 33, 25, 17][i], height: [54, 50, 41, 33, 25, 17][i], fill: raised && h < 16 ? "#FDBA74" : "#33406B" }} />
          ))}
          <path d={`${base} L ${x(14)} 84 L ${x(6)} 84 Z`} fill="url(#spend)" />
          <motion.path d={base} fill="none" stroke="#F97316" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1 }} />
          <motion.path fill="none" stroke="#FDBA74" strokeWidth="2.5" initial={false}
            animate={{ d: raised ? `M ${x(14)} ${y(300)} C ${x(14.7)} ${y(320)} ${x(15.3)} ${y(336)} ${x(16)} ${y(345)} L ${x(20)} ${y(345)}` : `M ${x(14)} ${y(300)} C ${x(14.7)} ${y(300)} ${x(15.3)} ${y(300)} ${x(16)} ${y(300)} L ${x(20)} ${y(300)}` }}
            strokeDasharray="5 4" />
          <circle cx={x(14)} cy={y(300)} r="4.5" fill="#fff" stroke="#F97316" strokeWidth="2.5" />
        </svg>
        <div className="axis"><span>06:00</span><span>10:00</span><span>14:00</span><span>18:00</span><span>20:00</span></div>
        <div className="legend"><span><i style={{ background: "#F97316" }} />spend</span><span><i style={{ background: raised ? "#FDBA74" : "#33406B" }} />{raised ? "searches now covered" : "searches missed"}</span></div>
      </div>
    </>
  )
}

const OLD = [["Teamwork made simple", "a"], ["Try Fernwood today", "b"], ["All your work, one place", "c"]]
const NEW = [["Quote approved by lunch", "d"], ["Site photos, signed off", "e"], ["No more “which version?”", "f"]]

function Retarget({ queued, compact }: { queued: boolean; compact: boolean }) {
  const list = queued ? NEW : OLD
  return (
    <>
      <div className="banners">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map(([t, k], i) => (
            <motion.div key={k} className={`ban ${k}`} initial={{ rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 90, opacity: 0 }} transition={{ delay: i * 0.12, duration: 0.4 }}>
              <span><Mark />Fernwood</span><b>{t}</b><em>{queued ? "Draft" : "34 days"}</em>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {!compact && <div className="proof col">
        <h6><b>{queued ? "In review" : "9.4×"}</b> {queued ? "nothing changes in the account until approved" : "the average person has seen the same banner"}</h6>
        <div className="bars">
          {[[0.58, "W45"], [0.56, "W46"], [0.53, "W47"], [0.5, "W48"]].map(([v, w], i) => (
            <div key={w as string}><b>{(v as number).toFixed(2)}%</b><motion.i initial={{ height: 0 }} animate={{ height: ((v as number) - 0.35) * 270 }} transition={{ delay: i * 0.1 }} /><span>{w}</span></div>
          ))}
        </div>
      </div>}
    </>
  )
}

function Brand() {
  return (
    <>
      <div className="creative"><SearchAd path="approvals" title="Fernwood · Client Approvals Without The Thread" text="Send a link, get a yes. Built for field teams, workspaces and studios." /></div>
      <div className="proof col">
        <h6><b>5.10x</b> return, search terms on target</h6>
        <div className="terms"><ul><li className="in"><span>fernwood approvals</span><b>141</b></li><li className="in"><span>fernwood pricing</span><b>88</b></li><li className="in"><span>fernwood login for clients</span><b>37</b></li></ul></div>
      </div>
    </>
  )
}

export function Evidence({ id, applied, compact }: { id: Id; applied: boolean; compact: boolean }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={id} className="evidence" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
        {id === "gen" ? <Generic off={applied} compact={compact} /> : id === "cmp" ? <Competitor raised={applied} compact={compact} /> : id === "ret" ? <Retarget queued={applied} compact={compact} /> : <Brand />}
      </motion.div>
    </AnimatePresence>
  )
}
