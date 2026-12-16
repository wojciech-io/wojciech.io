// All values are made up. Daily budgets in PLN.
export type Id = "cmp" | "brand" | "ret" | "gen"
export type Seg = "ws" | "ft" | "st" | "out"

export const SEGMENTS: { id: Seg; name: string }[] = [
  { id: "ws", name: "Workspaces" },
  { id: "ft", name: "Field teams" },
  { id: "st", name: "Studios" },
  { id: "out", name: "Outside" },
]

export type Campaign = {
  id: Id; short: string; name: string; type: string
  flow: Partial<Record<Seg, number>>
  tag: "Urgent" | "Important" | "Watch" | "Healthy"; stake: number; roas: string
  line: string
  act?: { label: string; question: string; done: string; log: string; delta: number; diff: [string, string, string][]; next: Partial<Record<Seg, number>> }
}

export const CAMPAIGNS: Campaign[] = [
  { id: "gen", short: "Generic", name: "Generic software · Search", type: "Search", tag: "Urgent", stake: 200, roas: "0.40x",
    flow: { out: 200 }, line: "Most clicks come from people looking for free software.",
    act: { label: "Pause campaign", question: "Pause this campaign?", done: "Campaign paused", log: "paused Generic software · Search", delta: -1600,
      diff: [["Status", "Active", "Paused"], ["Daily budget", "200 PLN", "0 PLN"]], next: { out: 0 } } },
  { id: "cmp", short: "Competitor", name: "Competitor · PMax", type: "Performance Max", tag: "Important", stake: 120, roas: "2.64x",
    flow: { ws: 240, ft: 60 }, line: "Ads stop at 14:00, searches at 20:00.",
    act: { label: "Raise budget 15%", question: "Raise the daily budget by 15%?", done: "Budget raised to 345 PLN", log: "raised Competitor · PMax to 345 PLN a day", delta: 360,
      diff: [["Daily budget", "300 PLN", "345 PLN"], ["Runs until", "14:00", "about 16:00"]], next: { ws: 285, ft: 60 } } },
  { id: "brand", short: "Brand", name: "Brand · Search", type: "Search", tag: "Healthy", stake: 0, roas: "5.10x",
    flow: { ws: 60, ft: 160, st: 80 }, line: "Nothing to fix. These people search for Fernwood by name." },
  { id: "ret", short: "Display", name: "Retargeting · Display", type: "Display", tag: "Watch", stake: 25, roas: "2.05x",
    flow: { ft: 50, st: 100 }, line: "Same three banners for 34 days. CTR −14%.",
    act: { label: "Queue new banners", question: "Send three new drafts to review?", done: "3 drafts queued for review", log: "queued 3 banner drafts for Retargeting · Display", delta: 0,
      diff: [["Banners", "3, 34 days old", "3 drafts in review"], ["Audience window", "30 days", "14 days"]], next: { ft: 50, st: 100 } } },
]

export const PERIOD = {
  "7": { spend: 6650, value: 20880, roas: 3.14, d: ["+1.6%", "+3.9%", "+2.2%"] },
  "30": { spend: 28330, value: 90400, roas: 3.19, d: ["+4.2%", "+11.8%", "+7.1%"] },
}
export const ROAS14 = [3.02, 2.95, 2.91, 2.93, 3.04, 2.78, 2.86, 3.08, 2.92, 3.03, 3.11, 2.97, 2.96, 3.19]
export const dayLabel = (i: number) => (i < 12 ? `${19 + i} Nov` : `${i - 11} Dec`)
export const FORECAST = 28250
export const PLAN = 29500
export const SPENT = 20700
export const TIMES = ["08:31", "08:33", "08:34"]
export const pln = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ")
