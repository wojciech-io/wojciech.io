// The scene around every demo: headline, three steps, the window with its light and dark mode, one line of explanation.
import NumberFlow from "@number-flow/react"
import { MotionConfig, motion } from "motion/react"
import { useEffect, useState, type ReactNode } from "react"
import { useDemoRoot } from "./embed"
import { Icon, type IconName } from "./icons"

type Mode = "light" | "dark"
const glide = { duration: 0.25, ease: [0.16, 1, 0.3, 1] } as const

/** Starts from the theme of the page and follows it until someone picks a mode in the window. */
function useMode() {
  const { portal } = useDemoRoot()
  const page = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light") as Mode
  const [own, setOwn] = useState<Mode | null>(null)
  const [site, setSite] = useState<Mode>(page)
  useEffect(() => {
    const mo = new MutationObserver(() => setSite(page()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    return () => mo.disconnect()
  }, [])
  const mode = own ?? site
  useEffect(() => { portal.dataset.mode = mode }, [mode, portal])
  return [mode, setOwn] as const
}

export const N = ({ v, d = 0 }: { v: number; d?: number }) => <NumberFlow value={v} locales={d ? "en-US" : "pl-PL"} format={{ useGrouping: "always", minimumFractionDigits: d, maximumFractionDigits: d }} />

/** A tool without its own mark gets its icon in the tile the site uses for the Spendra mark. */
export const Mark = ({ n }: { n: IconName }) => <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#0A0A0A" /><g transform="translate(7 7)" color="#D2FF00"><Icon n={n} size={18} w={2} /></g></svg>

export function Seg<T extends string>({ id, label, value, options, onChange }: { id: string; label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label} data-seg={id} onKeyDown={(e) => {
      if (!e.key.startsWith("Arrow")) return
      e.preventDefault()
      const i = options.findIndex(([v]) => v === value)
      const next = options[(i + (/Right|Down/.test(e.key) ? 1 : -1) + options.length) % options.length][0]
      onChange(next)
      ;(e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement).focus()
    }}>
      {options.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={value === v} tabIndex={value === v ? 0 : -1} data-v={v} onClick={() => onChange(v)}>{value === v && <motion.i layoutId={`seg-${id}`} transition={glide} />}<span>{t}</span></button>)}
    </div>
  )
}

export const Big = ({ label, children, unit }: { label: string; children: ReactNode; unit?: ReactNode }) => <div className="big"><span>{label}</span><b><span>{children}</span>{unit != null && <small>{unit}</small>}</b></div>

export type Event = { key: string; icon: IconName; t?: string; x: ReactNode; next?: boolean; on?: boolean; undo?: { id: string; run: () => void }; open?: () => void; data?: Record<string, string | number> }

/** What happened, left to right, then what is still open. Five places. */
export const Timeline = ({ title, items, id }: { title: string; items: Event[]; id?: string }) => (
  <section className="strip" aria-label={title} id={id}>
    <h3>{title}</h3>
    <ol className="time">
      {items.map((e) => (
        <li key={e.key} className={`${e.next ? "next" : ""}${e.on ? " on" : ""}${e.t ? "" : " bare"}`}>
          <i><Icon n={e.icon} size={14} /></i>{e.t && <time>{e.t}</time>}
          {e.open ? <button type="button" {...e.data} onClick={e.open}>{e.x}</button> : <span className="words">{e.x}</span>}
          {e.undo && <button type="button" className="undo" data-undo={e.undo.id} onClick={e.undo.run}>Undo</button>}
        </li>
      ))}
    </ol>
  </section>
)

export const Diff = ({ rows, sums }: { rows: (readonly [string, string | null, ReactNode])[]; sums?: boolean }) => (
  <dl className={`diff${sums ? " sums" : ""}`}>{rows.map(([k, a, b]) => <div key={k}><dt>{k}</dt><dd>{a != null && <><s>{a}</s><Icon n="arrow" size={14} /></>}<b>{b}</b></dd></div>)}</dl>
)

export const Done = ({ title, by, undo, id }: { title: string; by: string; undo?: () => void; id?: string }) => (
  <div className="ok"><i className="tile"><Icon n="check" size={18} w={2} /></i><span><b>{title}</b>{by}</span>{undo && <button type="button" className="btn" data-undo={id ?? ""} onClick={undo}><Icon n="undo" />Undo</button>}</div>
)

export function Frame<V extends string>({ name, mark, title, steps, step = 1, onStep, label, why, tabs, view, onView, onReset, children }: {
  name: string; mark: ReactNode; title: [string, string]; steps?: string[]; step?: number; onStep?: (n: number) => void
  /** Names the explanation when the demo has no steps. */
  label?: string; why: [string, string]
  tabs?: readonly V[]; view?: V; onView?: (v: V) => void; onReset: () => void; children: ReactNode
}) {
  const [mode, setMode] = useMode()
  return (
    <MotionConfig reducedMotion="user">
      <div className="fit"><div className="stage">
        <header className="hero">
          <h2>{title[0]}<br /><span>{title[1]}</span></h2>
          {steps && <ol className="steps">
            {steps.map((t, i) => <li key={t}><button type="button" data-step={i + 1} aria-current={step === i + 1 ? "step" : undefined} onClick={() => onStep?.(i + 1)}>{step === i + 1 && <motion.i layoutId="stepbg" transition={glide} />}<b>{i + 1}</b><span>{t}</span></button></li>)}
          </ol>}
        </header>
        <div className="win">
          <div className="bar">
            <span className="logo">{mark}<b>{name}</b></span>
            {tabs && <nav className="tabs" aria-label={name}>{tabs.map((v) => <button key={v} type="button" data-view={v} aria-current={view === v ? "page" : undefined} onClick={() => onView?.(v)}>{v}{view === v && <motion.i layoutId="tab" transition={glide} />}</button>)}</nav>}
            <span className="grow" /><span className="sample">sample data</span>
            <button type="button" className="reset" data-reset aria-label="Reset" onClick={onReset}><Icon n="reset" size={14} /><span>Reset</span></button>
            <div className="mode" role="group" aria-label="Theme">{(["light", "dark"] as const).map((v) => <button key={v} type="button" data-mode-set={v} aria-pressed={mode === v} aria-label={v === "light" ? "Light" : "Dark"} onClick={() => setMode(v)}><Icon n={v === "light" ? "sun" : "moon"} size={15} /></button>)}</div>
          </div>
          {children}
        </div>
        <p className="why"><small>{steps ? `${step}. ${steps[step - 1]}` : label}</small><span><b>{why[0]}</b> {why[1]}</span></p>
      </div></div>
    </MotionConfig>
  )
}
