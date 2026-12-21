/* The kind of AI user a year shows, and one number for the reveal. Pure functions: nothing is stored or sent.
   The assistant picks a persona from a closed list and says why in one sentence. The page takes it only when it is on the
   list; otherwise, and for answers from before the persona existed, it works one out here from the themes and their shares.
   The AI age is never measured and never compared with anyone: it is worked out from the answer, and the page says so. */
import type { Year } from './types';

/** The closed list, in the order the prompt gives it. The ids stay English in every language, like the JSON keys. */
export const PERSONAS = ['architect', 'analyst', 'ghostwriter', 'explorer', 'deep-diver', 'marathoner', 'sprinter', 'night-owl', 'fixer', 'scholar'] as const;
export type PersonaId = (typeof PERSONAS)[number];
/** Who picked it: the assistant named in `by`, or the page itself when `by` is missing. */
export interface Persona { id: PersonaId; why?: string; by?: string }

/* One small mark per persona on a 24 grid, filled even-odd so a ring keeps its hole. Simple shapes that read at 20 px. */
export const PERSONA_MARK: Record<PersonaId, string> = {
  architect: 'M3 17h18v5H3zM6 10.5h12v5H6zM9 4h6v5H9z',
  analyst: 'M10 2a8 8 0 1 1 0 16a8 8 0 1 1 0-16zm0 3.2a4.8 4.8 0 1 0 0 9.6a4.8 4.8 0 1 0 0-9.6zM15.14 17.26l2.12-2.12 4.8 4.8-2.12 2.12z',
  ghostwriter: 'M3 5h7v7l-3.5 7H4l2.5-7H3zM14 5h7v7l-3.5 7H15l2.5-7H14z',
  explorer: 'M12 1.5l2.8 7.7 7.7 2.8-7.7 2.8-2.8 7.7-2.8-7.7-7.7-2.8 7.7-2.8z',
  'deep-diver': 'M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20zm0 3.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zm0 3.5a3 3 0 1 1 0 6a3 3 0 1 1 0-6z',
  marathoner: 'M2 3.5h20v13H10l-5.5 4.5v-4.5H2zM6.5 10a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM10.5 10a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM14.5 10a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z',
  sprinter: 'M13.5 1.5L4 13.5h6.5L9 22.5l10-13h-6.5z',
  'night-owl': 'M13 2.2A9.8 9.8 0 1 0 21.8 14.6A7.6 7.6 0 0 1 13 2.2z',
  fixer: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z',
  scholar: 'M12 3l11 5.5L12 14 1 8.5zM5.5 11.8v4.7c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-4.7L12 15.1z',
};

/* Letters only, without accents, case or spaces: "The Night Owl", "night_owl" and "night-owl" are one name. */
const bare = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const KEYS = PERSONAS.map((id) => [bare(id), id] as const);

/** The persona an answer names, when it names exactly one from the list: its id, or its name in English or in the page's
    language (`aliases`, name to id). A value that holds two of them is the list copied back, so it counts as none. */
export function personaOf(value: unknown, aliases: Record<string, PersonaId> = {}): PersonaId | undefined {
  if (typeof value !== 'string') return undefined;
  const v = bare(value.slice(0, 200));
  if (!v) return undefined;
  const all = [...KEYS, ...Object.entries(aliases).map(([name, id]) => [bare(name), id] as const)].filter(([k]) => k.length > 1);
  const exact = all.find(([k]) => k === v);
  if (exact) return exact[1];
  const found = new Set(all.filter(([k]) => v.includes(k)).map(([, id]) => id));
  return found.size === 1 ? [...found][0] : undefined;
}

/* How the year splits by level of work, in percent of the year. */
function levels(y: Year) {
  const sum = y.themes.reduce((a, t) => a + t.share, 0) || 1, by = [0, 0, 0, 0, 0];
  for (const t of y.themes) by[t.level] += (t.share * 100) / sum;
  return { by, top: Math.max(0, ...y.themes.map((t) => (t.share * 100) / sum)) };
}

/** The persona worked out in the browser when the answer has none: from how the year splits, never from the words in it.
    The night owl and the fixer need what only the assistant can see, so they are never worked out here. */
export function derivePersona(y: Year): PersonaId {
  if (!y.themes.length) return 'explorer';
  const { by, top } = levels(y), days = y.facts.threadDays ?? 0;
  if (top >= 45) return 'deep-diver';
  if (days >= 21) return 'marathoner';
  if (by[4] >= 35) return 'architect';
  if (y.themes.length >= 5 && top <= 25) return 'explorer';
  if (by[3] >= 40) return 'analyst';
  if (by[2] >= 40) return 'ghostwriter';
  if (by[1] >= 40) return y.facts.learned ? 'scholar' : 'sprinter';
  const most = ([4, 3, 2, 1] as const).reduce((a, l) => (by[l] > by[a] ? l : a));
  return ({ 1: 'sprinter', 2: 'ghostwriter', 3: 'analyst', 4: 'architect' } as const)[most];
}

/** The AI age: a bit of fun, worked out from the answer alone. Deeper work and longer chats add years, many small topics take
    a few away. 16 to 69. The same year always gives the same age. */
export function aiAge(y: Year) {
  if (!y.themes.length) return 30;
  const sum = y.themes.reduce((a, t) => a + t.share, 0) || 1, depth = y.themes.reduce((a, t) => a + t.share * t.level, 0) / sum;
  const days = Math.min(30, y.facts.threadDays ?? 0), age = 18 + (depth - 1) * 12 + days * 0.4 - (y.themes.length - 3) * 1.5;
  return Math.round(Math.max(16, Math.min(69, age)));
}

/** Which of the four short lines goes with an age. */
export const ageBand = (age: number) => (age < 30 ? 0 : age < 45 ? 1 : age < 60 ? 2 : 3);
