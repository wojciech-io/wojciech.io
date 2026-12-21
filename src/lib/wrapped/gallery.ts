/* The AI Wrapped gallery: what one entry is, and the checks it must pass. Pure functions, used by the page before
   sending and again by the server, which trusts nothing from the page. An entry is the picture's own data, never the
   pasted answer: topics, their shares and levels, the assistants, the longest chat, and how the picture was drawn. */
import { TOOLS } from './tools';
import type { Level, Year } from './types';

export const GALLERY = {
  /** Bump when the words next to the Send button change. Stored with every entry. */
  consentVersion: '2026-12-19',
  /** Every entry is deleted on this day, and sending closes. */
  endsAt: '2027-03-31T00:00:00.000Z',
  /** An entry nobody reviewed is deleted after this many days. */
  waitingDays: 7,
  /** More waiting entries than this and sending pauses. */
  waitingCap: 200,
  /** The gallery shows pictures once this many are approved. */
  opensAt: 6,
  /** Pictures on the page at most, newest first. */
  pageSize: 120,
  /** Request bodies above this are refused unread. */
  bodyBytes: 4_000,
} as const;

export const LIMITS = { topics: 6, topic: 20, tools: 4 } as const;
export const VARIANTS = ['map', 'layers', 'tools'] as const;
export const FORMATS = ['feed', 'story'] as const;
export type GalleryVariant = (typeof VARIANTS)[number];
export type GalleryFormat = (typeof FORMATS)[number];

export interface Entry {
  v: 1;
  year: 2026;
  variant: GalleryVariant;
  format: GalleryFormat;
  dark: boolean;
  tools: { name: string; share: number }[];
  themes: { name: string; share: number; level: Level; tool: string }[];
  threadDays?: number;
}

export type Check =
  | { ok: true; entry: Entry; flags: string[] }
  | { ok: false; reason: 'shape' | 'text' | 'pattern' | 'private' | 'rude'; topic?: string };

/* What the visitor reads when an entry is refused. The topic is quoted back so they know which one to change. */
export const REASONS: Record<Exclude<Check, { ok: true }>['reason'], string> = {
  shape: 'This picture cannot go to the gallery. Make it again from your answer.',
  text: 'Use plain letters and numbers in the topic names.',
  pattern: 'Leave out emails, links, @names and long numbers.',
  private: 'This topic looks private: health, money, family or private life. Rename or remove it in your answer and paste it again.',
  rude: 'This topic cannot go up as it is. Rename it in your answer and paste it again.',
};

/* The picture of the visitor's year as a gallery entry. Only these fields ever leave the page. */
export function entryOf(y: Year, how: { variant: GalleryVariant; format: GalleryFormat; dark: boolean }): Entry {
  const days = y.facts.threadDays;
  return {
    v: 1, year: 2026, variant: how.variant, format: how.format, dark: how.dark,
    tools: y.tools.filter((t) => (t.share ?? 0) > 0).map((t) => ({ name: t.name, share: t.share ?? 0 })),
    themes: y.themes.map((t) => ({ name: t.name, share: t.share, level: t.level, tool: t.tool })),
    ...(days ? { threadDays: days } : {}),
  };
}

/* Back to a year the picture code can draw. Of the small facts only the longest chat is left, and there is no persona. */
export function yearOfEntry(e: Entry): Year {
  return {
    year: e.year,
    tools: e.tools.map((t) => ({ name: t.name, share: t.share, mark: TOOLS.find((x) => x.name === t.name)?.mark })),
    themes: e.themes.map((t) => ({ ...t })),
    facts: e.threadDays ? { threadDays: e.threadDays } : {},
  };
}

/* The words a screen reader says for a picture, and the list shown before it is drawn. */
export const describeEntry = (e: Entry) => `A 2026 with AI: ${e.themes.map((t) => `${t.name} ${t.share}%`).join(', ')}. Assistants: ${e.tools.map((t) => t.name).join(', ')}.`;

// ---------------------------------------------------------------------------
// Checks

const clean = (s: string) => s.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '').replace(/\s+/g, ' ').trim();
/* Latin letters (Polish, French, German and the rest), digits, and the punctuation topics use. The answer cuts a long
   topic with an ellipsis, so that is allowed too. */
const ALLOWED = /^[\p{Script=Latin}\d '’‘"“”&+.,;/()#:!?%…-]+$/u;

const TLD = 'com|org|io|ai|co|me|app|dev|xyz|info|biz|pl|de|uk|fr|es|it|nl|se|no|dk|fi|eu|us|ca|au|ch|at|be|cz|pt|ie|in|jp|cn|ru|br|ly|gg|tv|so|sh|to|cc';
const PATTERNS = [
  /@/, // emails and handles
  /https?:|www\./i,
  new RegExp(`[a-z0-9-]\\.(?:${TLD})\\b`, 'i'), // anything shaped like a domain
  /\d{5,}/, // account, phone and order numbers
  /[€$£¥₹₽₩]/,
  /\b(?:eur|usd|gbp|pln|chf|zł|zl|sek|nok|dkk)\b/i,
];
const digitsOnly = (s: string) => s.replace(/[\s().-]/g, '');

/* Words that make a topic private. Plain lower-case words, no patterns: an entry of several words matches them in a row,
   and a trailing * lets its last word take any ending. Matched as whole words. A false hit costs one rename; a miss puts
   someone's diagnosis on a public page, so the lists lean wide. */
export const PRIVATE = [
  // health
  'health', 'medical', 'medicine', 'doctor*', 'diagnos*', 'therap*', 'psychiatr*', 'psycholog*', 'mental', 'depress*', 'anxiety', 'adhd', 'autis*',
  'cancer', 'tumor', 'tumour', 'diabet*', 'pregnan*', 'ivf', 'fertility', 'miscarriage', 'surgery', 'hospital*', 'illness', 'disease*', 'symptom*',
  'medication*', 'meds', 'pill', 'pills', 'rehab', 'addict*', 'sober', 'sobriety', 'alcohol*', 'injur*', 'migraine*', 'covid', 'hiv', 'disabilit*',
  'dementia', 'weight loss', 'eating disorder', 'insomnia', 'grief', 'suicid*', 'self harm',
  // money
  'money', 'salary', 'salaries', 'wage', 'wages', 'pay rise', 'debt', 'debts', 'loan', 'loans', 'mortgage*', 'credit card*', 'bank account*', 'tax return*',
  'bankrupt*', 'pension*', 'inheritance', 'alimony', 'savings', 'personal finance*', 'my finances', 'income',
  // family and private life
  'divorc*', 'separation', 'breakup', 'break up', 'dating', 'tinder', 'boyfriend*', 'girlfriend*', 'husband*', 'wife', 'wives', 'marriage', 'wedding*',
  'baby', 'babies', 'my kid', 'my kids', 'my son', 'my daughter', 'my children', 'mother', 'father', 'mom', 'mum', 'dad', 'parents', 'custody', 'funeral*',
  'death', 'died', 'lawsuit*', 'court case', 'police', 'arrest*', 'immigration', 'visa', 'asylum',
  // beliefs, politics, sex, origin
  'religio*', 'church*', 'bible', 'quran', 'koran', 'prayer*', 'mosque*', 'synagogue*', 'politic*', 'election*', 'sex', 'sexual*', 'porn*', 'nude*',
  'erotic*', 'fetish*', 'onlyfans', 'gay', 'lesbian*', 'lgbt*', 'transgender', 'ethnic*', 'racial', 'racism',
];
export const RUDE = ['fuck*', 'shit*', 'cunt*', 'bitch*', 'whore*', 'slut*', 'nigg*', 'fag*', 'retard*', 'nazi*', 'hitler', 'kill*', 'rape*'];

/* A topic's words: runs of letters, lower-cased. Anything else (spaces, hyphens, digits, dots) separates them. */
const wordsOf = (s: string) => s.toLowerCase().match(/\p{L}+/gu) ?? [];

/* One-word entries without * go in a set; the rest are checked word by word from each position in the topic. */
function wordList(list: string[]): (s: string) => boolean {
  const exact = new Set(list.filter((w) => !w.includes(' ') && !w.endsWith('*')));
  const rest = list.filter((w) => !exact.has(w)).map((w) => ({ words: w.replace(/\*$/, '').split(' '), open: w.endsWith('*') }));
  return (s) => {
    const words = wordsOf(s);
    return words.some((_, i) => exact.has(words[i]) || rest.some(({ words: want, open }) => want.every((w, j) => {
      const got = words[i + j];
      return got !== undefined && (open && j === want.length - 1 ? got.startsWith(w) : got === w);
    })));
  };
}
const isPrivate = wordList(PRIVATE), isRude = wordList(RUDE);

/* A capital letter after the first word may be a name ("Trip to Lisbon", "Notes for Mark"). Short all-capital words are
   acronyms (AI, CRM, SEO). These are flagged for the reviewer, not refused. */
export const mayBeName = (s: string) => s.split(' ').slice(1).some((w) => /^\p{Lu}/u.test(w) && !/^[\p{Lu}\d]{2,5}s?$/u.test(w));

function checkText(raw: unknown): { ok: true; text: string } | { ok: false; reason: 'shape' | 'text' | 'pattern' | 'private' | 'rude' } {
  if (typeof raw !== 'string') return { ok: false, reason: 'shape' };
  const s = clean(raw);
  if (!s || [...s].length > LIMITS.topic) return { ok: false, reason: 'shape' };
  /* Patterns first: "Leave out emails" helps more than "use plain letters" when the @ is the problem. */
  if (PATTERNS.some((p) => p.test(s)) || /\d{7,}/.test(digitsOnly(s))) return { ok: false, reason: 'pattern' };
  if (!ALLOWED.test(s)) return { ok: false, reason: 'text' };
  if (isRude(s)) return { ok: false, reason: 'rude' };
  if (isPrivate(s)) return { ok: false, reason: 'private' };
  return { ok: true, text: s };
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (o: Record<string, unknown>, keys: string[]) => Object.keys(o).every((k) => keys.includes(k));
const whole = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/* Every rule an entry has to pass, in order: shape, then each topic's text. The first failure refuses the whole entry. */
export function checkEntry(raw: unknown): Check {
  const shape = { ok: false, reason: 'shape' } as const;
  if (!isObject(raw) || !onlyKeys(raw, ['v', 'year', 'variant', 'format', 'dark', 'tools', 'themes', 'threadDays'])) return shape;
  const { v, year, variant, format, dark, tools, themes, threadDays } = raw;
  if (v !== 1 || year !== 2026 || typeof dark !== 'boolean') return shape;
  if (!VARIANTS.includes(variant as GalleryVariant) || !FORMATS.includes(format as GalleryFormat)) return shape;
  if (threadDays !== undefined && !whole(threadDays, 2, 366)) return shape;

  if (!Array.isArray(tools) || !tools.length || tools.length > LIMITS.tools) return shape;
  const names = new Set<string>(), outTools: Entry['tools'] = [];
  for (const t of tools) {
    if (!isObject(t) || !onlyKeys(t, ['name', 'share']) || !whole(t.share, 1, 100)) return shape;
    if (typeof t.name !== 'string' || !TOOLS.some((x) => x.name === t.name) || names.has(t.name)) return shape;
    names.add(t.name); outTools.push({ name: t.name, share: t.share });
  }
  if (outTools.reduce((a, t) => a + t.share, 0) !== 100) return shape;

  if (!Array.isArray(themes) || !themes.length || themes.length > LIMITS.topics) return shape;
  const seen = new Set<string>(), outThemes: Entry['themes'] = [], flags: string[] = [];
  for (const t of themes) {
    if (!isObject(t) || !onlyKeys(t, ['name', 'share', 'level', 'tool'])) return shape;
    if (!whole(t.share, 1, 100) || !whole(t.level, 1, 4) || typeof t.tool !== 'string' || !names.has(t.tool)) return shape;
    const text = checkText(t.name);
    if (!text.ok) return { ok: false, reason: text.reason, topic: typeof t.name === 'string' ? clean(t.name).slice(0, 40) : undefined };
    if (seen.has(text.text.toLowerCase())) return shape;
    seen.add(text.text.toLowerCase());
    outThemes.push({ name: text.text, share: t.share, level: t.level as Level, tool: t.tool });
    if (mayBeName(text.text)) flags.push(text.text);
  }
  /* The shares add up to 100, give or take the one point each topic may be lifted to so that none shows 0%. */
  const sum = outThemes.reduce((a, t) => a + t.share, 0);
  if (sum < 100 || sum > 100 + outThemes.length) return shape;

  return {
    ok: true,
    entry: { v: 1, year: 2026, variant: variant as GalleryVariant, format: format as GalleryFormat, dark, tools: outTools, themes: outThemes, ...(threadDays !== undefined ? { threadDays } : {}) },
    flags,
  };
}

/* A short public code: ten characters that cannot be mistaken for each other when read out or typed. */
const CODE = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export const newPublicCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => CODE[b % CODE.length]).join('');
export const isPublicCode = (s: unknown): s is string => typeof s === 'string' && new RegExp(`^[${CODE}]{10}$`).test(s);
/* The delete code: 256 random bits, base64url. Only its hash is stored. */
export const isDeleteCode = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9_-]{43}$/.test(s);
