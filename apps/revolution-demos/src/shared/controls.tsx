import { Select, Switch } from "radix-ui"
import { useDemoRoot } from "./embed"
import { Icon } from "./icons"

/** A dropdown that opens inside the shadow root. */
export function Pick<T extends string>({ value, options, onChange, label, className }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string; className: string }) {
  const { portal } = useDemoRoot()
  return (
    <Select.Root value={value} onValueChange={(v) => onChange(v as T)}>
      <Select.Trigger className={`pick ${className}`} aria-label={label}><Select.Value /><Select.Icon asChild><span><Icon n="down" size={13} /></span></Select.Icon></Select.Trigger>
      <Select.Portal container={portal}><Select.Content className="menu" position="popper" sideOffset={6} align="end"><Select.Viewport>
        {options.map((o) => <Select.Item key={o} value={o} className="opt"><Select.ItemText>{o}</Select.ItemText><Select.ItemIndicator asChild><span><Icon n="check" size={14} /></span></Select.ItemIndicator></Select.Item>)}
      </Select.Viewport></Select.Content></Select.Portal>
    </Select.Root>
  )
}

export const Toggle = ({ id, on, onChange, children }: { id: string; on: boolean; onChange: (on: boolean) => void; children: string }) => (
  <label className="sw"><Switch.Root className="track" checked={on} onCheckedChange={onChange} data-sw={id}><Switch.Thumb className="thumb" /></Switch.Root>{children}</label>
)
