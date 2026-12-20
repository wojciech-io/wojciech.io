import { siGoogleads } from "simple-icons"
import { type IconName } from "@/shared/icons"
import type { Id, Seg } from "./data"

export const CAMPAIGN_ICON: Record<Id, IconName> = { gen: "search", cmp: "grid", brand: "search", ret: "images" }
export const SEGMENT_ICON: Record<Seg, IconName> = { ws: "monitor", ft: "hat", st: "camera", out: "out" }

export const GadsIcon = ({ size = 16 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Google Ads"><path d={siGoogleads.path} /></svg>

/** The Spendra mark of the site menu: black tile, lime glyph. */
export const Logo = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="-6 -6 36 36" aria-hidden="true"><rect x="-6" y="-6" width="36" height="36" rx="7" fill="#0A0A0A" /><path d="M5 14h3.5v5H5zM10.25 9h3.5v10h-3.5zM15.5 5H19v8.5h-3.5z" fill="#D2FF00" /><path d="M15.5 16.5H19" stroke="#D2FF00" strokeWidth="2.2" /></svg>
)
