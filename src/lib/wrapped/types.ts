/* One table describes the year: every theme says how big it was, how hard, and which tool did it.
   Everything else on the picture (share per tool, share of hard work) is counted from it, so the numbers always agree. */
export type Level = 1 | 2 | 3 | 4;
export interface Theme { name: string; share: number; level: Level; tool: string }
/** `share` is set when the person said how much of the year went to each tool; otherwise it is counted from the themes. */
export interface Tool { name: string; model?: string; mark?: string; share?: number }
/* The fun facts. Each has its own object on the picture, so it is seen before it is read. Any of them may be missing. */
export interface Facts {
  /** A message bubble. */ question?: string;
  /** A prompt field. */ request?: string;
  /** Beads on a thread, one per day. */ threadDays?: number;
  /** A key. */ learned?: string;
}
export interface Year { year: number; tools: Tool[]; themes: Theme[]; facts: Facts }

export const LEVELS: Record<Level, string> = { 1: 'Quick', 2: 'Drafts', 3: 'Analysis', 4: 'Builds' };

export const shareOf = (y: Year, test: (t: Theme) => boolean) => y.themes.filter(test).reduce((a, t) => a + t.share, 0);
export const toolsByShare = (y: Year) =>
  y.tools.map((t) => ({ ...t, share: t.share ?? shareOf(y, (x) => x.tool === t.name) })).filter((t) => t.share > 0).sort((a, b) => b.share - a.share);
export const topTheme = (y: Year) => y.themes.reduce((a, t) => (t.share > a.share ? t : a));
