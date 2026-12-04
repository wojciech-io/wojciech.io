// Scene around the window: headline, three steps, "why it matters".
import { AnimatePresence, motion } from "motion/react"
import type { ReactNode } from "react"

export function Stage({ title, mark, steps, step, onStep, why, children, below }: {
  title: string; mark: string; steps?: string[]; step?: number; onStep?: (n: number) => void; why?: string[]; children: ReactNode; below?: ReactNode
}) {
  return (
    <div className="stage">
      <header className="hero">
        <h2>{title}<br /><u>{mark}</u></h2>
        {steps && (
          <ol className="steps">
            {steps.map((t, i) => (
              <li key={t}><button type="button" data-step={i + 1} aria-current={step === i + 1 ? "step" : undefined} onClick={() => onStep!(i + 1)}>
                {step === i + 1 && <motion.i layoutId="stepbg" />}<b>0{i + 1}</b><span>{t}</span>
              </button></li>
            ))}
          </ol>
        )}
      </header>
      {children}
      {why && step && <AnimatePresence mode="wait"><motion.p key={step} className="why" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><small>0{step} · why it matters</small>{why[step - 1]}</motion.p></AnimatePresence>}
      {below}
    </div>
  )
}

export function Segmented<T extends string>({ id, label, value, options, onChange }: { id: string; label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label} data-seg={id} onKeyDown={(e) => {
      if (!e.key.startsWith("Arrow")) return
      e.preventDefault()
      const i = options.findIndex(([v]) => v === value)
      const next = options[(i + (/Right|Down/.test(e.key) ? 1 : -1) + options.length) % options.length][0]
      onChange(next)
      ;(e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement).focus()
    }}>
      {options.map(([v, t]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} tabIndex={value === v ? 0 : -1} data-v={v} onClick={() => onChange(v)}>
          {value === v && <motion.i layoutId={`seg-${id}`} />}<span>{t}</span>
        </button>
      ))}
    </div>
  )
}

export const Bar = ({ name, icon, onReset, children }: { name: string; icon: ReactNode; onReset: () => void; children?: ReactNode }) => (
  <div className="bar">
    <span className="dots"><i /><i /><i /></span>
    <span className="logo"><s>{icon}</s>{name}</span>
    <span className="sample">sample data</span>
    <span className="grow" />
    {children}
    <button type="button" className="reset" data-reset onClick={onReset}>Reset</button>
  </div>
)
