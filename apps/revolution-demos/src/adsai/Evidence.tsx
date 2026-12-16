import type { Id } from "./data"
import { Icon } from "@/shared/icons"

const Mark = () => <i className="fw">F</i>

function SearchAd({ title, path, text, off }: { title: string; path: string; text: string; off?: boolean }) {
  return (
    <div className={`serp${off ? " off" : ""}`}>
      <div className="site"><Mark /><span><b>Fernwood</b>fernwood.example/{path}</span><small>{off ? "Paused" : "Sponsored"}</small></div>
      <h5>{title}</h5>
      <p>{text}</p>
    </div>
  )
}

/** Search terms as bars. Orange terms come from outside the segments. */
function Terms({ list }: { list: [string, number, boolean][] }) {
  const max = list[0][1]
  return <ul className="terms">{list.map(([t, n, ok]) => <li key={t} className={ok ? "in" : ""}><span>{t}</span><i><s style={{ width: `${(n / max) * 100}%` }} /></i><b>{n}</b></li>)}</ul>
}

const Figure = ({ v, children }: { v: string; children: string }) => <h6><b>{v}</b><span>{children}</span></h6>

function Generic({ off, compact }: { off: boolean; compact: boolean }) {
  return (
    <>
      <SearchAd off={off} path="software" title="Software For Every Team | Try Free" text="One tool for everything your business does. Start today, no card needed." />
      {!compact && <><Figure v="61%">of clicks come from outside your segments</Figure>
      <Terms list={[["free software download", 212, false], ["software jobs", 97, false], ["what is software", 64, false], ["client approval tool", 18, true]]} /></>}
    </>
  )
}

function Competitor({ raised, compact }: { raised: boolean; compact: boolean }) {
  // Cumulative spend over one day, 06:00 to 20:00.
  const x = (h: number) => ((h - 6) / 14) * 340
  const H = compact ? 160 : raised ? 160 : 256, y = (v: number) => H - (v / 360) * (H - 8)
  const base = `M ${x(6)} ${y(0)} C ${x(8)} ${y(20)} ${x(9)} ${y(90)} ${x(10)} ${y(140)} S ${x(12.6)} ${y(235)} ${x(14)} ${y(300)}`
  const rest = raised ? `C ${x(14.7)} ${y(320)} ${x(15.3)} ${y(336)} ${x(16)} ${y(345)} L ${x(20)} ${y(345)}` : `L ${x(20)} ${y(300)}`
  return (
    <>
      {!compact && <div className="pmax">
        <div><small>Sponsored · Fernwood</small><h5>Still chasing approvals in a spreadsheet?</h5><span className="cta">See how it works</span></div>
        <ul aria-hidden="true">
          <li className="ok"><Icon n="check" size={13} w={2.25} />Homepage copy</li><li className="ok"><Icon n="check" size={13} w={2.25} />Site photos</li><li><u />Quote v3</li>
        </ul>
      </div>}
      <Figure v={raised ? "about 16:00" : "14:00"}>{raised ? "last paid click after the raise" : "last paid click of the day"}</Figure>
      <div className="day">
        <svg viewBox={`0 0 340 ${H}`} role="img" aria-label="Spend over the day">
          {[14, 15, 16, 17, 18, 19].map((h, i) => { const v = [0.66, 0.6, 0.5, 0.4, 0.3, 0.21][i] * H; return <rect key={h} x={x(h) + 2} width={x(1 + h) - x(h) - 3} y={H - v} height={v} className={raised && h < 16 ? "won" : "miss"} /> })}
          <path d={`${base} L ${x(14)} ${H} L ${x(6)} ${H} Z`} className="area" />
          <path d={base} className="ln" />
          <path d={`M ${x(14)} ${y(300)} ${rest}`} className="ln dash" />
          <circle cx={x(14)} cy={y(300)} r="4.5" />
        </svg>
        <div className="axis"><span>06:00</span><span>10:00</span><span>14:00</span><span>18:00</span><span>20:00</span></div>
        <div className="legend"><span><i className="spend" />spend</span><span><i className={raised ? "won" : "miss"} />{raised ? "searches now covered" : "searches missed"}</span></div>
      </div>
    </>
  )
}

const OLD = ["Teamwork made simple", "Try Fernwood today", "All your work, one place"]
const NEW = ["Quote approved by lunch", "Site photos, signed off", "No more “which version?”"]

function Retarget({ queued, compact }: { queued: boolean; compact: boolean }) {
  return (
    <>
      <div className={`banners${queued ? " new" : ""}`}>{(queued ? NEW : OLD).map((t) => <div key={t}><Mark /><b>{t}</b><em>{queued ? "Draft" : "34 days"}</em></div>)}</div>
      {!compact && <><Figure v={queued ? "In review" : "9.4×"}>{queued ? "your three new drafts, not live yet" : "views per person, same three banners"}</Figure>
      <div className="bars">{([[0.58, "W45"], [0.56, "W46"], [0.53, "W47"], [0.5, "W48"]] as const).map(([v, w]) => <div key={w}><b>{v.toFixed(2)}%</b><i style={{ height: `${(v - 0.44) * 560}%` }} /><span>{w}</span></div>)}</div></>}
    </>
  )
}

function Brand() {
  return (
    <>
      <SearchAd path="approvals" title="Fernwood · Client Approvals Without The Thread" text="Send a link, get a yes. Built for field teams, workspaces and studios." />
      <Figure v="5.10x">back for every zloty spent</Figure>
      <Terms list={[["fernwood approvals", 141, true], ["fernwood pricing", 88, true], ["fernwood login for clients", 37, true]]} />
    </>
  )
}

export function Evidence({ id, applied, compact }: { id: Id; applied: boolean; compact: boolean }) {
  return <div key={id} className={`evidence${compact ? " compact" : ""}`}>{id === "gen" ? <Generic off={applied} compact={compact} /> : id === "cmp" ? <Competitor raised={applied} compact={compact} /> : id === "ret" ? <Retarget queued={applied} compact={compact} /> : <Brand />}</div>
}
